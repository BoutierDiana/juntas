import { useState } from 'react';
import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import { HORARIOS, diasHabiles, diaBoton, textoDia, crearCita } from '../logica/agenda.js';
import { perfilCompleto } from '../logica/perfil.js';

// La paciente elige día y hora en el centro que eligió. Su ficha y sus datos van con la cita.
export function PedirCita({ a }) {
  const consultorio = a.consultorios.find((c) => c.id === a.consultorioId);
  const dias = diasHabiles(a.hoy, 5);
  const [fecha, setFecha] = useState(null);
  const [hora, setHora] = useState(null);

  if (!perfilCompleto(a.perfil)) {
    return (
      <div className="pantalla">
        <Barra onAtras={a.atras} titulo="Pedir cita" />
        <p className="texto">Para pedir tu cita, el centro necesita tu nombre, tu edad y tu carnet.</p>
        <div className="abajo">
          <button type="button" className="boton boton-principal" onClick={() => a.ir('registro', { modo: 'nuevo' })}>
            <Icono nombre="persona" />Agregar mis datos
          </button>
        </div>
      </div>
    );
  }

  const pedir = () => {
    a.pedirCita(crearCita({ perfil: a.perfil, respuestas: a.respuestas, consultorioId: consultorio.id, fecha, hora }));
    a.ir('citaPedida');
  };

  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} titulo="Pedir cita" textoParaLeer={`Elige el día y la hora para tu cita en ${consultorio?.nombre}.`} />
      <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--gris)', marginTop: -8 }}>{consultorio?.nombre}</p>
      <b id="titulo-dia" style={{ fontSize: 20 }}>¿Qué día?</b>
      <div className="dias" role="group" aria-labelledby="titulo-dia">
        {dias.map((d) => {
          const { dia, numero } = diaBoton(d);
          return (
            <button key={d} type="button" className="extension" aria-pressed={fecha === d} aria-label={textoDia(d)} onClick={() => setFecha(d)}>
              <small>{dia}</small><b>{numero}</b>
            </button>
          );
        })}
      </div>
      <b id="titulo-hora" style={{ fontSize: 20 }}>¿A qué hora?</b>
      <div className="extensiones" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }} role="group" aria-labelledby="titulo-hora">
        {HORARIOS.map((h) => (
          <button key={h} type="button" className="extension" aria-pressed={hora === h} onClick={() => setHora(h)}>
            <b>{h}</b><small>{h < '12:00' ? 'Mañana' : 'Tarde'}</small>
          </button>
        ))}
      </div>
      <p className="nota">Tu ficha y tus datos llegan con la cita, así el centro se prepara antes de que llegues.</p>
      <div className="abajo">
        <button type="button" className="boton boton-principal" disabled={!fecha || !hora} onClick={pedir}>
          {fecha && hora ? <><Icono nombre="check" />Pedir cita</> : 'Elige el día y la hora'}
        </button>
      </div>
    </div>
  );
}

export function CitaPedida({ a }) {
  const cita = a.citaPedida;
  const consultorio = a.consultorios.find((c) => c.id === cita?.consultorioId);
  if (!cita) return null;
  return (
    <div className="pantalla centrada">
      <div className="circulo-ok" style={{ marginTop: 16 }}><Icono nombre="check" /></div>
      <h1 className="titulo">¡Cita pedida!</h1>
      <div className="tarjeta" style={{ width: '100%', textAlign: 'left' }}>
        <b style={{ fontSize: 22, color: 'var(--vino)' }}>{textoDia(cita.fecha)}, {cita.hora}</b>
        <span style={{ fontSize: 17, fontWeight: 700 }}>{consultorio?.nombre}</span>
        {consultorio?.direccion && <span style={{ fontSize: 15, color: 'var(--gris)' }}>{consultorio.direccion}</span>}
      </div>
      <p className="texto">Tu ficha y tus datos ya están en la agenda del centro. Después de tu cita, la doctora te enviará sus indicaciones a "Mi cita".</p>
      <div className="abajo">
        <button type="button" className="boton boton-principal" onClick={() => a.reiniciar('inicio')}>
          <Icono nombre="casa" />Volver al inicio
        </button>
        <a className="enlace" style={{ textAlign: 'center' }} href="/?vista=especialista">
          Demo: ver cómo la recibe la especialista
        </a>
      </div>
    </div>
  );
}
