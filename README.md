# Juntas nos cuidamos

**Una app para que mujeres con discapacidad motriz encuentren una ginecóloga o un ginecólogo que pueda atenderlas bien, y lleguen preparadas a su cita.**

Proyecto para el **Hackathon AWS desde Cero** de Código Facilito y AWS, diciembre de 2026.

🌐 **Demo:** https://juntas.amplify.app · en [Cochabamba](https://juntas.amplify.app/?ciudad=cbba) · en [La Paz](https://juntas.amplify.app/?ciudad=lpz)
🎥 **Video:** https://

> Los consultorios de la demo son **datos de ejemplo**, no son consultorios reales.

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
    CI[Primera vez: tu departamento] --> D
    D[Primera vez: Mis datos<br/>nombre, edad y carnet] --> I
    I[¿Qué necesitas hoy?] --> A[Busco ginecóloga]
    I --> B[Ya tengo una cita]
    I --> M[Mi cita: indicaciones de la doctora]
    A --> P[6 preguntas con botones grandes]
    P --> R[Revisa tus respuestas]
    R --> RES[Sus 3 mejores opciones y por qué]
    RES --> F[Ficha Cómo atenderme con QR]
    B --> F
    F --> C[Revisar mi consultorio]
    C --> PREP[Preguntas para llevar a la consulta]
    F --> PC[Pedir cita: día y hora]
    PC -.->|vista de la especialista| AG[Agenda del centro]
    AG -.-> IND[Indicaciones después de la cita]
    IND -.-> M
```

### Tu departamento

Lo primero que pregunta la app, **una sola vez**, es en qué departamento de Bolivia vive. Hoy hay centros de ejemplo en **Santa Cruz, Cochabamba y La Paz**. Los otros 6 departamentos aparecen como **"Próximamente"**. También se puede detectar con "Usar mi ubicación". Después lo cambia cuando quiera con el botón 📍 del inicio o desde "Mis datos", y la app le muestra solo los centros, las zonas y las distancias de su ciudad.

### Mis datos

La primera vez que abre la app, le pide **una sola vez** su nombre (escrito o dictado con la voz), su edad (con botones − y +) y su carnet de identidad con la extensión del departamento. Se guardan como su perfil y van en su ficha, para que la especialista tenga sus datos completos y tome en cuenta su edad. Puede cambiarlos o borrarlos cuando quiera desde **"Mis datos"**, o dejarlos para después con "Ahora no".

### Busco ginecóloga

Responde 6 preguntas con un toque:

1. ¿En qué zona estás? (o "Usar mi ubicación")
2. ¿Cómo te mueves?
3. ¿Cómo prefieres que te examinen?
4. ¿Puedes usar estribos?
5. ¿Qué necesitas?
6. ¿Prefieres que te atienda una doctora?

Antes de ver los resultados puede revisar y cambiar cualquier respuesta.

La app pone primero los consultorios que tienen **todo** lo que ella necesita, como una camilla que baja, una grúa o atención en su propia silla. Después los ordena por su preferencia de doctora y por cercanía, y le explica en palabras sencillas por qué recomienda cada uno. Si a un consultorio le falta algo, se lo dice y le sugiere llamar antes.

Si toca **"Usar mi ubicación"**, la app marca su zona sola, le muestra a qué distancia queda cada centro ("A 2,3 km de ti") y, entre dos centros igual de buenos, pone primero el más cercano. Cada centro tiene un botón **"Cómo llegar"** que abre la ruta en Google Maps.

### Ya tengo una cita

- Muestra su ficha "Cómo atenderme", con su código QR, para enviarla al consultorio por WhatsApp.
- Le dice qué tan accesible es su consultorio.
- Le da una lista de preguntas para la consulta (anticonceptivos, riesgo de coágulos, embarazo, vida sexual), temas que muchos médicos no tocan con mujeres con discapacidad.

### Pedir cita

Desde su ficha puede **pedir cita** en el centro que eligió: toca el día (los próximos 5 días hábiles) y la hora. Su ficha y "Mis datos" llegan con la cita, así el centro prepara la sala antes de que ella llegue.

### Mi cita

Muestra en letra grande y con íconos lo que dijo la doctora, los medicamentos y el próximo control. Se puede **escuchar en voz alta**. Muestra las indicaciones que le envió la especialista; mientras no haya ninguna, muestra una cita de ejemplo.

### Vista de la especialista (solo demo)

> **No es parte de la app de pacientes.** En el producto real sería una app aparte para los centros, con inicio de sesión. La agregamos para que el jurado vea el circuito completo: [juntas.amplify.app/?vista=especialista](https://juntas.amplify.app/?vista=especialista).

- Tiene **otro color** y una franja arriba que dice "Vista de la especialista · En el producto real es una app aparte".
- La primera vez pide sus datos: **nombre, edad, carnet de identidad y dónde trabaja** (uno de los centros).
- **Agenda** de Hoy, Mañana y Próximos días: hora, nombre, edad, motivo, necesidades ("Silla eléctrica · Grúa · Sin estribos") y si la ficha llegó por la app o por WhatsApp. Trae 4 pacientes de ejemplo, con nombres y carnets inventados, y la cita que pidas como paciente, marcada como **Nueva**.
- **Ficha de la paciente** con sus datos completos y una lista **"Prepara la sala"** que se arma sola según sus necesidades (grúa, camilla que baja, sin estribos, apoyo para las piernas…).
- **Enviar indicaciones:** qué encontró (escrito o dictado), medicamentos (nombre, cantidad, cuándo y por cuántos días) y el próximo control. Llegan a "Mi cita" de la paciente.

**Cómo probar el circuito:** como paciente, haz el quiz, elige un centro y toca **Pedir cita**. Luego, al pie del inicio, toca **"Demo: ver el lado de la especialista"**, regístrate como especialista, abre la cita **Nueva** y envía las indicaciones. Vuelve a la app de pacientes y abre **"Mi cita"**.

## Accesibilidad

Diseñada para manos con poca fuerza o precisión:

- **Botones de respuesta grandes** a todo el ancho, con espacio entre ellos.
- **Un solo toque.** Nada pide deslizar, mantener presionado ni tocar dos veces.
- **Tocar solo marca la opción.** El botón "Siguiente" confirma, así un toque accidental no la hace avanzar.
- **Sin tiempo límite**, y con un botón **Escuchar** para oír cada pantalla (voz de Amazon Polly).
- **Corregir es fácil:** puede revisar y cambiar sus respuestas y sus datos, retomar donde quedó si se cerró la app y editar su ficha.
- **Escribir lo menos posible:** el nombre se puede dictar con la voz y la edad se elige con botones grandes.
- **Botones estándar**, que funcionan con el acceso por voz y por pulsador del celular.

## Instálala en tu celular

La app es una **PWA**: se instala desde el enlace, sin tienda de apps, y abre aunque no haya internet.

- **Android (Chrome):** abre la demo → menú ⋮ → **Instalar app**.
- **iPhone (Safari):** abre la demo → **Compartir** → **Agregar a inicio**.

## Arquitectura en AWS

```mermaid
flowchart LR
    U[Celular] --> AMP[AWS Amplify<br/>web app PWA]
    U --> APIGW[Amazon API Gateway<br/>HTTP API]
    APIGW --> L1[Lambda<br/>recomendar]
    APIGW --> L2[Lambda<br/>consultorios]
    APIGW --> L3[Lambda<br/>voz]
    L1 --> DDB[(Amazon DynamoDB)]
    L2 --> DDB
    L3 --> POL[Amazon Polly]
    L1 & L2 & L3 --> CW[Amazon CloudWatch]
    CW --> SNS[Amazon SNS]
```

| Servicio | Qué hace en el proyecto |
|---|---|
| **AWS Amplify** | Publica la web app con HTTPS. |
| **Amazon API Gateway** | Recibe las peticiones de la app. Limita a 10 peticiones por segundo y solo acepta llamadas desde la app (CORS). |
| **AWS Lambda** | Tres funciones: elige los mejores consultorios según las respuestas, entrega la lista de consultorios y genera la voz. |
| **Amazon DynamoDB** | Guarda los consultorios con su información de accesibilidad. Un índice por ciudad (`porCiudad`) hace que cada departamento lea solo sus centros. |
| **Amazon Polly** | Lee las pantallas en voz alta, en español (voz Lupe). |
| **Amazon CloudWatch** | Registros sin datos personales, 4 alarmas de errores, un panel y una métrica que cuenta cuándo se usó el texto con reglas. |
| **Amazon SNS** | Envía los avisos de las alarmas. |
| **AWS CDK** | Define toda la infraestructura del backend como código (`backend/lib/juntas-stack.ts`). |
| **AWS IAM** | Cada función tiene solo los permisos que necesita. |
| **AWS Budgets** | Alerta de presupuesto por correo (se activa al desplegar con un correo). |

La elección de consultorios y su explicación se hacen con **reglas claras**, no con IA, para que siempre se pueda explicar el porqué.

## Privacidad

- No hay cuentas ni contraseñas. "Mis datos" (nombre, edad y carnet) se guardan **solo en el celular** de la usuaria y nunca se envían a la API.
- Esos datos solo salen del celular cuando **ella** envía su ficha a su consultorio (por WhatsApp o mostrando el QR). Antes de enviar, la app se lo recuerda.
- En pantalla el carnet se ve tapado (`•••• 567 SC`), con un botón para mostrarlo. Puede borrar sus datos cuando quiera.
- Las respuestas, la ficha y los datos de la cita también se guardan **solo en el celular**.
- **Vista de la especialista (demo):** la paciente y la especialista comparten el mismo celular, y las citas e indicaciones se guardan solo ahí. A propósito **no** las guardamos en AWS: sin inicio de sesión, cualquiera que conozca la dirección de la API podría leer nombres y carnets.
- A la API solo viajan las 6 respuestas del quiz y el departamento, validados contra una lista de valores permitidos.
- La ubicación exacta se usa **solo en el celular** para calcular la zona y las distancias: no se guarda ni se envía a la API.
- Los registros de AWS no guardan datos de salud ni direcciones IP.

## Cómo llevar Juntas a tu ciudad

La app está pensada para crecer **agregando datos, no reescribiendo código**. Para sumar, por ejemplo, Oruro:

1. **Activar el departamento** en [`frontend/src/datos/ciudades.js`](frontend/src/datos/ciudades.js): cambiar `disponible: false` por `true`. Su plaza principal y su radio ya están cargados; desde esa plaza se calculan las zonas.
2. **Agregar sus centros** en [`frontend/src/datos/consultorios-demo.js`](frontend/src/datos/consultorios-demo.js), con `ciudadId: 'oru'`, su dirección, coordenadas y qué tiene de accesibilidad (grúa, camilla que baja, etc.).
3. **Desplegar** el backend: `cd backend && npm run deploy`. Carga los centros nuevos en DynamoDB.
4. **Probar** con `https://juntas.amplify.app/?ciudad=oru`.

Lo que **no** cambia: las preguntas, el ranking, la ficha, la voz, la vista de la especialista ni la infraestructura. Las pruebas automáticas revisan que la zona de cada centro coincida con sus coordenadas.

**¿Cuánto cuesta una ciudad más?** Casi nada. Todo es serverless y se cobra por uso: Lambda, API Gateway y DynamoDB bajo demanda no cobran cuando no hay visitas, y cada ciudad lee solo sus propios centros.

**Lo difícil no es la tecnología, son los datos.** Para una ciudad real hace falta una alianza con los centros de salud, y con organizaciones de personas con discapacidad, para **verificar en persona** la accesibilidad de cada consultorio. Ese es el siguiente paso del proyecto.

## Cómo ejecutarlo

Necesitas Node.js 22 o más y, para el backend, una cuenta de AWS con credenciales configuradas.

```bash
git clone https://github.com/BoutierDiana/juntas.git
cd juntas

# Backend en AWS (CDK)
cd backend
npm install
npm test
npx cdk deploy            # opcional: -c correoAlertas=tu@correo.com para alertas y presupuesto

# App en local
cd ../frontend
npm install
cp .env.example .env.local   # pon en VITE_API_URL la URL que imprime cdk deploy
npm run dev
```

Sin `VITE_API_URL`, la app funciona igual con sus datos de ejemplo y la voz del navegador.

Para borrar todo lo creado en AWS: `cd backend && npx cdk destroy`.

## Estructura

```
frontend/   App web (React + Vite), PWA
  src/datos/      Preguntas y consultorios de ejemplo
  src/logica/     Ranking, ficha, voz y conexión con la API
  src/pantallas/  Pantallas de cada camino y vista de la especialista (demo)
backend/    Infraestructura y funciones (AWS CDK + Lambda)
  lib/            Definición de la infraestructura
  lambda/         Código de las funciones
  test/           Pruebas de las funciones
```

## Diseño

- **Colores:** vino `#A3195B`, rosa suave `#F2C9D9` y beige `#F3EBE2`.
- **Tipografía:** Nunito.

## Lo que sigue

- **App para especialistas de verdad:** inicio de sesión con **Amazon Cognito**, citas e indicaciones en **DynamoDB** (cada centro ve solo sus citas) y aviso a la paciente cuando llegan sus indicaciones. Al registrarse, la especialista también daría su **matrícula profesional** para verificar que es médica.
- Que la especialista escanee el QR de la ficha con la cámara.
- Una página para que los consultorios registren su accesibilidad.
- Reseñas de las propias usuarias.
- Responder solo con la voz.
- Explicaciones redactadas con IA (**Amazon Bedrock**): la Lambda `recomendar` ya tiene el código y, si Bedrock no responde, usa el texto con reglas. Falta que AWS habilite el acceso a los modelos en el proyecto.

## Equipo

- Diana Boutier Vaca · [@BoutierDiana](https://github.com/BoutierDiana)
