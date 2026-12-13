// Dibujos de la marca (línea vino, estilo cálido). Son un complemento: nunca llevan
// información que no esté también en el texto, por eso el alt va vacío (decorativos).
// Los archivos están en public/ilustraciones/ en formato WebP (pesan poco).
export default function Ilustracion({ nombre, ancho, alto, className = '', style }) {
  return (
    <img src={`/ilustraciones/${nombre}.webp`} alt="" aria-hidden="true" width={ancho} height={alto}
      className={`ilustracion ${className}`} style={{ width: ancho, height: alto, ...style }} loading="lazy" decoding="async" />
  );
}
