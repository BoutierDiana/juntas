import Icono from './Icono.jsx';
import { leer } from '../logica/voz.js';

// Barra de arriba: "Atrás" siempre a la izquierda y "Escuchar" a la derecha.
export default function Barra({ onAtras, titulo, progreso, textoParaLeer }) {
  return (
    <div className="barra">
      {onAtras && (
        <button type="button" className="boton-icono" onClick={onAtras} aria-label="Atrás">
          <Icono nombre="atras" />
        </button>
      )}
      {progreso ? (
        <div className="progreso" aria-live="polite">
          Pregunta {progreso.actual} de {progreso.total}
          <div className="progreso-barra" aria-hidden="true">
            <div style={{ width: `${(progreso.actual / progreso.total) * 100}%` }} />
          </div>
        </div>
      ) : (
        <h1 className="titulo-chico" style={{ flex: 1 }}>{titulo}</h1>
      )}
      {textoParaLeer && (
        <button type="button" className="boton-icono" onClick={() => leer(textoParaLeer)} aria-label="Escuchar en voz alta">
          <Icono nombre="altavoz" />
        </button>
      )}
    </div>
  );
}
