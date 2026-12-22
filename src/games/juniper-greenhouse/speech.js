import { createVoice } from '../../sound.js';

/**
 * The greenhouse voice. Juniper's lines use the narrator.
 * A neighbor's line can pass their cast id. speak() never rejects.
 */
export function createSpeech(audio = null) {
  const voice = createVoice({ audio, game: 'juniper-greenhouse' });
  return {
    speak(text, who = 'narrator') {
      return voice.speak(text, { who });
    },
    prepare(texts) {
      return voice.prepare(texts || []);
    },
    cancel() {
      voice.cancel();
    },
    destroy() {
      voice.destroy();
    },
  };
}
