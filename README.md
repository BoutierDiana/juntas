# Juntas nos cuidamos

**Una app para que mujeres con discapacidad motriz encuentren una ginecóloga o un ginecólogo que pueda atenderlas bien, y lleguen preparadas a su cita.**

Proyecto para el **Hackathon AWS desde Cero** de Código Facilito y AWS, diciembre de 2026.

🌐 **Demo:** https://
🎥 **Video:** https://

---

## ¿Por qué existe?

Ir al ginecólogo es difícil para una mujer en silla de ruedas:

- Muchas camillas no bajan, y no hay grúa para pasarla de la silla a la camilla.
- No siempre puede usar los estribos.
- En cada cita tiene que explicar de nuevo cómo ayudarla.
- El personal muchas veces no sabe cómo acomodarla.

Por eso muchas dejan de hacerse chequeos. Una mujer con atrofia muscular espinal contó que a los 37 años se había hecho solo dos Papanicolaou en toda su vida.

**En Bolivia:**

- **588.231** personas viven con alguna discapacidad, el 5,7 % de la población.
- El **58,8 %** son mujeres.
- El **41,6 %** tiene dificultad para caminar, subir gradas o usar brazos y manos.

Como resume el UNFPA, *"la discapacidad en Bolivia tiene rostro de mujer"*.

<sub>Fuentes: INE y UNFPA, Estudio Postcensal de Personas con Discapacidad (2026), citado en [InfoRSE](https://www.inforse.com.bo/2026/12/07/el-unfpa-exhorta-a-que-datos-sobre-discapacidad-se-traduzcan-en-politicas-inclusivas/); MDA Quest, [Women With Disabilities Need Gynecologists, Too](https://mdaquest.org/women-with-disabilities-need-gynecologists-too/).</sub>

## ¿Qué hace?

Funciona como un **quiz de botones grandes**: una pregunta por pantalla, sin tiempo límite. Al final recomienda los consultorios que sí pueden atenderla y le arma una **ficha con código QR** que le dice al consultorio cómo atenderla, antes de que llegue.

```mermaid
flowchart TD
    I[¿Qué necesitas hoy?] --> A[Busco ginecóloga]
    I --> B[Ya tengo una cita]
    A --> P[6 preguntas con botones grandes]
    P --> R[Revisa tus respuestas]
    R --> RES[Sus 3 mejores opciones]
    RES --> F[Ficha Cómo atenderme con QR]
    B --> F
    F --> C[Revisar mi consultorio]
    C --> PREP[Preguntas para llevar a la consulta]
    PREP -. después de la cita .-> IND[Indicaciones de la doctora en letra grande]
```

### Busco ginecóloga

Responde 6 preguntas con un toque:

1. ¿En qué zona estás?
2. ¿Cómo te mueves?
3. ¿Cómo prefieres que te examinen?
4. ¿Puedes usar estribos?
5. ¿Qué necesitas?
6. ¿Prefieres que te atienda una doctora?

Antes de ver los resultados puede revisar y cambiar cualquier respuesta.

La app muestra solo los consultorios que tienen lo que ella necesita, como una camilla que baja, una grúa o atención en su propia silla. Los ordena por cercanía y por su preferencia de doctora, y explica en palabras sencillas por qué recomienda cada uno.

### Ya tengo una cita

- Muestra su ficha "Cómo atenderme", con su código QR, para enviarla al consultorio.
- Le dice qué tan accesible es su consultorio.
- Le da una lista de preguntas para la consulta (anticonceptivos, riesgo de coágulos, embarazo, vida sexual), temas que muchos médicos no tocan con mujeres con discapacidad.

### Después de la cita

La doctora escanea el QR y envía:

- Qué encontró, en palabras sencillas.
- La receta.
- Los próximos pasos.

La paciente lo ve en letra grande, con íconos, y puede escucharlo en voz alta.

## Accesibilidad

Diseñada para manos con poca fuerza o precisión:

- **Botones de respuesta grandes** a todo el ancho, con espacio entre ellos.
- **Un solo toque.** Nada pide deslizar, mantener presionado ni tocar dos veces.
- **Tocar solo marca la opción.** El botón "Siguiente" confirma, así un toque accidental no la hace avanzar.
- **Sin tiempo límite**, y con un botón para escuchar cada pregunta.
- **Corregir es fácil:** puede revisar y cambiar sus respuestas, retomar donde quedó si se cerró la app y editar su ficha.
- **Botones estándar**, que funcionan con el acceso por voz y por pulsador del celular.

## Arquitectura en AWS

```mermaid
flowchart LR
    U[Celular] --> AMP[AWS Amplify<br/>web app]
    AMP --> APIGW[Amazon API Gateway]
    APIGW --> L[AWS Lambda]
    L --> DDB[(Amazon DynamoDB)]
    L --> BR[Amazon Bedrock]
    L --> POL[Amazon Polly]
    L --> CW[Amazon CloudWatch]
```

| Servicio | Qué hace en el proyecto |
|---|---|
| **AWS Amplify** | Publica la web app. |
| **Amazon API Gateway** | Recibe las peticiones de la app. |
| **AWS Lambda** | Elige los mejores consultorios según las respuestas, y guarda y entrega las indicaciones de la cita. |
| **Amazon DynamoDB** | Guarda los consultorios, con su información de accesibilidad, y las indicaciones de la doctora. |
| **Amazon Bedrock** | Explica en lenguaje sencillo por qué se recomienda cada consultorio y simplifica las indicaciones médicas. |
| **Amazon Polly** | Lee las preguntas y las indicaciones en voz alta. |
| **Amazon CloudWatch** | Registra errores y avisa si algo falla. |
| **AWS CDK** | Define toda la infraestructura como código. |
| **AWS Budgets** | Controla el costo con una alerta de presupuesto. |

La elección de consultorios se hace con **reglas claras**, no con IA, para que siempre se pueda explicar el porqué. La IA solo se usa para redactar esa explicación en palabras sencillas.

## Privacidad

- No hace falta registrarse.
- Las respuestas y la ficha se guardan solo en el celular de la usuaria.
- La app no pide nombres. Las indicaciones de la cita se guardan con un código aleatorio, el del QR.
- Los consultorios de la demo son **datos de ejemplo**.

## Cómo ejecutarlo

```bash
git clone https://github.com/<usuario>/<repositorio>.git
cd <repositorio>

# Infraestructura en AWS
cd infra && npm install && npx cdk deploy

# App en local
cd ../frontend && npm install && npm run dev
```

## Diseño

<!-- Si subes una imagen del flujo, cambia el nombre de archivo de abajo -->
![Flujo de la app](docs/flujo.png)

- **Colores:** vino `#A3195B`, rosa suave `#F2C9D9` y beige `#F3EBE2`.
- **Tipografía:** Nunito.

## Lo que sigue

- Una página para que los consultorios registren su accesibilidad.
- Reseñas de las propias usuarias.
- Responder solo con la voz.

## Equipo

- Nombre · [@BoutierDiana](https://github.com/BoutierDiana)
