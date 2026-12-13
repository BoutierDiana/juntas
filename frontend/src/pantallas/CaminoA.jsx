import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import Ilustracion from '../componentes/Ilustracion.jsx';
import { leer } from '../logica/voz.js';
import { PREGUNTAS, buscarOpcion } from '../datos/preguntas.js';
import { NOMBRES_ZONA } from '../datos/consultorios-demo.js';
import { recomendar, evaluar, explicar } from '../logica/ranking.js';
import { recomendarEnLinea } from '../logica/api.js';
import { lineasFicha, textoQR, compartirFicha } from '../logica/ficha.js';
import { perfilCompleto, limpiarNombre, carnetTapado, consejoPorEdad, iniciales } from '../logica/perfil.js';
import { buscarDepartamento } from '../datos/ciudades.js';
import { pedirUbicacion, zonaDesde, ciudadDesde, distanciaA, textoDistancia, desempatarPorDistancia, abrirComoLlegar } from '../logica/ubicacion.js';

const AVISO_UBICACION = {
  denegado: 'No diste permiso para usar tu ubicación. Elige tu zona con los botones de arriba.',
  'sin-soporte': 'Tu celular no puede compartir la ubicación. Elige tu zona con los botones de arriba.',
  'no-disponible': 'No pudimos encontrar tu ubicación. Elige tu zona con los botones de arriba.',
};

// Tarjeta celeste "Usar mi ubicación" (se usa aquí y al elegir departamento).
export function BotonUbicacionVista({ onClick, buscando }) {
  return (
    <button type="button" className="boton-ubicacion" onClick={onClick} disabled={buscando} aria-busy={buscando}>
      <span className="chip-icono"><Icono nombre="ubicacion" /></span>
      <span style={{ flex: 1 }}>{buscando ? 'Buscando tu ubicación…' : 'Usar mi ubicación'}</span>
      <Icono nombre="chevron" />
    </button>
  );
}

// Botón "Usar mi ubicación": marca la zona sola y guarda la posición en memoria para las distancias.
function BotonUbicacion({ a }) {
  const [buscando, setBuscando] = useState(false);
  const usar = async () => {
    setBuscando(true);
    try {
      const posicion = await pedirUbicacion();
      const zona = zonaDesde(posicion, a.ciudad);
      if (!zona) {
        a.setUbicacion(null);
        const otra = ciudadDesde(posicion);
        a.avisar(otra?.disponible
          ? `Parece que estás en ${otra.nombre}. Para ver sus centros, cambia tu departamento en el inicio.`
          : `Estás fuera de ${buscarDepartamento(a.ciudad).ciudad}. Elige una zona con los botones.`);
      } else {
        a.setUbicacion(posicion);
        a.responder('zona', zona);
        a.avisar(`Listo: marcamos ${NOMBRES_ZONA[zona]}. Te diremos a qué distancia queda cada centro.`);
      }
    } catch (error) {
      a.avisar(AVISO_UBICACION[error.message] ?? AVISO_UBICACION['no-disponible']);
    } finally {
      setBuscando(false);
    }
  };
  return (
    <BotonUbicacionVista onClick={usar} buscando={buscando} />
  );
}

// "A 2,3 km de ti", solo si ella compartió su ubicación.
function Distancia({ a, consultorio }) {
  const km = distanciaA(a.ubicacion, consultorio);
  return km === null ? null : <span className="chip-azul"><Icono nombre="pin" />{textoDistancia(km)}</span>;
}

// Una pregunta del quiz. Tocar una opción solo la marca; el botón de abajo confirma.
export function Pregunta({ a, indice, actual, total, textoBoton, onSiguiente }) {
  const pregunta = PREGUNTAS[indice];
  const elegido = a.respuestas[pregunta.clave];
  const paraLeer = `${pregunta.texto} Opciones: ${pregunta.opciones.map((o) => o.texto).join(', ')}.`;

  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} progreso={{ actual, total }} textoParaLeer={paraLeer} />
      <div className="pregunta-cabecera">
        <div>
          <h1 className="titulo">{pregunta.texto}</h1>
          <p className="ayuda">{pregunta.ayuda ?? 'Toca una opción. Puedes cambiarla después.'}</p>
        </div>
        {pregunta.ilustracion && <Ilustracion nombre={pregunta.ilustracion} ancho={88} alto={104} />}
      </div>
      <div className={`opciones ${pregunta.usarUbicacion ? 'compactas' : ''}`} role="group" aria-label={pregunta.texto}>
        {pregunta.opciones.map((o) => (
          <button key={o.valor} type="button" className="opcion" aria-pressed={elegido === o.valor}
            onClick={() => a.responder(pregunta.clave, o.valor)}>
            <span className="opcion-icono"><Icono nombre={o.icono} /></span>
            <span className="opcion-texto">{o.texto}</span>
            {elegido === o.valor && <span className="opcion-check"><Icono nombre="check" /></span>}
          </button>
        ))}
      </div>
      {pregunta.usarUbicacion && <BotonUbicacion a={a} />}
      {pregunta.usarUbicacion && <p className="nota">Tu ubicación se usa solo en tu celular y no se guarda.</p>}
      {pregunta.nota && <p className="nota">{pregunta.nota}</p>}
      <div className="abajo">
        <button type="button" className="boton boton-principal" disabled={!elegido} onClick={onSiguiente}>
          {elegido ? <>{textoBoton}<Icono nombre="flecha" /></> : 'Elige una opción para seguir'}
        </button>
      </div>
    </div>
  );
}

// Muestra las respuestas y deja cambiar cualquiera sin repetir las demás.
export function Revisa({ a, indices, textoBoton, onListo }) {
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Revisa tus respuestas" />
      <div className="caja-rosa">
        <Ilustracion nombre="manos-corazon" ancho={64} alto={58} />
        <span><b style={{ fontFamily: 'var(--fuente-titulo)', fontSize: 18 }}>¡Lista!</b><br />
          Si algo no está bien, toca "Cambiar". Vuelves aquí sin repetir las demás.</span>
      </div>
      {indices.map((i) => {
        const p = PREGUNTAS[i];
        const opcion = buscarOpcion(p.clave, a.respuestas[p.clave]);
        return (
          <div className="fila-revisa" key={p.clave}>
            <span className="numero" aria-hidden="true">{i + 1}</span>
            <span>{p.texto.replace(/[¿?]/g, '')}<b>{opcion ? opcion.corto ?? opcion.texto : 'Sin responder'}</b></span>
            <button type="button" className="boton-cambiar" onClick={() => a.ir('pregunta', { modo: 'cambio', indice: i })}
              aria-label={`Cambiar: ${p.texto}`}>Cambiar</button>
          </div>
        );
      })}
      <div className="abajo">
        <button type="button" className="boton boton-principal" onClick={onListo}>{textoBoton}<Icono nombre="flecha" /></button>
      </div>
    </div>
  );
}

// Resultados de la API para estas respuestas y este departamento, si ya llegaron.
function resultadosEnLinea(a) {
  return a.enLinea?.clave === JSON.stringify({ respuestas: a.respuestas, ciudad: a.ciudad }) ? a.enLinea.resultados : null;
}

// Anillo con el porcentaje de compatibilidad.
function Anillo({ porcentaje }) {
  const largo = 2 * Math.PI * 32;
  return (
    <div className="anillo" role="img" aria-label={`${porcentaje} % compatible`}>
      <svg viewBox="0 0 76 76" aria-hidden="true">
        <circle cx="38" cy="38" r="32" fill="none" stroke="var(--rosa-icono)" strokeWidth="8" />
        <circle cx="38" cy="38" r="32" fill="none" stroke="var(--vino)" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${(largo * porcentaje) / 100} ${largo}`} />
      </svg>
      <span aria-hidden="true">{porcentaje}%</span>
    </div>
  );
}

export function Resultados({ a }) {
  // Se muestran al instante con los datos locales y luego se actualizan con la API
  // (consultorios de DynamoDB y explicación de Bedrock). Si la API falla, quedan los locales.
  const clave = JSON.stringify({ respuestas: a.respuestas, ciudad: a.ciudad });
  const { guardarEnLinea } = a;
  useEffect(() => {
    let vigente = true;
    const { respuestas, ciudad } = JSON.parse(clave);
    recomendarEnLinea(respuestas, ciudad)
      .then((resultados) => {
        // Solo se usan si son de su departamento (una API vieja podría devolver otra ciudad).
        if (vigente && resultados?.length && resultados.every((r) => r.consultorio.ciudadId === ciudad)) guardarEnLinea({ clave, resultados });
      })
      .catch(() => {});
    return () => { vigente = false; };
  }, [clave, guardarEnLinea]);
  const resultados = desempatarPorDistancia(resultadosEnLinea(a) ?? recomendar(a.respuestas, a.consultoriosCiudad, 3), a.ubicacion);
  const [primero, ...otros] = resultados;
  const algunoCumple = resultados.some((r) => r.cumpleTodo);

  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Tus mejores opciones" textoParaLeer={`La mejor opción para ti es ${primero.consultorio.nombre}, ${primero.porcentaje} por ciento compatible.`} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <p className="texto" style={{ flex: 1 }}>
          {algunoCumple
            ? 'Ordenamos los consultorios según lo que nos contaste.'
            : 'No encontramos un consultorio que tenga todo. Estas son las opciones más cercanas; en cada una te decimos qué le falta.'}
        </p>
        <Ilustracion nombre="mapa" ancho={86} alto={74} />
      </div>
      <button type="button" className="tarjeta tarjeta-boton tarjeta-destacada" onClick={() => a.ir('detalle', { id: primero.consultorio.id })}>
        <span className="pildora-mejor"><Icono nombre="corazon" />Mejor opción para ti</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <b style={{ fontSize: 20, lineHeight: 1.2 }}>{primero.consultorio.nombre}</b>
            {primero.consultorio.direccion && <small style={{ fontSize: 15, color: 'var(--gris)' }}>{primero.consultorio.direccion}</small>}
          </div>
          <Anillo porcentaje={primero.porcentaje} />
        </div>
        <div className="chips">
          <Distancia a={a} consultorio={primero.consultorio} />
          {primero.motivos.filter((m) => m.ok).slice(0, 3).map((m) => <span className="chip" key={m.texto}>{m.texto}</span>)}
        </div>
        <span className="boton boton-principal" style={{ minHeight: 56 }}>Ver este centro<Icono nombre="flecha" /></span>
      </button>
      {otros.map((r) => (
        <button type="button" key={r.consultorio.id} className="tarjeta tarjeta-boton" onClick={() => a.ir('detalle', { id: r.consultorio.id })}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="cuadro-porcentaje" aria-label={`${r.porcentaje} % compatible`}>{r.porcentaje}%</span>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
              <b style={{ fontSize: 18, lineHeight: 1.2 }}>{r.consultorio.nombre}</b>
              {r.consultorio.direccion && <small style={{ fontSize: 14, color: 'var(--gris)' }}>{r.consultorio.direccion}</small>}
              <Distancia a={a} consultorio={r.consultorio} />
            </div>
            <Icono nombre="chevron" className="vino" />
          </div>
        </button>
      ))}
      <p className="nota">Toca un consultorio para ver qué tiene y contactarlo.</p>
      <div className="abajo">
        <button type="button" className="boton boton-secundario" onClick={a.atras}><Icono nombre="lapiz" />Cambiar mis respuestas</button>
        <p className="demo">Centros de ejemplo: los nombres son inventados.</p>
      </div>
    </div>
  );
}

export function Acciones({ a, consultorio }) {
  const demo = () => a.avisar('Este es un centro de ejemplo: todavía no tiene teléfono real.');
  return (
    <div className="acciones">
      <button type="button" className="accion" onClick={demo}><Icono nombre="telefono" />Llamar</button>
      <button type="button" className="accion" onClick={demo}><Icono nombre="mensaje" />WhatsApp</button>
      <button type="button" className="accion azul" onClick={() => abrirComoLlegar(consultorio)}><Icono nombre="pin" />Cómo llegar</button>
    </div>
  );
}

export function Detalle({ a, id }) {
  const resultado = resultadosEnLinea(a)?.find((r) => r.consultorio.id === id)
    ?? evaluar(a.consultorios.find((c) => c.id === id), a.respuestas);
  const { consultorio } = resultado;
  const textoPorQue = resultado.explicacion ?? explicar(resultado);

  return (
    <div className="pantalla">
      <div className="detalle-cabecera">
        <div className="botones">
          <button type="button" className="boton-icono blanco" onClick={a.atras} aria-label="Atrás"><Icono nombre="atras" /></button>
          <button type="button" className="boton-icono blanco" onClick={() => leer(`${consultorio.nombre}. ${textoPorQue}`)} aria-label="Escuchar en voz alta">
            <Icono nombre="altavoz" />
          </button>
        </div>
        <Ilustracion nombre="consultorio" ancho={200} alto={150} />
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
          <h1 className="titulo" style={{ fontSize: 25 }}>{consultorio.nombre}</h1>
          <p style={{ fontSize: 15, color: 'var(--gris)', lineHeight: 1.4 }}>
            {consultorio.doctora ? 'Ginecóloga' : 'Ginecólogo'} · {NOMBRES_ZONA[consultorio.zona]}
            {consultorio.direccion && <><br />{consultorio.direccion}</>}
          </p>
          <Distancia a={a} consultorio={consultorio} />
        </div>
        <span className="cuadro-porcentaje" style={{ width: 'auto', padding: '0 12px', fontSize: 17 }}>{resultado.porcentaje}% <span className="sr-only">compatible contigo</span></span>
      </div>
      <Acciones a={a} consultorio={consultorio} />
      <div className="caja-azul" style={{ display: 'block' }}>
        <b>¿Por qué te lo recomendamos?</b><br />{textoPorQue}
        {resultado.fuenteExplicacion === 'bedrock' && (
          <span style={{ display: 'block', marginTop: 8, fontSize: 14 }}>Redactado con IA (Amazon Bedrock) a partir de los datos del consultorio.</span>
        )}
      </div>
      <h2 className="titulo-chico" style={{ fontSize: 19 }}>Accesibilidad</h2>
      <ul className="accesible">
        {resultado.motivos.map((m) => (
          <li key={m.texto} className={m.ok ? '' : 'falta'}>
            <span className={`marca ${m.ok ? 'marca-ok' : 'marca-falta'}`} aria-label={m.ok ? 'Sí' : 'Falta'}>
              <Icono nombre={m.ok ? 'check' : 'exclamacion'} />
            </span>
            {m.texto}
          </li>
        ))}
      </ul>
      <p className="demo">Centro de ejemplo: el nombre es inventado y la ubicación, aproximada.</p>
      <div className="abajo">
        <button type="button" className="boton boton-principal" onClick={() => a.elegirConsultorio(id)}>
          <Icono nombre="check" />Elegir este centro
        </button>
      </div>
    </div>
  );
}

// Ficha "Cómo atenderme" con forma de carnet: QR, datos (carnet tapado) y lo que necesita.
// En pantalla el carnet va tapado; completo solo en el QR y en WhatsApp.
export function Carnet({ respuestas, perfil, tamano = 132 }) {
  const completo = perfilCompleto(perfil);
  return (
    <div className="carnet">
      <div className="carnet-banda"><span className="saludo">Juntas</span><small>CÓMO ATENDERME</small></div>
      <div className="carnet-cuerpo">
        <div className="qr">
          <QRCodeSVG value={textoQR(respuestas, perfil)} size={tamano} fgColor="#3A1820" level="M" title="Código QR de tu ficha" />
        </div>
        {completo && (
          <div className="carnet-persona">
            <span className="avatar" aria-hidden="true">{iniciales(perfil)}</span>
            <span><b>{limpiarNombre(perfil.nombre)}</b><span>{perfil.edad} años · CI {carnetTapado(perfil)}</span></span>
          </div>
        )}
        <div className="chips">
          {lineasFicha(respuestas).map((l) => <span className="chip" key={l} style={{ fontSize: 15 }}>{l}</span>)}
        </div>
      </div>
    </div>
  );
}

// Consejo según la edad (si tiene datos).
export function ConsejoEdad({ perfil }) {
  const consejo = perfilCompleto(perfil) ? consejoPorEdad(perfil) : null;
  return consejo ? <p className="caja-beige" style={{ width: '100%', textAlign: 'left' }}>{consejo}</p> : null;
}

// Aviso antes de enviar: la ficha lleva su nombre y su carnet completos.
export function AvisoEnvio({ perfil }) {
  return perfilCompleto(perfil)
    ? <p className="nota">Tu ficha lleva tu nombre y tu carnet. Envíala solo a tu consultorio.</p>
    : null;
}

export function FichaLista({ a }) {
  const consultorio = a.consultorios.find((c) => c.id === a.consultorioId);
  return (
    <div className="pantalla">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h1 className="titulo">Tu ficha quedó lista</h1>
          <p className="texto">La armamos con tus respuestas. No tuviste que escribir nada.</p>
        </div>
        <Ilustracion nombre="documento" ancho={76} alto={88} />
      </div>
      <Carnet respuestas={a.respuestas} perfil={a.perfil} />
      <ConsejoEdad perfil={a.perfil} />
      <div className="caja-rosa">
        <Ilustracion nombre="escudo" ancho={46} alto={46} />
        <span style={{ fontSize: 15 }}>Se guarda solo en tu celular. La encuentras en "Ya tengo una cita".</span>
      </div>
      <div className="abajo">
        <AvisoEnvio perfil={a.perfil} />
        <button type="button" className="boton boton-principal" onClick={() => compartirFicha(a.respuestas, a.perfil)}>
          <Icono nombre="mensaje" />Enviar {consultorio ? `al ${consultorio.nombre}` : 'mi ficha'}
        </button>
        {consultorio && (
          <button type="button" className="boton boton-azul" onClick={() => a.ir('pedirCita')}>
            <Icono nombre="calendario" />Pedir cita en este centro
          </button>
        )}
        <button type="button" className="boton boton-borde" onClick={() => a.reiniciar('inicio')}>
          <Icono nombre="casa" />Volver al inicio
        </button>
      </div>
    </div>
  );
}
