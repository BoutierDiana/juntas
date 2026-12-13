import { useState } from 'react';
import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import Ilustracion from '../componentes/Ilustracion.jsx';
import {
  EXTENSIONES, EDAD_MINIMA, EDAD_MAXIMA, EDAD_INICIAL,
  limpiarNombre, nombreValido, edadValida, limpiarCarnet, carnetValido, carnetTapado, textoCarnet,
} from '../logica/perfil.js';
import { hayDictado, dictar } from '../logica/dictado.js';
import { buscarDepartamento } from '../datos/ciudades.js';

const CAMPOS = ['nombre', 'edad', 'carnet'];
const VACIO = { nombre: '', edad: EDAD_INICIAL, carnet: '', extension: 'SC' };

const AVISO_DICTADO = {
  'sin-permiso': 'No diste permiso para usar el micrófono. Puedes escribir tu nombre.',
  'no-entendi': 'No te escuchamos bien. Toca "Dictar mi nombre" otra vez o escríbelo.',
};

function campoValido(campo, d) {
  if (campo === 'nombre') return nombreValido(d.nombre);
  if (campo === 'edad') return edadValida(d.edad);
  return carnetValido(d.carnet, d.extension);
}

// Registro de "Mis datos", una cosa por pantalla.
// modo "inicio": la primera vez que abre la app (se puede dejar para después).
// modo "nuevo": desde "Mis datos", si todavía no tiene.
// modo "editar": cambia un solo dato y vuelve.
export function Registro({ a, modo, campo }) {
  const [borrador, setBorrador] = useState(() => ({ ...VACIO, ...a.perfil }));
  const pasos = modo === 'editar' ? [campo] : [...CAMPOS, 'revisa'];
  const [paso, setPaso] = useState(0);
  const actual = pasos[paso];
  const cambiar = (cambios) => setBorrador((b) => ({ ...b, ...cambios }));

  const guardar = () => {
    a.guardarPerfil({ ...borrador, nombre: limpiarNombre(borrador.nombre) });
    a.avisar(modo === 'editar' ? 'Listo, guardamos el cambio.' : 'Listo, guardamos tus datos en este celular.');
    if (modo === 'inicio') a.terminarRegistro();
    else a.atras();
  };
  const siguiente = () => (modo === 'editar' || actual === 'revisa' ? guardar() : setPaso(paso + 1));
  const atras = paso > 0 ? () => setPaso(paso - 1) : modo === 'inicio' ? null : a.atras;
  // En el primer inicio el departamento fue el paso 1, así que aquí son los pasos 2, 3 y 4.
  const extra = modo === 'inicio' ? 1 : 0;
  const progreso = actual !== 'revisa' && modo !== 'editar'
    ? { actual: paso + 1 + extra, total: CAMPOS.length + extra, texto: `Paso ${paso + 1 + extra} de ${CAMPOS.length + extra}` } : null;

  if (actual === 'revisa') {
    return (
      <div className="pantalla">
        <Barra onAtras={atras} titulo="Revisa tus datos" />
        <p className="texto">Si algo no está bien, toca "Cambiar".</p>
        <FilaDato etiqueta="Nombre" valor={limpiarNombre(borrador.nombre)} onCambiar={() => setPaso(0)} />
        <FilaDato etiqueta="Edad" valor={`${borrador.edad} años`} onCambiar={() => setPaso(1)} />
        <FilaDato etiqueta="Carnet de identidad" valor={textoCarnet(borrador)} onCambiar={() => setPaso(2)} />
        <p className="nota">Tus datos se guardan solo en este celular. Solo salen de aquí cuando tú envías tu ficha.</p>
        <div className="abajo">
          <button type="button" className="boton boton-principal" onClick={guardar}><Icono nombre="check" />Guardar mis datos</button>
        </div>
      </div>
    );
  }

  const listo = campoValido(actual, borrador);
  const textoBoton = modo === 'editar' ? 'Guardar' : 'Siguiente';
  return (
    <div className="pantalla">
      <Barra onAtras={atras} progreso={progreso} titulo={progreso ? undefined : 'Mis datos'}
        textoParaLeer={{ nombre: '¿Cómo te llamas?', edad: '¿Cuántos años tienes?', carnet: '¿Cuál es tu carnet de identidad?' }[actual]} />
      {modo === 'inicio' && paso === 0 && (
        <div className="caja-azul">
          <Ilustracion nombre="escudo" ancho={52} alto={52} />
          <span>Cuéntanos quién eres para armar tu ficha. <b>Se guarda solo en tu celular</b> y puedes cambiarlo cuando quieras.</span>
        </div>
      )}
      {actual === 'nombre' && <PasoNombre borrador={borrador} cambiar={cambiar} avisar={a.avisar} />}
      {actual === 'edad' && <PasoEdad borrador={borrador} cambiar={cambiar} />}
      {actual === 'carnet' && <PasoCarnet borrador={borrador} cambiar={cambiar} />}
      <div className="abajo">
        <button type="button" className="boton boton-principal" disabled={!listo} onClick={siguiente}>
          {listo ? <>{textoBoton}<Icono nombre="flecha" /></> : { nombre: 'Escribe tu nombre para seguir', edad: 'Elige tu edad', carnet: 'Escribe tu carnet para seguir' }[actual]}
        </button>
        {modo === 'inicio' && paso === 0 && (
          <button type="button" className="boton boton-borde" onClick={a.omitirRegistro}>Ahora no</button>
        )}
      </div>
    </div>
  );
}

export function PasoNombre({ borrador, cambiar, avisar }) {
  const [escuchando, setEscuchando] = useState(false);
  const usarVoz = async () => {
    setEscuchando(true);
    try {
      cambiar({ nombre: limpiarNombre(await dictar()).replace(/[^\p{L}' -]/gu, '') });
    } catch (error) {
      avisar(AVISO_DICTADO[error.message] ?? AVISO_DICTADO['no-entendi']);
    } finally {
      setEscuchando(false);
    }
  };
  return (
    <>
      <h1 className="titulo"><label htmlFor="nombre">¿Cómo te llamas?</label></h1>
      <input id="nombre" className="campo" type="text" autoComplete="name" autoCapitalize="words" maxLength={60}
        value={borrador.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} placeholder="Tu nombre y apellido" />
      {hayDictado && (
        <button type="button" className="boton boton-secundario" onClick={usarVoz} disabled={escuchando} aria-busy={escuchando}>
          <Icono nombre="microfono" />{escuchando ? 'Te escuchamos… di tu nombre' : 'Dictar mi nombre'}
        </button>
      )}
    </>
  );
}

export function PasoEdad({ borrador, cambiar, minimo = EDAD_MINIMA }) {
  const poner = (edad) => cambiar({ edad: Math.min(EDAD_MAXIMA, Math.max(minimo, edad)) });
  return (
    <>
      <h1 className="titulo" id="titulo-edad">¿Cuántos años tienes?</h1>
      <p className="texto">Usa los botones o escribe el número.</p>
      <div className="contador" role="group" aria-labelledby="titulo-edad">
        <button type="button" className="contador-boton" onClick={() => poner(borrador.edad - 1)} aria-label="Un año menos"><Icono nombre="linea" /></button>
        <input className="campo contador-numero" type="number" inputMode="numeric" min={minimo} max={EDAD_MAXIMA}
          aria-label="Edad en años" value={borrador.edad}
          onChange={(e) => cambiar({ edad: Number.parseInt(e.target.value, 10) || 0 })} onBlur={() => poner(borrador.edad || EDAD_INICIAL)} />
        <button type="button" className="contador-boton" onClick={() => poner(borrador.edad + 1)} aria-label="Un año más"><Icono nombre="mas" /></button>
      </div>
      <p className="nota">{borrador.edad} años</p>
    </>
  );
}

export function PasoCarnet({ borrador, cambiar }) {
  return (
    <>
      <h1 className="titulo"><label htmlFor="carnet">¿Cuál es tu carnet de identidad?</label></h1>
      <input id="carnet" className="campo" type="text" inputMode="numeric" autoComplete="off" maxLength={10}
        value={borrador.carnet} onChange={(e) => cambiar({ carnet: limpiarCarnet(e.target.value) })} placeholder="Solo los números" />
      <b id="titulo-extension" style={{ fontSize: 18 }}>¿De qué departamento es?</b>
      <div className="extensiones" role="group" aria-labelledby="titulo-extension">
        {EXTENSIONES.map((e) => (
          <button key={e.valor} type="button" className="extension" aria-pressed={borrador.extension === e.valor}
            aria-label={e.texto} onClick={() => cambiar({ extension: e.valor })}>
            <b>{e.valor}</b><small>{e.texto}</small>
          </button>
        ))}
      </div>
    </>
  );
}

export function FilaDato({ etiqueta, valor, onCambiar, extra }) {
  return (
    <div className="fila-revisa">
      <span>{etiqueta}<b>{valor}</b>{extra}</span>
      {onCambiar && <button type="button" className="boton-cambiar" onClick={onCambiar} aria-label={`Cambiar: ${etiqueta}`}>Cambiar</button>}
    </div>
  );
}

// "Mis datos": ver, cambiar o borrar el perfil.
export function MisDatos({ a }) {
  const [verCarnet, setVerCarnet] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const { perfil } = a;

  if (!perfil) {
    return (
      <div className="pantalla">
        <Barra onAtras={a.atras} titulo="Mis datos" />
        <p className="texto">Todavía no guardaste tus datos. Con tu nombre, edad y carnet, tu ficha llega completa al consultorio.</p>
        <div className="abajo">
          <button type="button" className="boton boton-principal" onClick={() => a.ir('registro', { modo: 'nuevo' })}>
            <Icono nombre="mas" />Agregar mis datos
          </button>
        </div>
      </div>
    );
  }

  if (confirmar) {
    return (
      <div className="pantalla">
        <Barra onAtras={() => setConfirmar(false)} titulo="Borrar mis datos" />
        <p className="caja-beige">Se borrarán tu nombre, tu edad y tu carnet de este celular. Tus respuestas del quiz no se borran.</p>
        <div className="abajo">
          <button type="button" className="boton boton-principal" onClick={() => { a.borrarPerfil(); a.avisar('Borramos tus datos de este celular.'); a.atras(); }}>
            Sí, borrar mis datos
          </button>
          <button type="button" className="boton boton-secundario" onClick={() => setConfirmar(false)}>No, volver</button>
        </div>
      </div>
    );
  }

  const cambiar = (campo) => () => a.ir('registro', { modo: 'editar', campo });
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Mis datos" />
      <FilaDato etiqueta="Nombre" valor={perfil.nombre} onCambiar={cambiar('nombre')} />
      <FilaDato etiqueta="Edad" valor={`${perfil.edad} años`} onCambiar={cambiar('edad')} />
      <FilaDato etiqueta="Carnet de identidad" valor={verCarnet ? textoCarnet(perfil) : carnetTapado(perfil)} onCambiar={cambiar('carnet')}
        extra={(
          <button type="button" className="enlace" onClick={() => setVerCarnet((v) => !v)} aria-pressed={verCarnet}>
            {verCarnet ? 'Ocultar' : 'Mostrar'}
          </button>
        )} />
      <FilaDato etiqueta="Tu departamento" valor={buscarDepartamento(a.ciudad)?.nombre} onCambiar={() => a.ir('ciudad', { modo: 'cambiar' })} />
      <p className="nota">Se guardan solo en este celular. Solo salen de aquí cuando tú envías tu ficha.</p>
      <div className="abajo">
        <button type="button" className="boton boton-borde" onClick={() => setConfirmar(true)}>Borrar mis datos</button>
      </div>
    </div>
  );
}
