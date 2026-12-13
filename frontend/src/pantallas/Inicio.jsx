import Icono from '../componentes/Icono.jsx';
import { primerNombre } from '../logica/perfil.js';
import { textoDia } from '../logica/agenda.js';
import { buscarDepartamento } from '../datos/ciudades.js';

export function Inicio({ a }) {
  return (
    <div className="pantalla">
      <img src="/logo.png" alt="Juntas nos cuidamos" style={{ width: 250, maxWidth: '75%', alignSelf: 'center', mixBlendMode: 'multiply' }} />
      {a.perfil && <p className="texto" style={{ textAlign: 'center', fontSize: 20, fontWeight: 800, color: 'var(--vino-oscuro)', marginBottom: -8 }}>¡Hola, {primerNombre(a.perfil)}!</p>}
      <button type="button" className="ciudad-actual" onClick={() => a.ir('ciudad', { modo: 'cambiar' })} aria-label={`Tu departamento: ${buscarDepartamento(a.ciudad)?.nombre}. Cambiar`}>
        <Icono nombre="pin" />{buscarDepartamento(a.ciudad)?.nombre}<span>Cambiar</span>
      </button>
      <h1 className="titulo" style={{ textAlign: 'center', fontSize: 30 }}>¿Qué necesitas hoy?</h1>
      <button type="button" className="boton-grande" style={{ background: 'var(--vino)', color: '#fff' }} onClick={a.empezarBusqueda}>
        <Icono nombre="buscar" />Busco ginecóloga/o
      </button>
      <button type="button" className="boton-grande" style={{ background: 'var(--rosa)', color: 'var(--vino-oscuro)' }} onClick={a.empezarCita}>
        <Icono nombre="calendario" />Ya tengo una cita
      </button>
      {a.citaPedida && a.citaPedida.fecha >= a.hoy && (
        <div className="caja-rosa">
          <Icono nombre="calendario" />
          <span><b style={{ color: 'var(--vino-oscuro)' }}>Tu cita:</b> {textoDia(a.citaPedida.fecha)}, {a.citaPedida.hora}<br />
            {a.consultorios.find((c) => c.id === a.citaPedida.consultorioId)?.nombre}</span>
        </div>
      )}
      <button type="button" className="aviso" onClick={() => a.ir('miCita')}>
        <span className="aviso-icono"><Icono nombre="campana" /></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <b style={{ fontSize: 17 }}>Tu doctora te envió indicaciones</b>
          <span style={{ fontSize: 15, color: 'var(--gris)' }}>Toca para verlas en grande</span>
        </span>
      </button>
      <button type="button" className="boton boton-secundario" onClick={() => a.ir('misDatos')}>
        <Icono nombre="persona" />Mis datos
      </button>
      <p className="demo">Versión de demostración</p>
      <a className="demo" style={{ textDecoration: 'underline' }} href="/?vista=especialista">Demo: ver el lado de la especialista</a>
    </div>
  );
}

export function Retomar({ a, paso, total }) {
  return (
    <div className="pantalla">
      <img src="/logo.png" alt="Juntas nos cuidamos" style={{ width: 230, maxWidth: '70%', alignSelf: 'center', mixBlendMode: 'multiply' }} />
      <h1 className="titulo" style={{ textAlign: 'center' }}>¡Hola de nuevo!</h1>
      <div className="tarjeta">
        <b style={{ fontSize: 19, lineHeight: 1.3 }}>Dejaste tu búsqueda en la pregunta {paso + 1} de {total}.</b>
        <div className="progreso-barra" aria-hidden="true"><div style={{ width: `${((paso + 1) / total) * 100}%` }} /></div>
      </div>
      <button type="button" className="boton-grande" style={{ background: 'var(--vino)', color: '#fff' }} onClick={a.seguirBusqueda}>
        <Icono nombre="flecha" />Sí, seguir donde quedé
      </button>
      <button type="button" className="boton-grande" style={{ background: 'var(--beige-2)', color: 'var(--vino-oscuro)', minHeight: 88 }} onClick={a.empezarDeNuevo}>
        <Icono nombre="reiniciar" />Empezar de nuevo
      </button>
      <p className="nota">Tus respuestas se guardan solo en este celular.</p>
    </div>
  );
}
