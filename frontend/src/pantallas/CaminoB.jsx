import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import { NOMBRES_ZONA, CARACTERISTICAS } from '../datos/consultorios-demo.js';
import { lineasFicha, compartirFicha } from '../logica/ficha.js';
import { Carnet, ConsejoEdad, AvisoEnvio } from './CaminoA.jsx';
import Ilustracion from '../componentes/Ilustracion.jsx';
import { lineaDatos } from '../logica/perfil.js';
import { abrirComoLlegar } from '../logica/ubicacion.js';

// Si todavía no tiene ficha, la crea con 3 preguntas.
export function TieneFicha({ a }) {
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="" />
      <Ilustracion nombre="documento" ancho={110} alto={124} style={{ alignSelf: 'center' }} />
      <h1 className="titulo">Primero, creemos tu ficha "Cómo atenderme"</h1>
      <p className="texto">Es la tarjeta que le dice al consultorio cómo ayudarte antes de que llegues. Son solo 3 preguntas.</p>
      <button type="button" className="boton-grande" style={{ background: 'var(--vino)', color: '#fff' }} onClick={a.empezarFicha}>
        <Icono nombre="mas" />Crear mi ficha
      </button>
      <button type="button" className="boton-grande" style={{ background: 'var(--rosa-icono)', color: 'var(--vino)', minHeight: 96 }} onClick={a.empezarBusqueda}>
        <Icono nombre="buscar" />Mejor busco ginecóloga
      </button>
    </div>
  );
}

export function MiFicha({ a }) {
  const lineas = lineasFicha(a.respuestas);
  const datos = lineaDatos(a.perfil);
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo={'Tu ficha "Cómo atenderme"'}
        textoParaLeer={`Tu ficha dice: ${datos ? `${a.perfil.nombre}, ${a.perfil.edad} años. ` : ''}${lineas.join('. ')}.`} />
      <Carnet respuestas={a.respuestas} perfil={a.perfil} tamano={200} />
      <p style={{ textAlign: 'center', fontSize: 17, fontWeight: 600, color: 'var(--vino)' }}>Presenta este código en tu consulta</p>
      <ConsejoEdad perfil={a.perfil} />
      <div className="abajo">
        <AvisoEnvio perfil={a.perfil} />
        <button type="button" className="boton boton-principal" onClick={() => compartirFicha(a.respuestas, a.perfil)}>
          <Icono nombre="mensaje" />Enviar al consultorio
        </button>
        <button type="button" className="boton boton-secundario" onClick={() => a.ir('revisa', { modo: 'ficha' })}>
          <Icono nombre="lapiz" />Editar mi ficha
        </button>
        <button type="button" className="boton boton-borde" onClick={() => a.ir('miConsultorio')}>
          Siguiente: revisar mi consultorio<Icono nombre="flecha" />
        </button>
      </div>
    </div>
  );
}

export function MiConsultorio({ a }) {
  const consultorio = a.consultorios.find((c) => c.id === a.consultorioId);

  if (!consultorio) {
    return (
      <div className="pantalla">
        <Barra onAtras={a.atras} titulo="¿Dónde es tu cita?" />
        <p className="texto">Elige tu consultorio para ver qué tan accesible es.</p>
        {a.consultoriosCiudad.map((c) => (
          <button type="button" key={c.id} className="menu" onClick={() => a.setConsultorioId(c.id)}>
            <span className="opcion-icono" style={{ background: 'var(--rosa-icono)' }}><Icono nombre="pin" /></span>
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              {c.nombre}<small style={{ fontSize: 15, color: 'var(--gris)' }}>{c.direccion ?? NOMBRES_ZONA[c.zona]}</small>
            </span>
          </button>
        ))}
        <p className="demo">Centros de ejemplo: los nombres son inventados.</p>
      </div>
    );
  }

  const tiene = CARACTERISTICAS.filter(([clave]) => consultorio[clave]);
  const falta = CARACTERISTICAS.filter(([clave]) => !consultorio[clave]);
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Revisar mi consultorio" />
      <div className="tarjeta">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <b className="titulo-chico" style={{ fontSize: 20 }}>{consultorio.nombre}</b>
          <span style={{ background: tiene.length >= 5 ? 'var(--vino)' : 'var(--arena)', color: '#fff', borderRadius: 999, padding: '4px 12px', fontSize: 14, fontWeight: 700 }}>
            {tiene.length >= 5 ? 'Accesible' : 'Accesible en parte'}
          </span>
        </div>
        <span style={{ fontSize: 15, color: 'var(--gris)', fontWeight: 700 }}>
          {NOMBRES_ZONA[consultorio.zona]}{consultorio.direccion && ` · ${consultorio.direccion}`}
        </span>
        <b style={{ fontSize: 17, marginTop: 6 }}>¿Qué tan accesible es?</b>
        <ul className="lista" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {tiene.map(([clave, texto]) => (
            <li className="item" key={clave}><span className="marca marca-ok" aria-label="Sí"><Icono nombre="check" /></span>{texto}</li>
          ))}
          {falta.map(([clave, texto]) => (
            <li className="item" key={clave} style={{ color: 'var(--tinta-suave)' }}><span className="marca marca-falta" aria-label="No tiene"><Icono nombre="exclamacion" /></span>Sin {texto.toLowerCase()}</li>
          ))}
        </ul>
      </div>
      <div className="abajo">
        <button type="button" className="boton boton-secundario"
          onClick={() => abrirComoLlegar(consultorio)}>
          <Icono nombre="ubicacion" />Cómo llegar
        </button>
        <button type="button" className="boton boton-borde" onClick={() => a.setConsultorioId(null)}>Es otro consultorio</button>
        <button type="button" className="boton boton-principal" onClick={() => a.ir('preparate')}>
          Siguiente: prepararme<Icono nombre="flecha" />
        </button>
      </div>
    </div>
  );
}

const PREGUNTAS_CONSULTA = [
  ['anticonceptivos', 'Anticonceptivos'],
  ['coagulos', 'Riesgo de coágulos'],
  ['embarazo', 'Embarazo'],
  ['vida-sexual', 'Vida sexual'],
];

export function Preparate({ a }) {
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Prepárate para tu consulta" />
      <div className="caja-rosa"><Icono nombre="portapapeles" />Lleva tu ficha con QR</div>
      <div className="caja-rosa"><Icono nombre="corazon" />Tu salud es importante: pregunta todo</div>
      <b style={{ fontSize: 18 }}>Marca lo que quieres preguntar:</b>
      {PREGUNTAS_CONSULTA.map(([clave, texto]) => {
        const marcada = a.marcadas.includes(clave);
        return (
          <button type="button" key={clave} className="casilla" aria-pressed={marcada} onClick={() => a.alternarMarcada(clave)}>
            <span className="casilla-cuadro">{marcada && <Icono nombre="check" />}</span>{texto}
          </button>
        );
      })}
      <div className="abajo">
        <button type="button" className="boton boton-principal" onClick={() => a.ir('listo')}>Estoy lista</button>
      </div>
    </div>
  );
}

export function Listo({ a }) {
  return (
    <div className="pantalla centrada">
      <Ilustracion nombre="manos-corazon" ancho={170} alto={152} style={{ marginTop: 16 }} />
      <h1 className="saludo" style={{ fontSize: 40 }}>¡Listo!</h1>
      <p className="texto" style={{ fontSize: 19 }}>Tienes tu ficha y tus preguntas preparadas.</p>
      <button type="button" className="aviso" onClick={() => a.ir('miCita')}>
        <span className="aviso-icono"><Icono nombre="campana" /></span>
        <b style={{ fontSize: 16, lineHeight: 1.35 }}>Después de tu cita, aquí verás lo que te indicó la doctora.</b>
      </button>
      <div className="abajo">
        <button type="button" className="boton boton-principal" onClick={() => a.reiniciar('inicio')}>
          <Icono nombre="casa" />Volver al inicio
        </button>
      </div>
    </div>
  );
}
