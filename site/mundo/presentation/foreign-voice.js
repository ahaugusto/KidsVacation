// Says a greeting with a voice of its own language (Japanese "konnichiwa" in a Japanese
// voice), queued after whatever the narrator is saying. Silently does nothing when the
// device has no voice for that language: the narrator has already read it in the game's language.
export function sayForeign(text, lang, { enabled = () => true, rate = 0.9, synth = globalThis.speechSynthesis } = {}) {
  if (!enabled() || !synth || !lang || !text) return false;
  const base = lang.split('-')[0].toLowerCase();
  const voices = synth.getVoices().filter(v => v.lang && v.lang.toLowerCase().replace('_', '-').split('-')[0] === base);
  if (!voices.length) return false;
  const exact = voices.find(v => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = exact || voices[0]; u.lang = u.voice.lang; u.rate = rate;
    synth.speak(u);
    return true;
  } catch { return false; }
}
