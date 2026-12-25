import { useEffect, useMemo, useRef, useState } from 'react'
import { byId, update, useS } from './store.ts'
import { nextTasks, remaining, type RunTask, type Session } from '../core/session.ts'
import { mentioned, sceneOf } from '../core/scenes.ts'
import { gestures, scaleText, stepLines } from '../core/steps.ts'
import { counted, qtyOf } from '../core/text.ts'
import type { Line } from '../core/types.ts'
import { buzz } from './fx.tsx'
import { ring } from './sound.ts'
import { say, voiceOn } from './voice.ts'
import { Icon } from './ui.tsx'
import { useSwipe } from './swipe.ts'
import { Stage, TONE } from './stage.tsx'
export const clock = (s: number) => `${s < 0 ? '+' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`
export const edit = (id: string, f: (x: Session) => Session) => update('session', x => x && x.id === id ? f(x) : x)
export function useNow(on: boolean) { const [n, set] = useState(Date.now()); useEffect(() => { if (!on) return; set(Date.now()); const i = setInterval(() => set(Date.now()), 500); return () => clearInterval(i) }, [on]); return n }
export const minutesLeft = (t: RunTask, now: number) => remaining(t, now)
/** Où l'on s'est arrêté dans une étape : survit à un passage par une autre page. */
const place = new Map<string, number>()
export const getPlace = (s: Session, key: string) => place.get(`${s.id}/${key}`) ?? 0, setPlace = (s: Session, key: string, i: number) => place.set(`${s.id}/${key}`, i)
export interface Shot { text: string; scene: ReturnType<typeof sceneOf>; keys: string; need: { key: string; qty: string; note?: string }[] }
/** Découpe chaque étape en plans : un geste, une scène, ses ingrédients. */
export function useShots(ses: Session | null) {
  const s = useS()
  return useMemo(() => { const m = byId(s), dishes = (ses?.portions ?? []).map(x => { const r = m.get(x.recipeId); return { r, k: r ? x.portions / r.serves : 1, by: r ? stepLines(r) : new Map<number, Line[]>(), all: r?.lines.map(l => l.key).join('|') ?? '' } })
    const shots = (t: RunTask): Shot[] => { const d = dishes[t.dish], parts = gestures(scaleText(t.text, d?.k ?? 1)), need = d?.by.get(t.step) ?? [], split = stepLines({ lines: need, steps: parts.map((text, id) => ({ id, text, min: 1, active: true, after: [] })) }), lost = need.filter(l => ![...split.values()].flat().includes(l))
      return parts.map((text, i) => ({ text, scene: sceneOf(text, t), keys: mentioned(text, d?.r?.lines ?? []).join('|'), need: [...split.get(i) ?? [], ...i ? [] : lost].map(l => { const qty = qtyOf(l.key, l.qty === null ? null : l.qty * (d?.k ?? 1), l.unit); return { key: counted(l.key, qty), qty, ...(l.note ? { note: l.note } : {}) } }) })) }
    return { dishes, shots } }, [ses?.id, s.added])
}
/** Toujours monté : un minuteur sonne même si tu regardes une autre page. */
export function Alarm({ ses }: { ses: Session }) {
  const now = useNow(true), rung = useRef(new Set<string>()), late = ses.tasks.filter(t => t.status === 'cours' && !t.active && remaining(t, now) <= 0)
  useEffect(() => { for (const t of late) { const k = `${t.key}/${t.extra}`; if (!rung.current.has(k)) { rung.current.add(k); ring(); buzz([200, 100, 200]); if (voiceOn()) say(`Minuteur. ${t.dishName} : vérifie la cuisson.`, false) } } })
  return null
}
export function MiniPlayer({ ses }: { ses: Session }) {
  const now = useNow(true), { dishes, shots } = useShots(ses), cooking = ses.tasks.filter(t => t.status === 'cours' && !t.active).sort((a, b) => remaining(a, now) - remaining(b, now)), late = cooking.find(t => remaining(t, now) <= 0), cur = late ?? ses.tasks.find(t => t.status === 'cours' && t.active) ?? nextTasks(ses).ready[0] ?? cooking[0]
  if (ses.finishedAt) return <a className="mini" href="#cuisine" style={{ background: '#1D5A35', color: '#fff' }}><div className="grow"><strong>C’est prêt !</strong><span>{ses.portions.map(x => x.name).join(', ')}</span></div><Icon n="ok" s={30} /></a>
  if (!cur) return null
  const list = shots(cur), x = list[Math.min(getPlace(ses, cur.key), list.length - 1)]!, tone = TONE[x.scene], done = ses.tasks.filter(t => t.status === 'fini').length
  return <a className={`mini${late ? ' alert' : ''}`} href="#cuisine" style={{ background: late ? '#D4184A' : tone.bg, color: late ? '#fff' : tone.ink }} aria-label={`Reprendre la cuisine : ${cur.dishName}`}><i style={{ width: `${done / ses.tasks.length * 100}%` }} /><div className="thumb"><Stage scene={x.scene} keys={x.keys} dish={dishes[cur.dish]?.all ?? ''} /></div><div className="grow"><strong>{late ? 'C’est cuit ?' : cur.dishName}</strong><span>{late ? cur.dishName : x.text}</span></div>{cooking[0] ? <b>{clock(remaining(cooking[0], now))}</b> : <Icon n="play" s={30} />}</a>
}
/** Aperçu animé d'une recette, geste après geste. */
export function Trailer({ r }: { r: import('../core/types.ts').Recipe }) {
  const list = useMemo(() => r.steps.flatMap(t => gestures(t.text).map(text => ({ text, scene: sceneOf(text, t), keys: mentioned(text, r.lines).join('|') }))), [r]), [i, setI] = useState(0), [on, setOn] = useState(true), x = list[i % list.length]!, tone = TONE[x.scene]
  useEffect(() => { if (!on) return; const t = setTimeout(() => setI(v => (v + 1) % list.length), 3600); return () => clearTimeout(t) }, [i, on, list.length])
  const { dx, bind } = useSwipe({ next: () => setI(v => (v + 1) % list.length), back: () => setI(v => Math.max(0, v - 1)), canBack: i > 0 })
  return <button type="button" {...bind} className={`trailer${on ? '' : ' paused'}`} style={{ background: tone.bg, color: tone.ink }} aria-label={on ? 'Mettre l’aperçu en pause' : 'Lire l’aperçu de la recette'} onClick={() => setOn(!on)}><span className="segs">{list.map((_, k) => <i key={k} className={k < i ? 'ok' : k === i ? 'on' : ''}><u key={`${i}`} /></i>)}</span><span className="tstage" style={dx ? { transform: `translateX(${dx * .6}px)` } : undefined}><Stage key={i} scene={x.scene} keys={x.keys} dish={r.lines.map(l => l.key).join('|')} /></span><span className="cap">{x.text}</span>{!on && <span className="big-play"><Icon n="play" s={46} /></span>}</button>
}
