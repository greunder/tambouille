let audio: AudioContext | null = null
/** Les navigateurs n'autorisent le son qu'après un geste. */
export const wake = () => { try { audio ??= new AudioContext(); void audio.resume() } catch { /* pas de son */ } }
const note = (f: number, at: number, len: number, vol: number) => { if (!audio) return; const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.frequency.value = f; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + .02) }
export const ring = () => { for (let i = 0; i < 4; i++) note(i % 2 ? 880 : 660, i * .32, .28, .35) }
export const tick = () => note(520, 0, .09, .08)
export const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .12, .3, .16))
