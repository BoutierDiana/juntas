import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import { CONSULTORIOS } from '../datos/consultorios-demo.js';
import Ilustracion from '../componentes/Ilustracion.jsx';
import { leer } from '../logica/voz.js';
import { sumarDias, diaBoton } from '../logica/agenda.js';

// La cita viene de a.cita: las indicaciones que envió la especialista o, si todavía no hay, la de ejemplo.
function centroDe(cita) {
  return CONSULTORIOS.find((c) => c.id === cita.consultorioId);
}

function textoCompleto(cita) {
  const meds = cita.medicamentos.map((m) => `${m.nombre}: ${m.cantidad}, ${m.cuando}.`).join(' ');
  return `${cita.queDijo.map((q) => q.texto).join(' ')} Tus medicamentos: ${meds} Próximo control: ${cita.proximoControl.texto}.`;
}

export function MiCita({ a }) {
  const { cita } = a;
  const consultorio = centroDe(cita);
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Mi cita" />
      <div className="hero-azul">
        <span className="pildora-nueva">Nuevo</span>
        <b>Tu doctora te escribió</b>
        <span style={{ fontSize: 15, lineHeight: 1.4 }}>Cita del {cita.fecha}<br />{consultorio.nombre}</span>
        <Ilustracion nombre="doctora" ancho={118} alto={138} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Ilustracion nombre="escuchar" ancho={70} alto={60} />
        <button type="button" className="boton boton-principal" style={{ flex: 1 }} onClick={() => leer(textoCompleto(cita))}>
          <Icono nombre="altavoz" />Escuchar todo
        </button>
      </div>
      <button type="button" className="menu" onClick={() => a.ir('queDijo')}>
        <span className="opcion-icono" style={{ background: 'var(--rosa-claro)' }}><Icono nombre="mensajeTexto" /></span>
        <span className="menu-texto">Qué me dijo la doctora<small>{cita.queDijo[0]?.texto}</small></span><Icono nombre="chevron" />
      </button>
      <button type="button" className="menu" onClick={() => a.ir('medicamentos')}>
        <span className="opcion-icono" style={{ background: 'var(--azul-claro)' }}><Icono nombre="pastilla" /></span>
        <span className="menu-texto">Mis medicamentos<small>{cita.medicamentos.length} indicados</small></span>
        {cita.medicamentos.some((m) => m.diario) && <span className="pildora-nueva">Hoy</span>}<Icono nombre="chevron" />
      </button>
      <button type="button" className="menu" onClick={() => a.ir('proximos')}>
        <span className="opcion-icono" style={{ background: 'var(--arena-claro)' }}><Icono nombre="calendario" /></span>
        <span className="menu-texto">Próximo control<small>{cita.proximoControl.texto}</small></span><Icono nombre="chevron" />
      </button>
      <div className="abajo">
        {a.citaDeEjemplo && <p className="demo">Datos de ejemplo</p>}
      </div>
    </div>
  );
}

export function QueDijo({ a }) {
  const { cita } = a;
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Qué me dijo la doctora" />
      <div className="tarjeta" style={{ gap: 16, padding: 20 }}>
        {cita.queDijo.map((q) => (
          <p key={q.texto} style={{ fontSize: 22, lineHeight: 1.35, fontFamily: q.destacado ? 'var(--fuente-titulo)' : undefined, fontWeight: q.destacado ? 800 : 500, color: q.destacado ? 'var(--vino)' : 'inherit' }}>{q.texto}</p>
        ))}
      </div>
      <div className="caja-azul"><Ilustracion nombre="doctora" ancho={48} alto={56} /><span><b>Atendida por:</b> {cita.atendidaPor}</span></div>
      <button type="button" className="boton boton-secundario" onClick={() => leer(cita.queDijo.map((q) => q.texto).join(' '))}>
        <Icono nombre="altavoz" />Escuchar
      </button>
      <div className="abajo">
        <button type="button" className="boton boton-principal" onClick={() => a.ir('medicamentos')}>
          Ver mis medicamentos<Icono nombre="flecha" />
        </button>
      </div>
    </div>
  );
}

export function Medicamentos({ a }) {
  const { cita } = a;
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Mis medicamentos"
        textoParaLeer={cita.medicamentos.map((m) => `${m.nombre}: ${m.cantidad}, ${m.cuando}.`).join(' ')} />
      {cita.medicamentos.map((m) => {
        const tomas = a.tomas[m.id] ?? [];
        const tomadaHoy = tomas.includes(a.hoy);
        // Los últimos 7 días: un círculo lleno por cada día que la marcó.
        const semana = Array.from({ length: 7 }, (_, i) => sumarDias(a.hoy, i - 6));
        return (
          <div key={m.id} className={`tarjeta ${m.diario ? 'tarjeta-destacada' : ''}`} style={{ padding: '16px 18px' }}>
            <b className="titulo-chico" style={{ fontSize: 23, lineHeight: 1.15 }}>{m.nombre}</b>
            {m.diario && (
              <div className="semana" role="img" aria-label={`Esta semana la tomaste ${semana.filter((d) => tomas.includes(d)).length} de 7 días`}>
                {semana.map((d) => (
                  <div key={d}>
                    <i className={`${tomas.includes(d) ? 'tomada' : ''} ${d === a.hoy ? 'hoy' : ''}`}>{tomas.includes(d) && <Icono nombre="check" />}</i>
                    {diaBoton(d).dia}
                  </div>
                ))}
              </div>
            )}
            <div className="item"><Icono nombre="pastilla" className="arena" />{m.cantidad}</div>
            <div className="item"><Icono nombre={{ manana: 'sol', noche: 'luna', dolor: 'alerta' }[m.momento] ?? 'reloj'} className="arena" />{m.cuando}</div>
            {m.dias && <div className="item"><Icono nombre="calendario" className="arena" />Por {m.dias} días · quedan {Math.max(m.dias - tomas.length, 0)}</div>}
            {m.maximo && <div className="item"><Icono nombre="reloj" className="arena" />{m.maximo}</div>}
            {m.diario && (
              <button type="button" className="boton boton-principal" aria-pressed={tomadaHoy} onClick={() => a.alternarToma(m.id)}
                style={tomadaHoy ? { background: 'var(--rosa-icono)', color: 'var(--vino)' } : undefined}>
                <Icono nombre={tomadaHoy ? 'reiniciar' : 'check'} />{tomadaHoy ? 'Tomada hoy · deshacer' : 'Ya la tomé hoy'}
              </button>
            )}
            {m.diario && tomadaHoy && (
              <div className="exito" role="status">
                <Ilustracion nombre="mano-corazon" ancho={52} alto={50} />
                <span><b>¡Bien hecho!</b>Puedes deshacerlo si fue un toque sin querer.</span>
              </div>
            )}
          </div>
        );
      })}
      {cita.medicamentos.length === 0 && <p className="texto">No te indicó medicamentos.</p>}
      {a.citaDeEjemplo && <p className="demo">Datos de ejemplo</p>}
    </div>
  );
}

// Crea un archivo de calendario (.ics) que cualquier celular puede abrir.
function agregarAlCalendario(cita) {
  const consultorio = centroDe(cita);
  const fecha = cita.proximoControl.fecha.replaceAll('-', '');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Juntas nos cuidamos//ES',
    'BEGIN:VEVENT', `UID:control-${fecha}@juntas`, `DTSTART;VALUE=DATE:${fecha}`,
    'SUMMARY:Control ginecológico', `DESCRIPTION:Control en ${consultorio.nombre}. Lleva tu ficha con QR.`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  enlace.download = 'control-ginecologico.ics';
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

export function ProximosPasos({ a }) {
  const { cita } = a;
  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Próximos pasos" />
      <div className="tarjeta">
        <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--gris)' }}>Próximo control</span>
        <b className="titulo" style={{ fontSize: 26 }}>{cita.proximoControl.texto}</b>
        <button type="button" className="boton boton-borde-azul" onClick={() => agregarAlCalendario(cita)}>
          <Icono nombre="calendario" />Agregar a mi calendario
        </button>
      </div>
      {cita.pendientes.map((p) => (
        <div className="tarjeta" key={p.titulo}>
          <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--gris)' }}>Esperando resultado</span>
          <b style={{ fontSize: 21 }}>{p.titulo}</b>
          <span style={{ fontSize: 17, lineHeight: 1.4 }}>{p.detalle}</span>
        </div>
      ))}
      <div className="abajo">
        <button type="button" className="boton boton-principal"
          onClick={() => a.avisar('Este es un consultorio de demostración: todavía no tiene WhatsApp real.')}>
          <Icono nombre="mensaje" />Tengo una duda
        </button>
        <p className="nota">Esto resume lo que indicó tu doctora. Si algo no está claro, pregúntale a ella.</p>
      </div>
    </div>
  );
}
