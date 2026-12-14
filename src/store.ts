import { useEffect, useState } from 'react'
import { BUILT_IN } from './exercises'
import type { Data, Exercise, Session, SetLog } from './types'

const KEY = 'gym-tracker'

const EMPTY: Data = { customExercises: [], routines: [], history: [], active: null }

function load(): Data {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return EMPTY
  }
}

/** All app data, saved to this device on every change. */
export function useData() {
  const [data, setData] = useState<Data>(load)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(data)), [data])
  return [data, setData] as const
}

export const uid = () => Math.random().toString(36).slice(2, 10)

export function allExercises(data: Data): Exercise[] {
  return [...BUILT_IN, ...data.customExercises].sort((a, b) => a.name.localeCompare(b.name))
}

export function exerciseById(data: Data, id: string): Exercise {
  return (
    BUILT_IN.find((e) => e.id === id) ??
    data.customExercises.find((e) => e.id === id) ?? { id, name: 'Deleted exercise', muscle: 'Core', equipment: 'Machine' }
  )
}

/** The sets logged for an exercise the last time it was done, to pre-fill this time. */
export function lastSets(data: Data, exerciseId: string): SetLog[] | undefined {
  for (let i = data.history.length - 1; i >= 0; i--) {
    const entry = data.history[i].entries.find((e) => e.exerciseId === exerciseId)
    const done = entry?.sets.filter((s) => s.done)
    if (done?.length) return done
  }
}

/** Estimated one-rep max (Epley), used to compare sets with different reps. */
export function oneRepMax(s: SetLog): number {
  const w = Number(s.weight) || 0
  const r = Number(s.reps) || 0
  return r <= 1 ? w : w * (1 + r / 30)
}

export function bestSet(sets: SetLog[]): SetLog | undefined {
  return sets.filter((s) => s.done).reduce<SetLog | undefined>((best, s) => (!best || oneRepMax(s) > oneRepMax(best) ? s : best), undefined)
}

export function volume(session: Session): number {
  return session.entries.reduce(
    (sum, e) => sum + e.sets.reduce((t, s) => t + (s.done ? (Number(s.weight) || 0) * (Number(s.reps) || 0) : 0), 0),
    0,
  )
}

/** The first set not yet done, as [entry index, set index], or undefined when everything is done. */
export function nextSet(session: Session, after?: [number, number]): [number, number] | undefined {
  for (let e = 0; e < session.entries.length; e++) {
    for (let s = 0; s < session.entries[e].sets.length; s++) {
      if (after && (e < after[0] || (e === after[0] && s <= after[1]))) continue
      if (!session.entries[e].sets[s].done) return [e, s]
    }
  }
}

export function formatSet(s: SetLog): string {
  const reps = s.reps || '?'
  return s.weight ? `${s.weight} kg × ${reps}` : `${reps} reps`
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}:${String(s).padStart(2, '0')}`
}
