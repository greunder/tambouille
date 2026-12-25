import { useState } from 'react'
const KEY = 'tambouille-voix'
// Uniquement une voix installée sur l'appareil : certaines voix de navigateur passent par Internet.
const pick = () => typeof speechSynthesis === 'undefined' ? undefined : speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('fr') && v.localService).sort((a, b) => Number(b.lang === 'fr-FR') - Number(a.lang === 'fr-FR') || Number(b.default) - Number(a.default))[0]
if (typeof speechSynthesis !== 'undefined') speechSynthesis.getVoices()
const spoken = (t: string) => t.replace(/(\d) ?g\b/g, '$1 grammes').replace(/(\d) ?kg\b/g, '$1 kilos').replace(/(\d) ?ml\b/g, '$1 millilitres').replace(/(\d) ?l\b/g, '$1 litres').replace(/(\d) ?min\b/g, '$1 minutes').replace(/°C/g, 'degrés').replace(/½/g, 'un demi').replace(/¼/g, 'un quart').replace(/¾/g, 'trois quarts')
export function say(text: string, cut = true) { const v = pick(); if (!v) return false; if (cut) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(spoken(text)); u.voice = v; u.lang = v.lang; u.rate = .96; speechSynthesis.speak(u); return true }
export const hush = () => { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel() }
export const voiceOn = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
export function useVoice() { const [on, set] = useState(() => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }); return { on, toggle: () => { const v = !on; if (v && !pick()) return false; set(v); try { localStorage.setItem(KEY, v ? '1' : '0') } catch { /* navigation privée */ } if (!v) hush(); return true } } }
