// Lee un texto en voz alta con la voz del navegador.
// Más adelante se puede cambiar por Amazon Polly sin tocar las pantallas.
export function leer(texto) {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const voz = new SpeechSynthesisUtterance(texto);
  voz.lang = 'es-ES';
  voz.rate = 0.9;
  window.speechSynthesis.speak(voz);
  return true;
}
