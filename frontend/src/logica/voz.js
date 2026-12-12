// Lee un texto en voz alta.
// Primero usa Amazon Polly (por la API). Si no responde, usa la voz del navegador.
import { hayApi, vozEnLinea } from './api.js';

let audioActual = null;

function detener() {
  if (audioActual) { audioActual.pause(); audioActual = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

function leerConNavegador(texto) {
  if (!('speechSynthesis' in window)) return;
  const voz = new SpeechSynthesisUtterance(texto);
  voz.lang = 'es-ES';
  voz.rate = 0.9;
  window.speechSynthesis.speak(voz);
}

export async function leer(texto) {
  detener();
  if (hayApi) {
    try {
      const audio = new Audio(await vozEnLinea(texto));
      audioActual = audio;
      await audio.play();
      return;
    } catch {
      // Sin internet o sin API: seguimos con la voz del navegador.
    }
  }
  leerConNavegador(texto);
}
