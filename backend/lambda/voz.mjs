// POST /voz
// Convierte un texto en audio con Amazon Polly (voz en español).
// El texto no se guarda ni se escribe en los registros.
import { PollyClient, SynthesizeSpeechCommand } from '@aws-sdk/client-polly';
import { responder, leerCuerpo, registrarError } from './comun.mjs';

export const LIMITE_TEXTO = 1500;

export function crearManejador({ sintetizar }) {
  return async (event) => {
    const cuerpo = leerCuerpo(event);
    const texto = typeof cuerpo?.texto === 'string' ? cuerpo.texto.trim() : '';
    if (!texto) return responder(400, { error: 'Falta el texto.' });
    if (texto.length > LIMITE_TEXTO) return responder(400, { error: `El texto pasa de ${LIMITE_TEXTO} letras.` });

    try {
      const audio = await sintetizar(texto);
      return responder(200, { formato: 'audio/mpeg', audio: Buffer.from(audio).toString('base64') });
    } catch (error) {
      registrarError('polly', error);
      return responder(503, { error: 'No pudimos crear el audio.' });
    }
  };
}

const polly = new PollyClient({});

export const handler = crearManejador({
  sintetizar: async (texto) => {
    const salida = await polly.send(new SynthesizeSpeechCommand({
      Text: texto,
      OutputFormat: 'mp3',
      Engine: 'standard', // en us-east-2 las voces en español solo existen en calidad standard
      VoiceId: process.env.VOZ_POLLY ?? 'Lupe',
      LanguageCode: 'es-US',
    }));
    return salida.AudioStream.transformToByteArray();
  },
});
