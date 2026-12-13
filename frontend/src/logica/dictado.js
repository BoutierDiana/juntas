// Dictado por voz: la usuaria dice su nombre y se escribe solo.
// Usa el reconocimiento de voz del navegador (Chrome en Android, Safari en iPhone).
// Si el celular no lo tiene, el botón no se muestra y se escribe como siempre.

const Reconocimiento = typeof window !== 'undefined'
  ? window.SpeechRecognition ?? window.webkitSpeechRecognition
  : undefined;

export const hayDictado = Boolean(Reconocimiento);

// Escucha una frase y la devuelve como texto. Falla con 'sin-permiso' o 'no-entendi'.
export function dictar() {
  return new Promise((resolver, rechazar) => {
    if (!Reconocimiento) { rechazar(new Error('sin-soporte')); return; }
    const rec = new Reconocimiento();
    rec.lang = 'es-BO';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    let texto = '';
    rec.onresult = (e) => { texto = e.results[0]?.[0]?.transcript ?? ''; };
    rec.onerror = (e) => rechazar(new Error(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'sin-permiso' : 'no-entendi'));
    rec.onend = () => (texto.trim() ? resolver(texto.trim()) : rechazar(new Error('no-entendi')));
    rec.start();
  });
}
