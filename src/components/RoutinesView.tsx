import { useState } from 'react'
import { exerciseById, lastSets, uid } from '../store'
import type { Data, Routine, Session } from '../types'
import { RoutineEditor } from './RoutineEditor'

interface Props {
  data: Data
  setData: (f: (d: Data) => Data) => void
  onStart: () => void
}

/** A new session from a routine, with each set pre-filled from last time (or the routine's target reps). */
function startSession(data: Data, routine: Routine | null): Session {
  return {
    id: uid(),
    name: routine?.name ?? 'Workout',
    startedAt: Date.now(),
    entries: (routine?.items ?? []).map((item) => {
      const last = lastSets(data, item.exerciseId)
      return {
        exerciseId: item.exerciseId,
        restSec: item.restSec,
        sets: Array.from({ length: item.sets }, (_, i) => {
          const prev = last?.[Math.min(i, last.length - 1)]
          return { weight: prev?.weight ?? '', reps: prev?.reps ?? String(item.reps), done: false }
        }),
      }
    }),
  }
}

export function RoutinesView({ data, setData, onStart }: Props) {
  const [editing, setEditing] = useState<Routine | null>(null)

  if (editing) {
    return (
      <RoutineEditor
        data={data}
        setData={setData}
        initial={editing}
        onDone={(saved) => {
          if (saved) {
            setData((d) => ({
              ...d,
              routines: d.routines.some((r) => r.id === saved.id)
                ? d.routines.map((r) => (r.id === saved.id ? saved : r))
                : [...d.routines, saved],
            }))
          }
          setEditing(null)
        }}
        onDelete={() => {
          setData((d) => ({ ...d, routines: d.routines.filter((r) => r.id !== editing.id) }))
          setEditing(null)
        }}
      />
    )
  }

  function start(routine: Routine | null) {
    if (data.active && !confirm('You already have a workout in progress. Discard it and start a new one?')) return
    setData((d) => ({ ...d, active: startSession(d, routine) }))
    onStart()
  }

  return (
    <>
      <h1>Workouts</h1>
      {data.routines.length === 0 && (
        <p className="empty">Build a workout once, like “Push day” or “Legs”, then start it each time you go to the gym.</p>
      )}
      {data.routines.map((r) => (
        <div key={r.id} className="card routine">
          <div className="routine-head">
            <h2>{r.name}</h2>
            <button className="link" onClick={() => setEditing(r)}>
              Edit
            </button>
          </div>
          <p className="muted">
            {r.items.length === 0
              ? 'No exercises yet'
              : r.items.map((i) => `${exerciseById(data, i.exerciseId).name} ${i.sets}×${i.reps}`).join(' · ')}
          </p>
          <button className="btn primary wide" onClick={() => start(r)} disabled={r.items.length === 0}>
            Start workout
          </button>
        </div>
      ))}
      <button className="btn wide" onClick={() => setEditing({ id: uid(), name: '', items: [] })}>
        + New workout
      </button>
      <button className="btn wide ghost" onClick={() => start(null)}>
        Start an empty workout
      </button>
    </>
  )
}
