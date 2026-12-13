import { useState } from 'react';
import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import { DEPARTAMENTOS, buscarDepartamento } from '../datos/ciudades.js';
import { pedirUbicacion, ciudadDesde } from '../logica/ubicacion.js';

const DISPONIBLES = DEPARTAMENTOS.filter((d) => d.disponible).map((d) => d.nombre);
const LISTA_DISPONIBLES = `${DISPONIBLES.slice(0, -1).join(', ')} y ${DISPONIBLES.at(-1)}`;

// Elegir el departamento. Se pregunta al abrir la app por primera vez y se puede cambiar desde el inicio.
// modo "inicio": primera vez (sin botón Atrás). modo "cambiar": desde el inicio o "Mis datos".
export function ElegirCiudad({ a, modo }) {
  const [elegida, setElegida] = useState(a.ciudad);
  const [buscando, setBuscando] = useState(false);

  const tocar = (d) => {
    if (d.disponible) { setElegida(d.id); a.avisar(''); }
    else a.avisar(`Todavía no tenemos centros en ${d.nombre}. Estamos trabajando para llegar pronto.`);
  };

  const usarUbicacion = async () => {
    setBuscando(true);
    try {
      const d = ciudadDesde(await pedirUbicacion());
      if (!d) a.avisar('No encontramos una ciudad cerca de ti. Elige tu departamento con los botones.');
      else if (!d.disponible) a.avisar(`Estás en ${d.nombre}. Todavía no tenemos centros allí: por ahora elige otro departamento.`);
      else { setElegida(d.id); a.avisar(`Listo: marcamos ${d.nombre}.`); }
    } catch {
      a.avisar('No pudimos usar tu ubicación. Elige tu departamento con los botones.');
    } finally {
      setBuscando(false);
    }
  };

  const guardar = () => {
    a.elegirCiudad(elegida, modo);
    if (modo !== 'inicio') a.avisar(`Listo: ahora ves los centros de ${buscarDepartamento(elegida).nombre}.`);
  };

  return (
    <div className="pantalla">
      <Barra onAtras={modo === 'inicio' ? null : a.atras} titulo={modo === 'inicio' ? undefined : 'Tu departamento'}
        textoParaLeer={`¿En qué departamento vives? Por ahora tenemos centros en ${LISTA_DISPONIBLES}.`} />
      {modo === 'inicio' && (
        <>
          <img src="/logo.png" alt="Juntas nos cuidamos" style={{ width: 180, maxWidth: '55%', alignSelf: 'center', mixBlendMode: 'multiply' }} />
          <p className="caja-beige">¡Bienvenida! Primero, cuéntanos dónde vives para mostrarte los centros de tu ciudad.</p>
        </>
      )}
      <h1 className="titulo" id="titulo-ciudad">¿En qué departamento vives?</h1>
      <div className="extensiones departamentos" role="group" aria-labelledby="titulo-ciudad">
        {DEPARTAMENTOS.map((d) => (
          <button key={d.id} type="button" className={`extension ${d.disponible ? '' : 'pronto'}`}
            aria-pressed={elegida === d.id} aria-disabled={!d.disponible} onClick={() => tocar(d)}
            aria-label={d.disponible ? d.nombre : `${d.nombre}, próximamente`}>
            <b>{d.nombre}</b>{!d.disponible && <small>Próximamente</small>}
          </button>
        ))}
      </div>
      <button type="button" className="boton boton-borde" onClick={usarUbicacion} disabled={buscando} aria-busy={buscando}>
        <Icono nombre="ubicacion" />{buscando ? 'Buscando tu ubicación…' : 'Usar mi ubicación'}
      </button>
      <p className="nota">Por ahora tenemos centros en {LISTA_DISPONIBLES}. Puedes cambiarlo cuando quieras.</p>
      <div className="abajo">
        <button type="button" className="boton boton-principal" disabled={!elegida} onClick={guardar}>
          {elegida ? <>{modo === 'inicio' ? 'Siguiente' : 'Guardar'}<Icono nombre="flecha" /></> : 'Elige tu departamento'}
        </button>
      </div>
    </div>
  );
}
