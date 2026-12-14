import { useState } from 'react'
import { exerciseById } from '../store'
import type { Data, Routine, RoutineItem } from '../types'
import { ExerciseList } from './ExerciseList'
import { Sheet } from './Sheet'

interface Props {
  data: Data
  setData: (f: (d: Data) => Data) => void
  initial: Routine
  onDone: (saved: Routine | null) => void
  onDelete: () => void
}

/** The workout builder: name it, add exercises, and set the sets, reps, and rest for each. */
export function RoutineEditor({ data, setData, initial, onDone, onDelete }: Props) {
  const [routine, setRoutine] = useState(initial)
  const [picking, setPicking] = useState(false)
  const isNew = !data.routines.some((r) => r.id === initial.id)

  const updateItem = (i: number, patch: Partial<RoutineItem>) =>
    setRoutine((r) => ({ ...r, items: r.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) }))

  function move(i: number, by: number) {
    setRoutine((r) => {
      const items = [...r.items]
      const [it] = items.splice(i, 1)
      items.splice(i + by, 0, it)
      return { ...r, items }
    })
  }

  return (
    <>
      <div className="routine-head">
        <button className="link" onClick={() => onDone(null)}>
          Cancel
        </button>
        <button className="link strong" onClick={() => onDone({ ...routine, name: routine.name.trim() || 'My workout' })}>
          Save
        </button>
      </div>
      <input
        className="title-input"
        placeholder="Workout name, e.g. Push day"
        value={routine.name}
        onChange={(e) => setRoutine({ ...routine, name: e.target.value })}
        autoFocus={isNew}
      />

      {routine.items.map((item, i) => (
        <div key={i} className="card item">
          <div className="routine-head">
            <h3>
              {i + 1}. {exerciseById(data, item.exerciseId).name}
            </h3>
            <span className="item-tools">
              <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button aria-label="Move down" disabled={i === routine.items.length - 1} onClick={() => move(i, 1)}>
                ↓
              </button>
              <button
                aria-label="Remove"
                onClick={() => setRoutine((r) => ({ ...r, items: r.items.filter((_, j) => j !== i) }))}
              >
                ✕
              </button>
            </span>
          </div>
          <div className="steppers">
            <Stepper label="Sets" value={item.sets} step={1} min={1} onChange={(sets) => updateItem(i, { sets })} />
            <Stepper label="Reps" value={item.reps} step={1} min={1} onChange={(reps) => updateItem(i, { reps })} />
            <Stepper
              label="Rest"
              value={item.restSec}
              step={15}
              min={0}
              format={(s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`}
              onChange={(restSec) => updateItem(i, { restSec })}
            />
          </div>
        </div>
      ))}

      <button className="btn primary wide" onClick={() => setPicking(true)}>
        + Add exercise
      </button>
      {!isNew && (
        <button className="btn danger wide" onClick={() => confirm(`Delete ${initial.name}?`) && onDelete()}>
          Delete workout
        </button>
      )}

      {picking && (
        <Sheet title="Add exercise" onClose={() => setPicking(false)}>
          <ExerciseList
            data={data}
            setData={setData}
            action="Add"
            onPick={(e) => {
              setRoutine((r) => ({ ...r, items: [...r.items, { exerciseId: e.id, sets: 3, reps: 10, restSec: 90 }] }))
              setPicking(false)
            }}
          />
        </Sheet>
      )}
    </>
  )
}

function Stepper(props: {
  label: string
  value: number
  step: number
  min: number
  format?: (n: number) => string
  onChange: (n: number) => void
}) {
  const { label, value, step, min, format = String, onChange } = props
  return (
    <div className="stepper">
      <small>{label}</small>
      <div>
        <button onClick={() => onChange(Math.max(min, value - step))} aria-label={`Less ${label}`}>
          −
        </button>
        <span>{format(value)}</span>
        <button onClick={() => onChange(value + step)} aria-label={`More ${label}`}>
          +
        </button>
      </div>
    </div>
  )
}
