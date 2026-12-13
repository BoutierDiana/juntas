import { useState } from 'react';
import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import Ilustracion from '../componentes/Ilustracion.jsx';
import { HORARIOS, diasHabiles, diaBoton, textoDia, crearCita } from '../logica/agenda.js';
import { perfilCompleto, primerNombre } from '../logica/perfil.js';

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
      <div className="caja-rosa">
        <Ilustracion nombre="calendario" ancho={56} alto={58} />
        <span><b style={{ fontFamily: 'var(--fuente-titulo)' }}>{consultorio?.nombre}</b><br />
          <span style={{ fontSize: 15, color: 'var(--tinta-suave)' }}>Elige el día y la hora que te queden mejor.</span></span>
      </div>
      <b id="titulo-dia" className="titulo-chico" style={{ fontSize: 19 }}>¿Qué día?</b>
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
      <b id="titulo-hora" className="titulo-chico" style={{ fontSize: 19 }}>¿A qué hora?</b>
      <div className="extensiones horas" role="group" aria-labelledby="titulo-hora">
        {HORARIOS.map((h) => (
          <button key={h} type="button" className="extension" aria-pressed={hora === h} onClick={() => setHora(h)}>
            <Icono nombre={h < '12:00' ? 'sol' : 'luna'} />
            <span><b>{h}</b><small>{h < '12:00' ? 'Mañana' : 'Tarde'}</small></span>
          </button>
        ))}
      </div>
      {fecha && hora && <p className="caja-rosa" style={{ fontWeight: 600 }}><Icono nombre="check" />Elegiste {textoDia(fecha)}, {hora}</p>}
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
      <Ilustracion nombre="calendario" ancho={150} alto={155} style={{ marginTop: 8 }} />
      <div>
        <p className="saludo">¡Listo{a.perfil ? `, ${primerNombre(a.perfil)}` : ''}!</p>
        <h1 className="titulo">Pediste tu cita</h1>
      </div>
      <div className="boleto">
        <span className="chip-fecha"><small>{diaBoton(cita.fecha).dia}</small><b>{diaBoton(cita.fecha).numero}</b></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <b className="titulo-chico" style={{ fontSize: 19 }}>{textoDia(cita.fecha)}, {cita.hora}</b>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{consultorio?.nombre}</span>
          {consultorio?.direccion && <span style={{ fontSize: 14, color: 'var(--gris)' }}>{consultorio.direccion}</span>}
        </span>
      </div>
      <div className="caja-azul" style={{ flexDirection: 'column', alignItems: 'stretch', textAlign: 'left', width: '100%' }}>
        <b>Qué pasa ahora</b>
        <ol className="pasos">
          <li><span>1</span>Tu ficha y tus datos ya están en la agenda del centro.</li>
          <li><span>2</span>El día de tu cita, muestra tu QR al llegar.</li>
          <li><span>3</span>Después, la doctora te envía sus indicaciones a "Mi cita".</li>
        </ol>
      </div>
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
