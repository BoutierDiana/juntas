// Íconos de línea (sin emojis). Cada uno es un dibujo SVG de 24 x 24.
const TRAZOS = {
  atras: <path d="M15 18l-6-6 6-6" />,
  flecha: <path d="M5 12h14M13 6l6 6-6 6" />,
  chevron: <path d="M9 6l6 6-6 6" />,
  altavoz: <><path d="M11 5L6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" /></>,
  buscar: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  calendario: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  ubicacion: <path d="M3 11l18-8-8 18-2-8z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  pregunta: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17h.01" /></>,
  alerta: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 17h.01" /></>,
  exclamacion: <path d="M12 6v8M12 18h.01" />,
  silla: <><circle cx="10" cy="4" r="1.8" /><path d="M10 7v6h6l2 6" /><path d="M7.5 10.5a6 6 0 108.5 8" /></>,
  sillaElectrica: <><circle cx="10" cy="4" r="1.8" /><path d="M10 7v6h6l2 6" /><path d="M7.5 10.5a6 6 0 108.5 8" /><path d="M20 3l-2 3h3l-2 3" /></>,
  andador: <path d="M7 21V8l3-4h5l2 4v13M7 13h10" />,
  caminar: <><circle cx="12" cy="4" r="2" /><path d="M12 7v6l-3 8M12 13l3 8M8 10l4-2 4 2" /></>,
  camilla: <><path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5" /><circle cx="7" cy="11" r="2" /></>,
  personas: <><circle cx="8" cy="7" r="3" /><circle cx="16" cy="7" r="3" /><path d="M3 20a5 5 0 0110 0M11 20a5 5 0 0110 0" /></>,
  grua: <><path d="M5 21V4h12v4" /><path d="M17 8v3" /><path d="M13 11h8l-1.5 5h-5z" /><path d="M3 21h6" /></>,
  portapapeles: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12l2 2 4-4" /></>,
  corazon: <path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z" />,
  pastilla: <><path d="M10.5 3.5a5 5 0 017 7l-7 7a5 5 0 01-7-7z" /><path d="M7 10l7 7" /></>,
  persona: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0116 0" /></>,
  linea: <path d="M5 12h14" />,
  telefono: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />,
  mensaje: <path d="M4 5h16v11H9l-5 4z" />,
  mensajeTexto: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>,
  documento: <><path d="M14 3H6v18h12V7z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM18 18h3v3" /></>,
  mas: <path d="M12 5v14M5 12h14" />,
  microfono: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></>,
  lapiz: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  casa: <><path d="M4 11l8-7 8 7v9H4z" /><path d="M10 20v-5h4v5" /></>,
  campana: <><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z" /><path d="M10 20a2 2 0 004 0" /></>,
  sol: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></>,
  luna: <path d="M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z" />,
  reloj: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  reiniciar: <><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8" /><path d="M3 3v5h5" /></>,
};

export default function Icono({ nombre, className = '' }) {
  return (
    <svg className={`icono ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      {TRAZOS[nombre] ?? TRAZOS.pregunta}
    </svg>
  );
}
