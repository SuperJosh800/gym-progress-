import { useState } from 'react'
import { bestSet, exerciseById, formatSet, oneRepMax } from '../store'
import type { Data, Exercise } from '../types'
import { ExerciseList } from './ExerciseList'
import { Sheet } from './Sheet'

interface Props {
  data: Data
  setData: (f: (d: Data) => Data) => void
}

export function ExercisesView({ data, setData }: Props) {
  const [open, setOpen] = useState<Exercise | null>(null)
  return (
    <>
      <h1>Exercises</h1>
      <ExerciseList data={data} setData={setData} onPick={setOpen} />
      {open && <ExerciseSheet data={data} setData={setData} exerciseId={open.id} onClose={() => setOpen(null)} />}
    </>
  )
}

/** An exercise's progress: best set ever, a chart of the best set each session, and recent sessions. */
export function ExerciseSheet({ data, setData, exerciseId, onClose }: Props & { exerciseId: string; onClose: () => void }) {
  const exercise = exerciseById(data, exerciseId)
  const sessions = data.history
    .map((s) => {
      const sets = s.entries.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets.filter((x) => x.done))
      return { session: s, sets, best: bestSet(sets) }
    })
    .filter((x) => x.best)
  const allTimeBest = bestSet(sessions.flatMap((s) => s.sets))

  function remove() {
    if (!confirm(`Delete ${exercise.name}? It will be removed from your workouts.`)) return
    setData((d) => ({
      ...d,
      customExercises: d.customExercises.filter((e) => e.id !== exerciseId),
      routines: d.routines.map((r) => ({ ...r, items: r.items.filter((i) => i.exerciseId !== exerciseId) })),
    }))
    onClose()
  }

  return (
    <Sheet title={exercise.name} onClose={onClose}>
      <p className="muted">
        {exercise.muscle} · {exercise.equipment}
      </p>
      {sessions.length === 0 ? (
        <p className="empty">No sets logged yet. Do this exercise in a workout to see your progress here.</p>
      ) : (
        <>
          <div className="stats">
            <div>
              <small>Best set</small>
              <strong>{formatSet(allTimeBest!)}</strong>
            </div>
            <div>
              <small>Est. 1 rep max</small>
              <strong>{Math.round(oneRepMax(allTimeBest!))} kg</strong>
            </div>
            <div>
              <small>Sessions</small>
              <strong>{sessions.length}</strong>
            </div>
          </div>
          {sessions.length > 1 && <Chart values={sessions.map((s) => oneRepMax(s.best!))} />}
          <h3>Recent</h3>
          <ul className="rows">
            {sessions
              .slice(-10)
              .reverse()
              .map(({ session, sets }) => (
                <li key={session.id} className="row static">
                  <span>
                    <strong>{new Date(session.startedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</strong>
                    <small>{sets.map(formatSet).join(', ')}</small>
                  </span>
                </li>
              ))}
          </ul>
        </>
      )}
      {exercise.custom && (
        <button className="btn danger wide" onClick={remove}>
          Delete exercise
        </button>
      )}
    </Sheet>
  )
}

function Chart({ values }: { values: number[] }) {
  const w = 300
  const h = 90
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const points = values.map((v, i) => [(i / (values.length - 1)) * (w - 12) + 6, h - 8 - ((v - min) / range) * (h - 16)])
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${w} ${h}`}>
        <polyline points={points.map((p) => p.join(',')).join(' ')} />
        {points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.5" />
        ))}
      </svg>
      <figcaption>Estimated 1 rep max per session</figcaption>
    </figure>
  )
}
