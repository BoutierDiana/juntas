import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import { PREGUNTAS, COLORES, buscarOpcion } from '../datos/preguntas.js';
import { NOMBRES_ZONA } from '../datos/consultorios-demo.js';
import { recomendar, evaluar, explicar } from '../logica/ranking.js';
import { recomendarEnLinea } from '../logica/api.js';
import { lineasFicha, textoQR, compartirFicha } from '../logica/ficha.js';
import { perfilCompleto, limpiarNombre, carnetTapado, consejoPorEdad } from '../logica/perfil.js';
import { buscarDepartamento } from '../datos/ciudades.js';
import { pedirUbicacion, zonaDesde, ciudadDesde, distanciaA, textoDistancia, desempatarPorDistancia, abrirComoLlegar } from '../logica/ubicacion.js';

const AVISO_UBICACION = {
  denegado: 'No diste permiso para usar tu ubicación. Elige tu zona con los botones de arriba.',
  'sin-soporte': 'Tu celular no puede compartir la ubicación. Elige tu zona con los botones de arriba.',
  'no-disponible': 'No pudimos encontrar tu ubicación. Elige tu zona con los botones de arriba.',
};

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
    <button type="button" className="boton boton-borde" onClick={usar} disabled={buscando} aria-busy={buscando}>
      <Icono nombre="ubicacion" />{buscando ? 'Buscando tu ubicación…' : 'Usar mi ubicación'}
    </button>
  );
}

// "A 2,3 km de ti", solo si ella compartió su ubicación.
function Distancia({ a, consultorio }) {
  const km = distanciaA(a.ubicacion, consultorio);
  return km === null ? null : <small style={{ display: 'block', fontSize: 15, fontWeight: 800, color: 'var(--vino)' }}>{textoDistancia(km)}</small>;
}

// Una pregunta del quiz. Tocar una opción solo la marca; el botón de abajo confirma.
export function Pregunta({ a, indice, actual, total, textoBoton, onSiguiente }) {
  const pregunta = PREGUNTAS[indice];
  const elegido = a.respuestas[pregunta.clave];
  const paraLeer = `${pregunta.texto} Opciones: ${pregunta.opciones.map((o) => o.texto).join(', ')}.`;

  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} progreso={{ actual, total }} textoParaLeer={paraLeer} />
      <h1 className="titulo">{pregunta.texto}</h1>
      {pregunta.ayuda && <p className="caja-beige" style={{ color: 'var(--tinta-suave)' }}>{pregunta.ayuda}</p>}
      <div className="opciones" role="group" aria-label={pregunta.texto}>
        {pregunta.opciones.map((o, i) => (
          <button key={o.valor} type="button" className="opcion" aria-pressed={elegido === o.valor}
            onClick={() => a.responder(pregunta.clave, o.valor)}>
            <span className="opcion-icono" style={{ background: COLORES[i % COLORES.length] }}><Icono nombre={o.icono} /></span>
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
      <p className="texto">Si algo no está bien, toca "Cambiar". Vuelves aquí sin repetir las demás.</p>
      {indices.map((i) => {
        const p = PREGUNTAS[i];
        const opcion = buscarOpcion(p.clave, a.respuestas[p.clave]);
        return (
          <div className="fila-revisa" key={p.clave}>
            <span>{i + 1}. {p.texto.replace(/[¿?]/g, '')}<b>{opcion ? opcion.corto ?? opcion.texto : 'Sin responder'}</b></span>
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
      <Barra onAtras={a.atras} titulo="Tus mejores opciones" />
      {!algunoCumple && (
        <p className="caja-beige">No encontramos un consultorio que tenga todo. Estas son las opciones más cercanas; en cada una te decimos qué le falta.</p>
      )}
      <button type="button" className="tarjeta tarjeta-boton tarjeta-destacada" onClick={() => a.ir('detalle', { id: primero.consultorio.id })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 20 }}>{primero.consultorio.nombre}</b>
            {primero.consultorio.direccion && <small style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--gris)' }}>{primero.consultorio.direccion}</small>}
            <Distancia a={a} consultorio={primero.consultorio} />
            <div className="porcentaje">{primero.porcentaje} % <small>compatible</small></div>
          </div>
          <Icono nombre="chevron" className="vino" />
        </div>
        <div className="chips">
          {primero.motivos.filter((m) => m.ok).slice(0, 3).map((m) => <span className="chip" key={m.texto}>{m.texto}</span>)}
        </div>
      </button>
      {otros.map((r) => (
        <button type="button" key={r.consultorio.id} className="tarjeta tarjeta-boton" onClick={() => a.ir('detalle', { id: r.consultorio.id })}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <b style={{ fontSize: 19 }}>{r.consultorio.nombre}</b>
            {r.consultorio.direccion && <small style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--gris)' }}>{r.consultorio.direccion}</small>}
            <Distancia a={a} consultorio={r.consultorio} />
              <div className="porcentaje" style={{ fontSize: 24 }}>{r.porcentaje} % <small>compatible</small></div>
            </div>
            <Icono nombre="chevron" />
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
      <button type="button" className="accion" onClick={() => abrirComoLlegar(consultorio)}><Icono nombre="pin" />Cómo llegar</button>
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
      <Barra onAtras={a.atras} titulo={consultorio.nombre} textoParaLeer={`${consultorio.nombre}. ${textoPorQue}`} />
      <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--gris)', marginTop: -8 }}>
        {consultorio.doctora ? 'Ginecóloga' : 'Ginecólogo'} · {NOMBRES_ZONA[consultorio.zona]}
        {consultorio.direccion && <><br />{consultorio.direccion}</>}
      </p>
      <Distancia a={a} consultorio={consultorio} />
      <div className="porcentaje" style={{ fontSize: 32 }}>{resultado.porcentaje} % <small>compatible contigo</small></div>
      <ul className="lista" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {resultado.motivos.map((m) => (
          <li className="item" key={m.texto}>
            <span className={`marca ${m.ok ? 'marca-ok' : 'marca-falta'}`} aria-label={m.ok ? 'Sí' : 'Falta'}>
              <Icono nombre={m.ok ? 'check' : 'exclamacion'} />
            </span>
            {m.texto}
          </li>
        ))}
      </ul>
      <div className="caja-beige">
        <b style={{ color: 'var(--vino-oscuro)' }}>¿Por qué te lo recomendamos?</b><br />{textoPorQue}
        {resultado.fuenteExplicacion === 'bedrock' && (
          <span style={{ display: 'block', marginTop: 8, fontSize: 13, color: 'var(--gris)' }}>Redactado con IA (Amazon Bedrock) a partir de los datos del consultorio.</span>
        )}
      </div>
      <p className="demo">Centro de ejemplo: el nombre es inventado y la ubicación, aproximada.</p>
      <div className="abajo">
        <Acciones a={a} consultorio={consultorio} />
        <button type="button" className="boton boton-principal" onClick={() => a.elegirConsultorio(id)}>
          <Icono nombre="documento" />Enviar mi ficha
        </button>
      </div>
    </div>
  );
}

export function FichaQR({ respuestas, perfil, tamano }) {
  return (
    <div className="qr">
      <QRCodeSVG value={textoQR(respuestas, perfil)} size={tamano} fgColor="#2E2026" level="M" title="Código QR de tu ficha" />
    </div>
  );
}

// Datos de la usuaria en la ficha. En pantalla el carnet va tapado; completo solo en el QR y en WhatsApp.
export function DatosFicha({ perfil }) {
  if (!perfilCompleto(perfil)) return null;
  const consejo = consejoPorEdad(perfil);
  return (
    <>
      <div className="tarjeta" style={{ width: '100%', textAlign: 'left', gap: 2 }}>
        <b style={{ fontSize: 19 }}>{limpiarNombre(perfil.nombre)}</b>
        <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--gris)' }}>{perfil.edad} años · CI {carnetTapado(perfil)}</span>
      </div>
      {consejo && <p className="caja-beige" style={{ width: '100%', textAlign: 'left' }}>{consejo}</p>}
    </>
  );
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
    <div className="pantalla centrada">
      <div className="circulo-ok"><Icono nombre="check" /></div>
      <h1 className="titulo">Tu ficha quedó lista</h1>
      <p className="texto">La armamos con tus respuestas. No tuviste que escribir nada.</p>
      <FichaQR respuestas={a.respuestas} perfil={a.perfil} tamano={170} />
      <DatosFicha perfil={a.perfil} />
      <div className="tarjeta" style={{ width: '100%', textAlign: 'left' }}>
        {lineasFicha(a.respuestas).map((l) => <b key={l} style={{ fontSize: 17 }}>{l}</b>)}
      </div>
      <p className="nota">Se guarda solo en tu celular. La encuentras en "Ya tengo una cita".</p>
      <div className="abajo">
        <AvisoEnvio perfil={a.perfil} />
        <button type="button" className="boton boton-principal" onClick={() => compartirFicha(a.respuestas, a.perfil)}>
          <Icono nombre="mensaje" />Enviar {consultorio ? `al ${consultorio.nombre}` : 'mi ficha'}
        </button>
        {consultorio && (
          <button type="button" className="boton boton-secundario" onClick={() => a.ir('pedirCita')}>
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
