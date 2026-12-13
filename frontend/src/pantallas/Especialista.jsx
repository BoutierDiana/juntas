// VISTA DE LA ESPECIALISTA (solo demo).
// No es parte de la app de pacientes: se abre con /?vista=especialista.
// En el producto real sería una app aparte, con inicio de sesión y las citas en AWS.
// En la demo comparte el celular con la app de pacientes, para que el jurado vea el circuito completo.
import { useEffect, useState } from 'react';
import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import Ilustracion from '../componentes/Ilustracion.jsx';
import { CONSULTORIOS } from '../datos/consultorios-demo.js';
import { DEPARTAMENTOS } from '../datos/ciudades.js';
import { cargar, guardar } from '../logica/guardado.js';
import { lineasFicha } from '../logica/ficha.js';
import {
  limpiarNombre, nombreValido, edadValida, carnetValido, textoCarnet, carnetTapado, primerNombre,
} from '../logica/perfil.js';
import {
  citasDemo, agruparAgenda, etiquetasCita, motivoCita, prepararSala, textoDia,
  MOMENTOS, CONTROLES, indicacionesValidas, medicamentoValido, armarIndicaciones,
} from '../logica/agenda.js';
import { hayDictado, dictar } from '../logica/dictado.js';
import { PasoNombre, PasoEdad, PasoCarnet, FilaDato } from './Registro.jsx';

const EDAD_MINIMA_ESPECIALISTA = 23;
const CAMPOS = ['nombre', 'edad', 'carnet', 'centro'];

function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function centro(id) {
  return CONSULTORIOS.find((c) => c.id === id);
}

export default function EspecialistaApp() {
  const [especialista, setEspecialista] = useState(() => cargar('especialista', null));
  const [citaPedida] = useState(() => cargar('citaPedida', null));
  const [atendidas, setAtendidas] = useState(() => cargar('atendidas', {}));
  const [sala, setSala] = useState(() => cargar('sala', {}));
  const [pila, setPila] = useState(() => [{ nombre: especialista ? 'agenda' : 'bienvenida' }]);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => guardar('especialista', especialista), [especialista]);
  useEffect(() => guardar('atendidas', atendidas), [atendidas]);
  useEffect(() => guardar('sala', sala), [sala]);
  useEffect(() => { document.title = 'Juntas nos cuidamos · Especialista'; }, []);

  const actual = pila[pila.length - 1];
  useEffect(() => { window.scrollTo(0, 0); }, [pila.length, actual.nombre]);
  useEffect(() => {
    if (!mensaje) return undefined;
    const t = setTimeout(() => setMensaje(''), 5000);
    return () => clearTimeout(t);
  }, [mensaje]);

  const hoy = hoyLocal();
  const citas = [...citasDemo(hoy), ...(citaPedida ? [citaPedida] : [])];

  const e = {
    especialista, citaPedida, citas, atendidas, sala, hoy,
    ir: (nombre, datos = {}) => setPila((p) => [...p, { nombre, ...datos }]),
    atras: () => setPila((p) => (p.length > 1 ? p.slice(0, -1) : [{ nombre: 'agenda' }])),
    reiniciar: (nombre) => setPila([{ nombre }]),
    avisar: setMensaje,
    guardarEspecialista: setEspecialista,
    borrarEspecialista: () => setEspecialista(null),
    alternarSala: (citaId, clave) => setSala((s) => {
      const lista = s[citaId] ?? [];
      return { ...s, [citaId]: lista.includes(clave) ? lista.filter((x) => x !== clave) : [...lista, clave] };
    }),
    enviarIndicaciones: (cita, datos) => {
      // Solo la cita pedida desde este celular llega a "Mi cita" de la app de pacientes.
      if (cita.propia) {
        guardar('indicaciones', armarIndicaciones(datos, { cita, especialista, consultorio: centro(especialista.consultorioId), hoy }));
      }
      setAtendidas((x) => ({ ...x, [cita.id]: true }));
    },
  };

  return (
    <main className="app app-especialista">
      <div className="franja" role="note">
        <span><b>Vista de la especialista · Demo</b><br />En el producto real es una app aparte</span>
        <a href="/" aria-label="Ir a la app de pacientes">Ir a pacientes</a>
      </div>
      {pantalla(actual, e)}
      {mensaje && <div className="mensaje" role="status">{mensaje}</div>}
    </main>
  );
}

function pantalla(actual, e) {
  const cita = e.citas.find((c) => c.id === actual.id);
  switch (actual.nombre) {
    case 'bienvenida': return <Bienvenida e={e} />;
    case 'registro': return <RegistroEspecialista key={`${actual.modo}${actual.campo ?? ''}`} e={e} modo={actual.modo} campo={actual.campo} />;
    case 'misDatos': return <MisDatosEspecialista e={e} />;
    case 'paciente': return cita ? <Paciente e={e} cita={cita} /> : <Agenda e={e} />;
    case 'indicar': return cita ? <Indicar e={e} cita={cita} /> : <Agenda e={e} />;
    case 'enviado': return cita ? <Enviado e={e} cita={cita} /> : <Agenda e={e} />;
    default: return e.especialista ? <Agenda e={e} /> : <Bienvenida e={e} />;
  }
}

function Bienvenida({ e }) {
  return (
    <div className="pantalla centrada">
      <img src="/ilustraciones/logo.webp" alt="Juntas nos cuidamos" width={200} height={76} style={{ objectFit: 'contain', marginTop: 16 }} />
      <Ilustracion nombre="doctora" ancho={150} alto={172} />
      <h1 className="titulo">Para especialistas</h1>
      <p className="texto">Así recibe el centro las citas y las fichas de sus pacientes, y les envía sus indicaciones después de la consulta.</p>
      <p className="caja-beige" style={{ textAlign: 'left' }}>
        Es una demostración: no hay inicio de sesión y todo se guarda en este celular. En el producto real será una app aparte, con cuenta para cada especialista.
      </p>
      <div className="abajo">
        <button type="button" className="boton boton-principal" onClick={() => e.ir('registro', { modo: 'inicio' })}>
          Empezar<Icono nombre="flecha" />
        </button>
      </div>
    </div>
  );
}

// ---------- Registro de la especialista: nombre, edad, carnet y dónde trabaja ----------

function campoValido(campo, d) {
  if (campo === 'nombre') return nombreValido(d.nombre);
  if (campo === 'edad') return edadValida(d.edad) && d.edad >= EDAD_MINIMA_ESPECIALISTA;
  if (campo === 'carnet') return carnetValido(d.carnet, d.extension);
  return Boolean(centro(d.consultorioId));
}

function RegistroEspecialista({ e, modo, campo }) {
  const [borrador, setBorrador] = useState(() => ({
    nombre: '', edad: 35, carnet: '', extension: 'SC', consultorioId: e.citaPedida?.consultorioId ?? null, ...e.especialista,
  }));
  const pasos = modo === 'editar' ? [campo] : [...CAMPOS, 'revisa'];
  const [paso, setPaso] = useState(0);
  const actual = pasos[paso];
  const cambiar = (cambios) => setBorrador((b) => ({ ...b, ...cambios }));

  const guardarDatos = () => {
    e.guardarEspecialista({ ...borrador, nombre: limpiarNombre(borrador.nombre) });
    e.avisar(modo === 'editar' ? 'Listo, guardamos el cambio.' : 'Listo. Esta es la agenda de tu centro.');
    if (modo === 'editar') e.atras();
    else e.reiniciar('agenda');
  };
  const siguiente = () => (modo === 'editar' || actual === 'revisa' ? guardarDatos() : setPaso(paso + 1));
  const atras = paso > 0 ? () => setPaso(paso - 1) : e.atras;

  if (actual === 'revisa') {
    return (
      <div className="pantalla">
        <Barra onAtras={atras} titulo="Revisa tus datos" />
        <FilaDato etiqueta="Nombre" valor={limpiarNombre(borrador.nombre)} onCambiar={() => setPaso(0)} />
        <FilaDato etiqueta="Edad" valor={`${borrador.edad} años`} onCambiar={() => setPaso(1)} />
        <FilaDato etiqueta="Carnet de identidad" valor={textoCarnet(borrador)} onCambiar={() => setPaso(2)} />
        <FilaDato etiqueta="Dónde trabajas" valor={centro(borrador.consultorioId)?.nombre} onCambiar={() => setPaso(3)} />
        <div className="abajo">
          <button type="button" className="boton boton-principal" onClick={guardarDatos}><Icono nombre="check" />Guardar y ver mi agenda</button>
        </div>
      </div>
    );
  }

  const listo = campoValido(actual, borrador);
  const progreso = modo === 'editar' ? null : { actual: paso + 1, total: CAMPOS.length };
  const pista = {
    nombre: 'Escribe tu nombre para seguir', edad: `Desde ${EDAD_MINIMA_ESPECIALISTA} años`,
    carnet: 'Escribe tu carnet para seguir', centro: 'Elige dónde trabajas',
  }[actual];
  return (
    <div className="pantalla">
      <Barra onAtras={atras} progreso={progreso} titulo={progreso ? undefined : 'Mis datos'} />
      {modo === 'inicio' && paso === 0 && (
        <p className="caja-beige">Tus datos aparecen en las indicaciones que envías, para que la paciente sepa quién la atendió.</p>
      )}
      {actual === 'nombre' && <PasoNombre borrador={borrador} cambiar={cambiar} avisar={e.avisar} />}
      {actual === 'edad' && <PasoEdad borrador={borrador} cambiar={cambiar} minimo={EDAD_MINIMA_ESPECIALISTA} />}
      {actual === 'carnet' && <PasoCarnet borrador={borrador} cambiar={cambiar} />}
      {actual === 'centro' && (
        <>
          <h1 className="titulo" id="titulo-centro">¿Dónde trabajas?</h1>
          {DEPARTAMENTOS.filter((d) => d.disponible).map((d) => (
            <div key={d.id} role="group" aria-label={`Centros de ${d.nombre}`} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 className="titulo-chico">{d.nombre}</h2>
              {CONSULTORIOS.filter((c) => c.ciudadId === d.id).map((c) => (
                <button key={c.id} type="button" className="opcion" aria-pressed={borrador.consultorioId === c.id}
                  onClick={() => cambiar({ consultorioId: c.id })} style={{ fontSize: 18, minHeight: 64 }}>
                  <span className="opcion-texto">{c.nombre}</span>
                  {borrador.consultorioId === c.id && <span className="opcion-check"><Icono nombre="check" /></span>}
                </button>
              ))}
            </div>
          ))}
        </>
      )}
      <div className="abajo">
        <button type="button" className="boton boton-principal" disabled={!listo} onClick={siguiente}>
          {listo ? <>{modo === 'editar' ? 'Guardar' : 'Siguiente'}<Icono nombre="flecha" /></> : pista}
        </button>
      </div>
    </div>
  );
}

function MisDatosEspecialista({ e }) {
  const [verCarnet, setVerCarnet] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const d = e.especialista;
  if (!d) return <Bienvenida e={e} />;

  if (confirmar) {
    return (
      <div className="pantalla">
        <Barra onAtras={() => setConfirmar(false)} titulo="Borrar mis datos" />
        <p className="caja-beige">Se borrarán tu nombre, tu edad, tu carnet y tu centro de este celular.</p>
        <div className="abajo">
          <button type="button" className="boton boton-principal"
            onClick={() => { e.borrarEspecialista(); e.avisar('Borramos tus datos de este celular.'); e.reiniciar('bienvenida'); }}>
            Sí, borrar mis datos
          </button>
          <button type="button" className="boton boton-secundario" onClick={() => setConfirmar(false)}>No, volver</button>
        </div>
      </div>
    );
  }

  const cambiar = (campo) => () => e.ir('registro', { modo: 'editar', campo });
  return (
    <div className="pantalla">
      <Barra onAtras={e.atras} titulo="Mis datos" />
      <FilaDato etiqueta="Nombre" valor={d.nombre} onCambiar={cambiar('nombre')} />
      <FilaDato etiqueta="Edad" valor={`${d.edad} años`} onCambiar={cambiar('edad')} />
      <FilaDato etiqueta="Carnet de identidad" valor={verCarnet ? textoCarnet(d) : carnetTapado(d)} onCambiar={cambiar('carnet')}
        extra={(
          <button type="button" className="enlace" onClick={() => setVerCarnet((v) => !v)} aria-pressed={verCarnet}>
            {verCarnet ? 'Ocultar' : 'Mostrar'}
          </button>
        )} />
      <FilaDato etiqueta="Dónde trabajas" valor={centro(d.consultorioId)?.nombre} onCambiar={cambiar('centro')} />
      <div className="abajo">
        <button type="button" className="boton boton-borde" onClick={() => setConfirmar(true)}>Borrar mis datos</button>
      </div>
    </div>
  );
}

// ---------- Agenda ----------

function Agenda({ e }) {
  const miCentro = centro(e.especialista.consultorioId);
  // Las pacientes de ejemplo aparecen en cualquier centro; la cita propia solo en el centro donde se pidió.
  const delCentro = e.citas.filter((c) => !c.propia || c.consultorioId === miCentro.id);
  const grupos = agruparAgenda(delCentro, e.hoy);
  const propiaEnOtro = e.citaPedida && e.citaPedida.consultorioId !== miCentro.id;
  const cuantas = (titulo) => grupos.find((g) => g.titulo === titulo)?.citas.length ?? 0;
  const nuevas = delCentro.filter((c) => c.propia && c.fecha >= e.hoy && !e.atendidas[c.id]).length;
  return (
    <div className="pantalla">
      <div>
        <p className="saludo" style={{ fontSize: 28 }}>¡Hola, {primerNombre(e.especialista)}!</p>
        <h1 className="titulo">Tu agenda</h1>
        <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--gris)', marginTop: 4 }}>{miCentro.nombre}</p>
      </div>
      <div className="resumen-dias">
        <div><b>{cuantas('Hoy')}</b><span>Hoy</span></div>
        <div><b>{cuantas('Mañana')}</b><span>Mañana</span></div>
        <div style={nuevas ? { borderColor: '#6C0820' } : undefined}><b style={nuevas ? { color: '#6C0820' } : undefined}>{nuevas}</b><span>{nuevas === 1 ? 'Nueva' : 'Nuevas'}</span></div>
      </div>
      {propiaEnOtro && (
        <div className="caja-beige">
          La cita que pediste como paciente es en el {centro(e.citaPedida.consultorioId)?.nombre}. Para verla aquí, cambia tu centro.
          <button type="button" className="enlace" onClick={() => e.ir('registro', { modo: 'editar', campo: 'centro' })}>Cambiar mi centro</button>
        </div>
      )}
      {grupos.map((g) => (
        <section key={g.titulo} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="titulo-chico">{g.titulo}</h2>
          {g.citas.map((c) => <CitaFila key={c.id} e={e} cita={c} />)}
        </section>
      ))}
      <p className="nota">Pacientes de ejemplo: nombres y carnets inventados.</p>
      <div className="abajo">
        <button type="button" className="boton boton-secundario" onClick={() => e.ir('misDatos')}>
          <Icono nombre="persona" />Mis datos
        </button>
      </div>
    </div>
  );
}

function ViaFicha({ via }) {
  return via === 'app'
    ? <span className="etiqueta"><Icono nombre="qr" className="icono-mini" /> Ficha por la app</span>
    : <span className="etiqueta"><Icono nombre="mensaje" className="icono-mini" /> Ficha por WhatsApp</span>;
}

function CitaFila({ e, cita }) {
  const { paciente } = cita;
  return (
    <button type="button" className={`cita-fila ${cita.propia && !e.atendidas[cita.id] ? 'nueva' : ''}`} onClick={() => e.ir('paciente', { id: cita.id })}>
      <span className="cita-hora">{cita.hora}</span>
      <span className="cita-datos">
        <b style={{ fontSize: 19, lineHeight: 1.2, fontFamily: 'var(--fuente-titulo)' }}>
          {paciente.nombre} {cita.propia && <span className="etiqueta etiqueta-nueva">Nueva</span>}
        </b>
        <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--gris)' }}>{paciente.edad} años{motivoCita(cita.respuestas) ? ` · ${motivoCita(cita.respuestas)}` : ''}</span>
        <span className="etiquetas">{etiquetasCita(cita.respuestas).map((t) => <span key={t} className="etiqueta">{t}</span>)}</span>
        <span className="etiquetas">
          <ViaFicha via={cita.via} />
          {e.atendidas[cita.id] && <span className="etiqueta">✓ Indicaciones enviadas</span>}
        </span>
      </span>
    </button>
  );
}

// ---------- Ficha de la paciente ----------

function Paciente({ e, cita }) {
  const { paciente, respuestas } = cita;
  const marcadas = e.sala[cita.id] ?? [];
  const lista = prepararSala(respuestas);
  return (
    <div className="pantalla">
      <Barra onAtras={e.atras} titulo="Ficha de la paciente" />
      <div className="tarjeta" style={{ gap: 4 }}>
        <b className="titulo-chico" style={{ fontSize: 22 }}>{paciente.nombre}</b>
        <span style={{ fontSize: 17, fontWeight: 700 }}>{paciente.edad} años · CI {textoCarnet(paciente)}</span>
        <span style={{ fontSize: 16, color: 'var(--gris)', fontWeight: 700 }}>{textoDia(cita.fecha)}, {cita.hora}</span>
        <span className="etiquetas" style={{ marginTop: 6 }}><ViaFicha via={cita.via} /></span>
      </div>
      {paciente.edad < 18 && (
        <p className="caja-beige">Es menor de 18 años: confirma que venga con una persona adulta de confianza.</p>
      )}
      <div className="tarjeta" style={{ textAlign: 'left' }}>
        <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--gris)' }}>Cómo atenderla</span>
        {lineasFicha(respuestas).map((l) => <b key={l} style={{ fontSize: 18 }}>{l}</b>)}
        {motivoCita(respuestas) && <span style={{ fontSize: 16 }}>Motivo: {motivoCita(respuestas)}</span>}
      </div>
      <h2 className="titulo-chico" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        Prepara la sala<span className="etiqueta" aria-live="polite">{marcadas.filter((m) => lista.some((x) => x.clave === m)).length} de {lista.length} listo</span>
      </h2>
      {lista.map(({ clave, texto }) => {
        const marcada = marcadas.includes(clave);
        return (
          <button type="button" key={clave} className="casilla" aria-pressed={marcada} onClick={() => e.alternarSala(cita.id, clave)}>
            <span className="casilla-cuadro">{marcada && <Icono nombre="check" />}</span>{texto}
          </button>
        );
      })}
      <div className="abajo">
        {e.atendidas[cita.id] && <p className="nota">Ya le enviaste indicaciones. Puedes enviarlas otra vez si algo cambió.</p>}
        <button type="button" className="boton boton-principal" onClick={() => e.ir('indicar', { id: cita.id })}>
          <Icono nombre="lapiz" />Enviar indicaciones
        </button>
      </div>
    </div>
  );
}

// ---------- Indicaciones después de la cita ----------

const MEDICAMENTO_VACIO = { nombre: '', cantidad: '', momento: null, dias: '' };

function Indicar({ e, cita }) {
  const [queDijo, setQueDijo] = useState('');
  const [medicamentos, setMedicamentos] = useState([]);
  const [meses, setMeses] = useState(null);
  const [escuchando, setEscuchando] = useState(false);

  const datos = {
    queDijo,
    medicamentos: medicamentos.map((m) => ({ ...m, dias: Number.parseInt(m.dias, 10) || null })),
    meses,
  };
  const listo = indicacionesValidas(datos);
  const cambiarMed = (i, cambios) => setMedicamentos((lista) => lista.map((m, j) => (j === i ? { ...m, ...cambios } : m)));

  const usarVoz = async () => {
    setEscuchando(true);
    try {
      const texto = await dictar();
      setQueDijo((t) => limpiarNombre(`${t} ${texto.charAt(0).toUpperCase()}${texto.slice(1)}.`));
    } catch {
      e.avisar('No te escuchamos bien. Intenta otra vez o escríbelo.');
    } finally {
      setEscuchando(false);
    }
  };

  const enviar = () => {
    e.enviarIndicaciones(cita, datos);
    e.ir('enviado', { id: cita.id });
  };

  return (
    <div className="pantalla">
      <Barra onAtras={e.atras} titulo={`Indicaciones para ${primerNombre(cita.paciente)}`} />
      <label htmlFor="que-dijo" className="titulo-chico" style={{ fontSize: 19 }}>¿Qué le dices?</label>
      <p className="nota" style={{ textAlign: 'left', marginTop: -10 }}>En palabras sencillas: ella lo verá en grande y lo podrá escuchar.</p>
      <textarea id="que-dijo" className="campo" maxLength={600} value={queDijo} onChange={(ev) => setQueDijo(ev.target.value)}
        placeholder="Ej.: Tu chequeo salió bien. El resultado del Papanicolaou llega en 2 semanas." />
      {hayDictado && (
        <button type="button" className="boton boton-secundario" onClick={usarVoz} disabled={escuchando} aria-busy={escuchando}>
          <Icono nombre="microfono" />{escuchando ? 'Te escuchamos…' : 'Dictar'}
        </button>
      )}

      <h2 className="titulo-chico">Medicamentos</h2>
      {medicamentos.map((m, i) => (
        <fieldset key={i} className="tarjeta" style={{ gap: 10, margin: 0, minWidth: 0, borderColor: medicamentoValido(m) ? 'var(--vino)' : undefined }}>
          <legend className="sr-only">Medicamento {i + 1}</legend>
          <input className="campo campo-chico" aria-label={`Medicamento ${i + 1}: nombre`} placeholder="Nombre (ej.: Ácido fólico)" maxLength={60}
            value={m.nombre} onChange={(ev) => cambiarMed(i, { nombre: ev.target.value })} />
          <input className="campo campo-chico" aria-label={`Medicamento ${i + 1}: cantidad`} placeholder="Cantidad (ej.: 1 pastilla)" maxLength={40}
            value={m.cantidad} onChange={(ev) => cambiarMed(i, { cantidad: ev.target.value })} />
          <div className="extensiones" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }} role="group" aria-label={`Medicamento ${i + 1}: cuándo`}>
            {MOMENTOS.map((x) => (
              <button key={x.valor} type="button" className="extension" aria-pressed={m.momento === x.valor} onClick={() => cambiarMed(i, { momento: x.valor })}>
                <b style={{ fontSize: 16 }}>{x.texto}</b>
              </button>
            ))}
          </div>
          <input className="campo campo-chico" type="number" inputMode="numeric" min={1} max={365} aria-label={`Medicamento ${i + 1}: por cuántos días (opcional)`}
            placeholder="Por cuántos días (opcional)" value={m.dias} onChange={(ev) => cambiarMed(i, { dias: ev.target.value })} />
          <button type="button" className="enlace" onClick={() => setMedicamentos((lista) => lista.filter((_, j) => j !== i))}>Quitar este medicamento</button>
        </fieldset>
      ))}
      {medicamentos.length < 4 && (
        <button type="button" className="boton boton-punteado" onClick={() => setMedicamentos((lista) => [...lista, { ...MEDICAMENTO_VACIO }])}>
          <Icono nombre="mas" />Agregar medicamento
        </button>
      )}

      <h2 className="titulo-chico" id="titulo-control">Próximo control</h2>
      <div className="extensiones" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }} role="group" aria-labelledby="titulo-control">
        {CONTROLES.map((c) => (
          <button key={c.meses} type="button" className="extension" aria-pressed={meses === c.meses} onClick={() => setMeses(c.meses)}>
            <b>{c.texto}</b>
          </button>
        ))}
      </div>

      <div className="abajo">
        <button type="button" className="boton boton-principal" disabled={!listo} onClick={enviar}>
          {listo ? <><Icono nombre="mensaje" />Enviar a {primerNombre(cita.paciente)}</> : 'Completa lo que falta'}
        </button>
      </div>
    </div>
  );
}

function Enviado({ e, cita }) {
  return (
    <div className="pantalla centrada">
      <div className="circulo-ok" style={{ marginTop: 16 }}><Icono nombre="check" /></div>
      <h1 className="titulo">Indicaciones enviadas</h1>
      {cita.propia ? (
        <p className="texto">{primerNombre(cita.paciente)} ya las ve en "Mi cita", en grande y con voz. Abre la app de pacientes para verlo.</p>
      ) : (
        <p className="texto">{cita.paciente.nombre} es una paciente de ejemplo. En la demo, solo la cita que pediste desde este celular llega a "Mi cita".</p>
      )}
      <div className="abajo">
        {cita.propia && (
          <a className="boton boton-principal" href="/" style={{ textDecoration: 'none' }}>
            <Icono nombre="casa" />Ver en la app de pacientes
          </a>
        )}
        <button type="button" className={`boton ${cita.propia ? 'boton-secundario' : 'boton-principal'}`} onClick={() => e.reiniciar('agenda')}>
          <Icono nombre="calendario" />Volver a la agenda
        </button>
      </div>
    </div>
  );
}
