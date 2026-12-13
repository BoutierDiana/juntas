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
          {progreso.texto ?? `Pregunta ${progreso.actual} de ${progreso.total}`}
          <div className="progreso-segmentos" aria-hidden="true">
            {Array.from({ length: progreso.total }, (_, i) => <span key={i} className={i < progreso.actual ? 'hecho' : ''} />)}
          </div>
        </div>
      ) : (
        <h1 className="titulo-chico">{titulo}</h1>
      )}
      {textoParaLeer && (
        <button type="button" className="boton-icono" onClick={() => leer(textoParaLeer)} aria-label="Escuchar en voz alta">
          <Icono nombre="altavoz" />
        </button>
      )}
    </div>
  );
}
