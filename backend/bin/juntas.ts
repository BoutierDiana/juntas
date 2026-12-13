// Punto de entrada de CDK.
// Uso: npm run synth | npm run diff | npm run deploy | npm run destroy
// Para recibir avisos por correo: npm run deploy -- -c correoAlertas=tu@correo.com
// Bedrock está apagado (AWS aún no habilitó el acceso a los modelos en el proyecto).
// Para encenderlo: npm run deploy -- -c modeloBedrock=us.anthropic.claude-haiku-5-5
import { App, Tags } from 'aws-cdk-lib';
import { JuntasStack } from '../lib/juntas-stack.js';

const app = new App();
const correoAlertas: string | undefined = app.node.tryGetContext('correoAlertas');

new JuntasStack(app, 'JuntasNosCuidamos', {
  // Todo se crea en la región del proyecto. No usar otras regiones.
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'us-east-2' },
  description: 'Juntas nos cuidamos: API para encontrar ginecóloga accesible (Hackathon AWS desde Cero)',
  modeloBedrock: app.node.tryGetContext('modeloBedrock'),
  correoAlertas,
  presupuestoUsd: Number(app.node.tryGetContext('presupuestoUsd') ?? 5),
});

Tags.of(app).add('proyecto', 'juntas-nos-cuidamos');
Tags.of(app).add('evento', 'hackathon-aws-desde-cero');
