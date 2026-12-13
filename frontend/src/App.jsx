import { useCallback, useEffect, useState } from 'react';
import { PREGUNTAS, PREGUNTAS_FICHA } from './datos/preguntas.js';
import { cargar, guardar } from './logica/guardado.js';
import { tieneDatosDeFicha } from './logica/ficha.js';
import { listarConsultorios } from './logica/api.js';
import { CONSULTORIOS } from './datos/consultorios-demo.js';
import { Bienvenida, Inicio, Retomar } from './pantallas/Inicio.jsx';
import { Pregunta, Revisa, Resultados, Detalle, FichaLista } from './pantallas/CaminoA.jsx';
import { TieneFicha, MiFicha, MiConsultorio, Preparate, Listo } from './pantallas/CaminoB.jsx';
import { MiCita, QueDijo, Medicamentos, ProximosPasos } from './pantallas/MiCita.jsx';
import { Registro, MisDatos } from './pantallas/Registro.jsx';
import { PedirCita, CitaPedida } from './pantallas/PedirCita.jsx';
import { CITA_DEMO } from './datos/cita-demo.js';
import EspecialistaApp from './pantallas/Especialista.jsx';
import { ElegirCiudad } from './pantallas/Ciudad.jsx';
import { ciudadDisponible } from './datos/ciudades.js';

// /?vista=especialista abre la vista de la especialista (demo). No es parte de la app de pacientes.
const PARAMETROS = new URLSearchParams(window.location.search);
const VISTA = PARAMETROS.get('vista');
// /?ciudad=cbba abre la app ya en ese departamento (enlace para el jurado).
const CIUDAD_URL = ciudadDisponible(PARAMETROS.get('ciudad')) ? PARAMETROS.get('ciudad') : null;

export default function App() {
  return VISTA === 'especialista' ? <EspecialistaApp /> : <AppPacientes />;
}

const BUSQUEDA = PREGUNTAS.map((_, i) => i);

function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Primera pantalla: la bienvenida y luego el departamento (primera vez), los datos (si nunca los vio) o el inicio.
function primeraPantalla(ciudad) {
  if (!ciudad) return { nombre: 'bienvenida' };
  if (!cargar('perfil', null) && !cargar('registroVisto', false)) return { nombre: 'registro', modo: 'inicio' };
  return { nombre: cargar('enCurso', false) ? 'retomar' : 'inicio' };
}

function AppPacientes() {
  // Perfil de la usuaria (nombre, edad, carnet): solo en este celular.
  const [perfil, setPerfil] = useState(() => cargar('perfil', null));
  // Se pide una sola vez, al primer inicio. Si dijo "Ahora no", no se vuelve a pedir.
  const [registroVisto, setRegistroVisto] = useState(() => cargar('registroVisto', false));
  // Departamento: se elige al abrir la app por primera vez. Quien ya usaba la app sigue en Santa Cruz.
  const [ciudad, setCiudad] = useState(() => {
    const guardada = cargar('ciudad', null);
    return CIUDAD_URL ?? (ciudadDisponible(guardada) ? guardada : null) ?? (cargar('registroVisto', false) ? 'scz' : null);
  });
  // Historial de pantallas: "Atrás" quita la última.
  const [pila, setPila] = useState(() => [primeraPantalla(ciudad)]);
  const [respuestas, setRespuestas] = useState(() => cargar('respuestas', {}));
  const [paso, setPaso] = useState(() => cargar('paso', 0));
  const [enCurso, setEnCurso] = useState(() => cargar('enCurso', false));
  const [consultorioId, setConsultorioId] = useState(() => cargar('consultorio', null));
  const [marcadas, setMarcadas] = useState(() => cargar('preguntasConsulta', []));
  const [tomas, setTomas] = useState(() => cargar('tomas', {}));
  // Cita pedida por la paciente e indicaciones que le envió la especialista (demo: mismo celular).
  const [citaPedida, setCitaPedida] = useState(() => cargar('citaPedida', null));
  const [indicaciones] = useState(() => cargar('indicaciones', null));
  const [mensaje, setMensaje] = useState('');
  // Ubicación exacta: solo en memoria, nunca se guarda ni se envía a la API.
  const [ubicacion, setUbicacion] = useState(null);
  // Consultorios: empiezan con los locales y se reemplazan por los de DynamoDB si la API responde.
  const [consultorios, setConsultorios] = useState(CONSULTORIOS);
  const [enLinea, setEnLinea] = useState(null);
  const guardarEnLinea = useCallback((datos) => setEnLinea(datos), []);

  // Pide a la API solo los centros de su departamento y los pone en lugar de los locales.
  useEffect(() => {
    if (!ciudad) return;
    listarConsultorios(ciudad).then((lista) => {
      const deLaCiudad = (lista ?? []).filter((c) => c.ciudadId === ciudad);
      if (deLaCiudad.length) setConsultorios((todos) => [...todos.filter((c) => c.ciudadId !== ciudad), ...deLaCiudad]);
    }).catch(() => {});
  }, [ciudad]);
  const consultoriosCiudad = consultorios.filter((c) => c.ciudadId === ciudad);

  useEffect(() => guardar('respuestas', respuestas), [respuestas]);
  useEffect(() => guardar('paso', paso), [paso]);
  useEffect(() => guardar('enCurso', enCurso), [enCurso]);
  useEffect(() => guardar('consultorio', consultorioId), [consultorioId]);
  useEffect(() => guardar('preguntasConsulta', marcadas), [marcadas]);
  useEffect(() => guardar('tomas', tomas), [tomas]);
  useEffect(() => guardar('perfil', perfil), [perfil]);
  useEffect(() => guardar('registroVisto', registroVisto), [registroVisto]);
  useEffect(() => guardar('citaPedida', citaPedida), [citaPedida]);
  useEffect(() => { if (ciudad) guardar('ciudad', ciudad); }, [ciudad]);

  const actual = pila[pila.length - 1];
  useEffect(() => { window.scrollTo(0, 0); }, [pila.length, actual.nombre]);

  useEffect(() => {
    if (!mensaje) return undefined;
    const t = setTimeout(() => setMensaje(''), 5000);
    return () => clearTimeout(t);
  }, [mensaje]);

  const ir = (nombre, datos = {}) => setPila((p) => [...p, { nombre, ...datos }]);
  const atras = () => setPila((p) => (p.length > 1 ? p.slice(0, -1) : [{ nombre: 'inicio' }]));
  const reiniciar = (nombre) => setPila([{ nombre }]);

  const hoy = hoyLocal();

  // Todo lo que las pantallas pueden usar.
  const a = {
    respuestas, consultorioId, marcadas, tomas, hoy, consultorios, enLinea, guardarEnLinea, ubicacion, setUbicacion, perfil, ciudad, consultoriosCiudad,
    citaPedida, cita: indicaciones ?? CITA_DEMO, citaDeEjemplo: !indicaciones,
    ir, atras, reiniciar,
    avisar: setMensaje,
    guardarPerfil: (datos) => { setPerfil(datos); setRegistroVisto(true); },
    borrarPerfil: () => setPerfil(null),
    omitirRegistro: () => { setRegistroVisto(true); reiniciar(enCurso ? 'retomar' : 'inicio'); },
    terminarRegistro: () => reiniciar(enCurso ? 'retomar' : 'inicio'),
    setConsultorioId,
    elegirCiudad: (id, modo) => {
      if (id !== ciudad) { setUbicacion(null); setEnLinea(null); }
      setCiudad(id);
      if (modo !== 'inicio') atras();
      else setPila([!perfil && !registroVisto ? { nombre: 'registro', modo: 'inicio' } : { nombre: enCurso ? 'retomar' : 'inicio' }]);
    },
    pedirCita: setCitaPedida,
    responder: (clave, valor) => setRespuestas((r) => ({ ...r, [clave]: valor })),
    empezarBusqueda: () => { setPaso(0); setEnCurso(true); ir('pregunta', { modo: 'busqueda', paso: 0 }); },
    seguirBusqueda: () => {
      // Rehace el historial para que "Atrás" funcione igual que antes de cerrar la app.
      const pantallas = BUSQUEDA.slice(0, paso + 1).map((p) => ({ nombre: 'pregunta', modo: 'busqueda', paso: p }));
      setPila([{ nombre: 'inicio' }, ...pantallas]);
    },
    empezarDeNuevo: () => { setRespuestas({}); setPaso(0); setEnCurso(false); reiniciar('inicio'); },
    empezarCita: () => ir(tieneDatosDeFicha(respuestas) ? 'miFicha' : 'tieneFicha'),
    empezarFicha: () => ir('pregunta', { modo: 'ficha', paso: 0 }),
    elegirConsultorio: (id) => { setConsultorioId(id); ir('fichaLista'); },
    alternarMarcada: (clave) => setMarcadas((m) => (m.includes(clave) ? m.filter((x) => x !== clave) : [...m, clave])),
    alternarToma: (id) => setTomas((t) => {
      const lista = t[id] ?? [];
      return { ...t, [id]: lista.includes(hoy) ? lista.filter((d) => d !== hoy) : [...lista, hoy] };
    }),
  };

  return (
    <main className="app">
      {pantalla(actual, a, { paso, setPaso, setEnCurso })}
      {mensaje && <div className="mensaje" role="status">{mensaje}</div>}
    </main>
  );
}

function pantalla(actual, a, { paso, setPaso, setEnCurso }) {
  switch (actual.nombre) {
    case 'bienvenida': return <Bienvenida a={a} />;
    case 'inicio': return <Inicio a={a} />;
    case 'retomar': return <Retomar a={a} paso={paso} total={PREGUNTAS.length} />;
    case 'registro': return <Registro key={`${actual.modo}${actual.campo ?? ''}`} a={a} modo={actual.modo} campo={actual.campo} />;
    case 'misDatos': return <MisDatos a={a} />;
    case 'ciudad': return <ElegirCiudad a={a} modo={actual.modo} />;

    case 'pregunta': {
      if (actual.modo === 'cambio') {
        return <Pregunta key={`c${actual.indice}`} a={a} indice={actual.indice} actual={actual.indice + 1} total={PREGUNTAS.length}
          textoBoton="Guardar y volver" onSiguiente={a.atras} />;
      }
      const pasos = actual.modo === 'ficha' ? PREGUNTAS_FICHA : BUSQUEDA;
      const ultimo = actual.paso === pasos.length - 1;
      const siguiente = () => {
        if (actual.modo === 'busqueda') {
          if (ultimo) { setEnCurso(false); a.ir('revisa', { modo: 'busqueda' }); }
          else { setPaso(actual.paso + 1); a.ir('pregunta', { modo: 'busqueda', paso: actual.paso + 1 }); }
        } else if (ultimo) {
          a.ir('miFicha');
        } else {
          a.ir('pregunta', { modo: 'ficha', paso: actual.paso + 1 });
        }
      };
      const texto = ultimo ? (actual.modo === 'busqueda' ? 'Revisar mis respuestas' : 'Ver mi ficha') : 'Siguiente';
      return <Pregunta key={`${actual.modo}${actual.paso}`} a={a} indice={pasos[actual.paso]} actual={actual.paso + 1} total={pasos.length}
        textoBoton={texto} onSiguiente={siguiente} />;
    }

    case 'revisa':
      return actual.modo === 'ficha'
        ? <Revisa a={a} indices={[...PREGUNTAS_FICHA, 5]} textoBoton="Listo" onListo={a.atras} />
        : <Revisa a={a} indices={BUSQUEDA} textoBoton="Ver mis opciones" onListo={() => a.ir('resultados')} />;
    case 'resultados': return <Resultados a={a} />;
    case 'detalle': return <Detalle a={a} id={actual.id} />;
    case 'fichaLista': return <FichaLista a={a} />;
    case 'pedirCita': return <PedirCita a={a} />;
    case 'citaPedida': return <CitaPedida a={a} />;

    case 'tieneFicha': return <TieneFicha a={a} />;
    case 'miFicha': return <MiFicha a={a} />;
    case 'miConsultorio': return <MiConsultorio a={a} />;
    case 'preparate': return <Preparate a={a} />;
    case 'listo': return <Listo a={a} />;

    case 'miCita': return <MiCita a={a} />;
    case 'queDijo': return <QueDijo a={a} />;
    case 'medicamentos': return <Medicamentos a={a} />;
    case 'proximos': return <ProximosPasos a={a} />;
    default: return <Inicio a={a} />;
  }
}
