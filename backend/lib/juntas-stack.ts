// Toda la infraestructura de "Juntas nos cuidamos" en AWS, escrita como código (CDK).
// `npm run deploy` la crea y `npm run destroy` la borra completa.
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Stack, type StackProps, Duration, RemovalPolicy, CfnOutput, Aws } from 'aws-cdk-lib';
import type { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction, OutputFormat } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import { AccessLogFormat, AccessLogField } from 'aws-cdk-lib/aws-apigateway';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cwActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as subs from 'aws-cdk-lib/aws-sns-subscriptions';
import * as budgets from 'aws-cdk-lib/aws-budgets';
import * as cr from 'aws-cdk-lib/custom-resources';
import { marshall } from '@aws-sdk/util-dynamodb';
import { CONSULTORIOS } from '../../frontend/src/datos/consultorios-demo.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));

export interface JuntasStackProps extends StackProps {
  /**
   * Perfil de inferencia de Bedrock (prefijo "us." = los datos se procesan en EE. UU.).
   * Sin valor, Bedrock queda apagado: la Lambda no lo llama y no tiene permiso para usarlo.
   */
  readonly modeloBedrock?: string;
  /** Correo para alertas de errores y de gasto. Si no se da, no se crean avisos por correo. */
  readonly correoAlertas?: string;
  /** Límite mensual de gasto en USD para el aviso de AWS Budgets. */
  readonly presupuestoUsd: number;
}

export class JuntasStack extends Stack {
  constructor(scope: Construct, id: string, props: JuntasStackProps) {
    super(scope, id, props);

    // ---------- 02 Persistencia: DynamoDB ----------
    // Pago por uso: sin visitas no cobra por lectura. Se borra con `destroy` porque
    // solo tiene datos de demostración que se vuelven a cargar solos.
    // Índice "porCiudad": cada departamento lee solo sus centros (Query, no Scan).
    // Se agrega sin borrar ni volver a crear la tabla.
    const tabla = new dynamodb.TableV2(this, 'Consultorios', {
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      globalSecondaryIndexes: [{ indexName: 'porCiudad', partitionKey: { name: 'ciudadId', type: dynamodb.AttributeType.STRING } }],
      billing: dynamodb.Billing.onDemand(),
      removalPolicy: RemovalPolicy.DESTROY,
    });

    // Carga los consultorios de demostración al desplegar (los mismos de la app).
    if (CONSULTORIOS.length > 25) throw new Error('BatchWriteItem acepta hasta 25 consultorios.');
    const items = CONSULTORIOS.map((c) => ({ PutRequest: { Item: marshall(c) } }));
    const version = createHash('sha256').update(JSON.stringify(CONSULTORIOS)).digest('hex').slice(0, 12);
    const carga: cr.AwsSdkCall = {
      service: 'DynamoDB',
      action: 'batchWriteItem',
      parameters: { RequestItems: { [tabla.tableName]: items } },
      physicalResourceId: cr.PhysicalResourceId.of(`consultorios-${version}`),
    };
    new cr.AwsCustomResource(this, 'CargarConsultorios', {
      onCreate: carga,
      onUpdate: carga,
      policy: cr.AwsCustomResourcePolicy.fromSdkCalls({ resources: [tabla.tableArn] }),
      installLatestAwsSdk: false,
    });

    // ---------- 04 Laboratorio: Lambdas ----------
    const crearFuncion = (nombre: string, archivo: string, opciones: { memoria?: number; tiempo?: number; entorno?: Record<string, string> } = {}) => {
      // Registros por 1 semana: suficiente para revisar y no acumula costo.
      const registros = new logs.LogGroup(this, `Registros${nombre}`, {
        retention: logs.RetentionDays.ONE_WEEK,
        removalPolicy: RemovalPolicy.DESTROY,
      });
      return new NodejsFunction(this, nombre, {
        entry: path.join(AQUI, '..', 'lambda', archivo),
        projectRoot: path.join(AQUI, '..'),
        depsLockFilePath: path.join(AQUI, '..', 'package-lock.json'),
        runtime: lambda.Runtime.NODEJS_22_X,
        architecture: lambda.Architecture.ARM_64, // ARM es más barato que x86
        memorySize: opciones.memoria ?? 256,
        timeout: Duration.seconds(opciones.tiempo ?? 10),
        logGroup: registros,
        environment: { NODE_OPTIONS: '--enable-source-maps', ...opciones.entorno },
        bundling: { format: OutputFormat.ESM, sourceMap: true, minify: true, externalModules: ['@aws-sdk/*'] },
      });
    };

    const fnRecomendar = crearFuncion('Recomendar', 'recomendar.mjs', {
      tiempo: 15,
      entorno: { TABLA_CONSULTORIOS: tabla.tableName, ...(props.modeloBedrock ? { MODELO_BEDROCK: props.modeloBedrock } : {}) },
    });
    const fnConsultorios = crearFuncion('ListarConsultorios', 'consultorios.mjs', {
      entorno: { TABLA_CONSULTORIOS: tabla.tableName },
    });
    const fnVoz = crearFuncion('Voz', 'voz.mjs', { tiempo: 15, entorno: { VOZ_POLLY: 'Lupe' } });

    // Permisos mínimos: cada función solo puede hacer lo que necesita.
    tabla.grantReadData(fnRecomendar);
    tabla.grantReadData(fnConsultorios);
    if (props.modeloBedrock) {
      const nombreModelo = props.modeloBedrock.replace(/^[a-z]+\./, '');
      fnRecomendar.addToRolePolicy(new iam.PolicyStatement({
        actions: ['bedrock:InvokeModel'],
        resources: [
          `arn:${Aws.PARTITION}:bedrock:${this.region}:${this.account}:inference-profile/${props.modeloBedrock}`,
          // El perfil "us." puede atender la petición en cualquier región de EE. UU.
          `arn:${Aws.PARTITION}:bedrock:*::foundation-model/${nombreModelo}`,
        ],
      }));
    }
    fnVoz.addToRolePolicy(new iam.PolicyStatement({
      actions: ['polly:SynthesizeSpeech'],
      resources: ['*'], // SynthesizeSpeech no tiene un recurso propio que se pueda limitar
    }));

    // ---------- API Gateway (HTTP API) ----------
    const api = new apigw.HttpApi(this, 'Api', {
      apiName: 'juntas-nos-cuidamos',
      createDefaultStage: false,
      corsPreflight: {
        // Solo la app publicada en Amplify y el servidor local de desarrollo
        // pueden llamar a la API desde el navegador.
        allowOrigins: [
          'https://juntas.amplify.app',
          // App anterior (publicada a mano): se quita cuando se borre esa app.
          'https://main.d1bzt90d8qfst3.amplifyapp.com',
          'http://localhost:5173',
        ],
        allowMethods: [apigw.CorsHttpMethod.GET, apigw.CorsHttpMethod.POST],
        allowHeaders: ['content-type'],
        maxAge: Duration.hours(1),
      },
    });
    const registrosApi = new logs.LogGroup(this, 'RegistrosApi', {
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: RemovalPolicy.DESTROY,
    });
    api.addStage('Etapa', {
      stageName: '$default',
      autoDeploy: true,
      // Límite de peticiones: protege el gasto de Bedrock y Polly si alguien abusa.
      throttle: { rateLimit: 10, burstLimit: 20 },
      // Registro de accesos SIN la IP de quien usa la app.
      accessLogSettings: {
        destination: new apigw.LogGroupLogDestination(registrosApi),
        format: AccessLogFormat.custom(JSON.stringify({
          id: AccessLogField.contextRequestId(),
          fecha: '$context.requestTime',
          ruta: '$context.routeKey',
          estado: '$context.status',
          latenciaMs: '$context.responseLatency',
          error: '$context.integrationErrorMessage',
        })),
      },
    });
    api.addRoutes({ path: '/recomendar', methods: [apigw.HttpMethod.POST], integration: new HttpLambdaIntegration('IntRecomendar', fnRecomendar) });
    api.addRoutes({ path: '/consultorios', methods: [apigw.HttpMethod.GET], integration: new HttpLambdaIntegration('IntConsultorios', fnConsultorios) });
    api.addRoutes({ path: '/voz', methods: [apigw.HttpMethod.POST], integration: new HttpLambdaIntegration('IntVoz', fnVoz) });

    // ---------- 01 Observabilidad: CloudWatch ----------
    const avisos = new sns.Topic(this, 'Avisos', { displayName: 'Juntas nos cuidamos - avisos' });
    if (props.correoAlertas) avisos.addSubscription(new subs.EmailSubscription(props.correoAlertas));

    const funciones = { Recomendar: fnRecomendar, Consultorios: fnConsultorios, Voz: fnVoz };
    for (const [nombre, fn] of Object.entries(funciones)) {
      const alarma = new cloudwatch.Alarm(this, `Alarma${nombre}`, {
        alarmName: `juntas-${nombre.toLowerCase()}-errores`,
        alarmDescription: `La Lambda ${nombre} tuvo errores en los últimos 5 minutos.`,
        metric: fn.metricErrors({ period: Duration.minutes(5), statistic: 'Sum' }),
        threshold: 1,
        evaluationPeriods: 1,
        comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      });
      alarma.addAlarmAction(new cwActions.SnsAction(avisos));
    }
    const errores5xx = new cloudwatch.Metric({
      namespace: 'AWS/ApiGateway', metricName: '5xx',
      dimensionsMap: { ApiId: api.apiId, Stage: '$default' },
      period: Duration.minutes(5), statistic: 'Sum',
    });
    new cloudwatch.Alarm(this, 'AlarmaApi5xx', {
      alarmName: 'juntas-api-errores-5xx',
      alarmDescription: 'La API respondió con errores 5xx.',
      metric: errores5xx,
      threshold: 3,
      evaluationPeriods: 1,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    }).addAlarmAction(new cwActions.SnsAction(avisos));

    // Cuántas veces Bedrock no respondió y se usó la frase con reglas (métrica propia).
    const explicacionesConReglas = new cloudwatch.Metric({
      namespace: 'JuntasNosCuidamos', metricName: 'ExplicacionConReglas',
      period: Duration.minutes(5), statistic: 'Sum',
    });
    const metricaApi = (nombre: string) => new cloudwatch.Metric({
      namespace: 'AWS/ApiGateway', metricName: nombre,
      dimensionsMap: { ApiId: api.apiId, Stage: '$default' },
      period: Duration.minutes(5), statistic: nombre === 'Latency' ? 'p90' : 'Sum',
    });

    new cloudwatch.Dashboard(this, 'Panel', {
      dashboardName: 'juntas-nos-cuidamos',
      widgets: [
        [
          new cloudwatch.GraphWidget({ title: 'Búsquedas y uso de la API', left: [metricaApi('Count')], width: 12 }),
          new cloudwatch.GraphWidget({ title: 'Errores de la API', left: [metricaApi('4xx'), errores5xx], width: 12 }),
        ],
        [
          new cloudwatch.GraphWidget({ title: 'Invocaciones por Lambda', left: Object.values(funciones).map((f) => f.metricInvocations()), width: 8 }),
          new cloudwatch.GraphWidget({ title: 'Errores por Lambda', left: Object.values(funciones).map((f) => f.metricErrors()), width: 8 }),
          new cloudwatch.GraphWidget({ title: 'Duración (p90)', left: Object.values(funciones).map((f) => f.metricDuration({ statistic: 'p90' })), width: 8 }),
        ],
        [
          new cloudwatch.GraphWidget({ title: 'Latencia de la API (p90, ms)', left: [metricaApi('Latency')], width: 12 }),
          new cloudwatch.GraphWidget({ title: 'Explicaciones sin Bedrock (plan B)', left: [explicacionesConReglas], width: 12 }),
        ],
      ],
    });

    // ---------- 05 Costos: AWS Budgets ----------
    if (props.correoAlertas) {
      new budgets.CfnBudget(this, 'Presupuesto', {
        budget: {
          budgetName: 'juntas-nos-cuidamos-mensual',
          budgetType: 'COST',
          timeUnit: 'MONTHLY',
          budgetLimit: { amount: props.presupuestoUsd, unit: 'USD' },
        },
        notificationsWithSubscribers: [80, 100].map((porcentaje) => ({
          notification: {
            notificationType: 'ACTUAL',
            comparisonOperator: 'GREATER_THAN',
            threshold: porcentaje,
            thresholdType: 'PERCENTAGE',
          },
          subscribers: [{ subscriptionType: 'EMAIL', address: props.correoAlertas! }],
        })),
      });
    }

    new CfnOutput(this, 'UrlApi', { value: api.apiEndpoint, description: 'Poner en VITE_API_URL del frontend' });
    new CfnOutput(this, 'PanelCloudWatch', {
      value: `https://${this.region}.console.aws.amazon.com/cloudwatch/home?region=${this.region}#dashboards/dashboard/juntas-nos-cuidamos`,
    });
  }
}
