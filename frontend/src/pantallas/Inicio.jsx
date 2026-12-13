import Icono from '../componentes/Icono.jsx';
import Ilustracion from '../componentes/Ilustracion.jsx';
import { primerNombre, iniciales } from '../logica/perfil.js';
import { leer } from '../logica/voz.js';
import { textoDia } from '../logica/agenda.js';
import { buscarDepartamento } from '../datos/ciudades.js';

// Primera vez que abre la app: presentación corta antes de elegir el departamento.
export function Bienvenida({ a }) {
  const texto = 'Tu chequeo, a tu manera. Encuentra un consultorio ginecológico que pueda atenderte bien y llega preparada a tu cita. Sin cuentas ni contraseñas: tus datos se quedan en tu celular.';
  return (
    <div className="pantalla" style={{ position: 'relative' }}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: 170, height: 250, borderRadius: '48% 52% 44% 56% / 55% 45% 55% 45%', background: 'var(--rosa-icono)' }} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', position: 'relative' }}>
        <button type="button" className="boton-icono" onClick={() => leer(texto)} aria-label="Escuchar en voz alta"><Icono nombre="altavoz" /></button>
      </div>
      <img src="/ilustraciones/logo.webp" alt="Juntas nos cuidamos" width={250} height={95} style={{ alignSelf: 'center', objectFit: 'contain', position: 'relative' }} />
      <Ilustracion nombre="mujeres" ancho={300} alto={182} style={{ alignSelf: 'center', position: 'relative', marginTop: 18, maxWidth: '100%' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'center', position: 'relative', marginTop: 10 }}>
        <h1 className="titulo">Tu chequeo, a tu manera</h1>
        <p className="texto">Encuentra un consultorio ginecológico que pueda atenderte bien y llega preparada a tu cita.</p>
      </div>
      <div className="abajo" style={{ position: 'relative' }}>
        <button type="button" className="boton boton-principal" onClick={() => a.ir('ciudad', { modo: 'inicio' })}>
          Empezar<Icono nombre="flecha" />
        </button>
        <p className="nota">Sin cuentas ni contraseñas. Tus datos se quedan en tu celular.</p>
      </div>
    </div>
  );
}

export function Inicio({ a }) {
  const departamento = buscarDepartamento(a.ciudad)?.nombre;
  return (
    <div className="pantalla">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <button type="button" className="ciudad-actual" onClick={() => a.ir('ciudad', { modo: 'cambiar' })} aria-label={`Tu departamento: ${departamento}. Cambiar`}>
          <Icono nombre="pin" />{departamento}<span>Cambiar</span>
        </button>
        <button type="button" className="boton-icono" onClick={() => leer('¿Qué necesitas hoy? Puedes buscar ginecóloga, ver tu ficha si ya tienes una cita, o ver lo que te indicó tu doctora.')}
          aria-label="Escuchar en voz alta"><Icono nombre="altavoz" /></button>
      </div>
      <div>
        <p className="saludo">¡Hola{a.perfil ? `, ${primerNombre(a.perfil)}` : ''}!</p>
        <h1 className="titulo">¿Qué necesitas hoy?</h1>
      </div>
      {a.citaPedida && a.citaPedida.fecha >= a.hoy && (
        <div className="caja-rosa">
          <Icono nombre="calendario" />
          <span><b>Tu cita:</b> {textoDia(a.citaPedida.fecha)}, {a.citaPedida.hora}<br />
            {a.consultorios.find((c) => c.id === a.citaPedida.consultorioId)?.nombre}</span>
        </div>
      )}
      <button type="button" className="aviso" onClick={() => a.ir('miCita')}>
        <span className="aviso-icono"><Icono nombre="campana" /></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
          <b style={{ fontSize: 17 }}>Tu doctora te envió indicaciones</b>
          <span style={{ fontSize: 15, color: 'var(--gris)' }}>Toca para verlas en grande</span>
        </span>
        <Icono nombre="chevron" />
      </button>
      <button type="button" className="hero" onClick={a.empezarBusqueda}>
        <span className="chip-icono"><Icono nombre="buscar" /></span>
        <b>Busco ginecóloga/o</b>
        <small>Te mostramos consultorios que pueden atenderte bien.</small>
        <span className="pildora">Empezar<Icono nombre="flecha" /></span>
        <Ilustracion nombre="silla" ancho={140} alto={174} />
      </button>
      <div className="mosaicos">
        <button type="button" className="mosaico" onClick={a.empezarCita}>
          <span className="chip-icono"><Icono nombre="calendario" /></span>Ya tengo una cita
        </button>
        <button type="button" className="mosaico azul" onClick={() => a.ir('miCita')}>
          <span className="chip-icono"><Icono nombre="mensajeTexto" /></span>Mi cita e indicaciones
        </button>
      </div>
      <button type="button" className="fila-perfil" onClick={() => a.ir('misDatos')}>
        <span className="avatar" aria-hidden="true">{a.perfil ? iniciales(a.perfil) : <Icono nombre="persona" />}</span>
        <span>Mis datos</span>
        <Icono nombre="chevron" />
      </button>
      <p className="demo">Versión de demostración</p>
      <a className="demo" style={{ textDecoration: 'underline' }} href="/?vista=especialista">Demo: ver el lado de la especialista</a>
    </div>
  );
}

export function Retomar({ a, paso, total }) {
  return (
    <div className="pantalla">
      <img src="/ilustraciones/logo.webp" alt="Juntas nos cuidamos" width={220} height={83} style={{ alignSelf: 'center', objectFit: 'contain' }} />
      <h1 className="saludo" style={{ textAlign: 'center' }}>¡Hola de nuevo!</h1>
      <div className="tarjeta">
        <b style={{ fontSize: 19, lineHeight: 1.3 }}>Dejaste tu búsqueda en la pregunta {paso + 1} de {total}.</b>
        <div className="progreso-barra" aria-hidden="true"><div style={{ width: `${((paso + 1) / total) * 100}%` }} /></div>
      </div>
      <button type="button" className="boton-grande" style={{ background: 'var(--vino)', color: '#fff' }} onClick={a.seguirBusqueda}>
        <Icono nombre="flecha" />Sí, seguir donde quedé
      </button>
      <button type="button" className="boton-grande" style={{ background: 'var(--rosa-icono)', color: 'var(--vino)', minHeight: 88 }} onClick={a.empezarDeNuevo}>
        <Icono nombre="reiniciar" />Empezar de nuevo
      </button>
      <p className="nota">Tus respuestas se guardan solo en este celular.</p>
    </div>
  );
}
