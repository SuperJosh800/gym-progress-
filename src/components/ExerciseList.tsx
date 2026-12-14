import { useState } from 'react'
import { allExercises, uid } from '../store'
import { EQUIPMENT, MUSCLES, type Data, type Equipment, type Exercise, type Muscle } from '../types'

interface Props {
  data: Data
  setData: (f: (d: Data) => Data) => void
  onPick: (exercise: Exercise) => void
  /** Shown on the right of each row, such as "Add" in the workout builder. */
  action?: string
}

/** Searchable list of machines and exercises, filtered by muscle, with a form to add your own. */
export function ExerciseList({ data, setData, onPick, action }: Props) {
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<Muscle | null>(null)
  const [adding, setAdding] = useState(false)
  const [newEquipment, setNewEquipment] = useState<Equipment>('Machine')
  const [newMuscle, setNewMuscle] = useState<Muscle>('Chest')

  const q = query.trim().toLowerCase()
  const shown = allExercises(data).filter(
    (e) => (!muscle || e.muscle === muscle) && (!q || `${e.name} ${e.equipment} ${e.muscle}`.toLowerCase().includes(q)),
  )

  function addCustom() {
    const name = query.trim()
    if (!name) return
    const exercise: Exercise = { id: `custom-${uid()}`, name, muscle: newMuscle, equipment: newEquipment, custom: true }
    setData((d) => ({ ...d, customExercises: [...d.customExercises, exercise] }))
    setAdding(false)
    onPick(exercise)
  }

  return (
    <div className="exercise-list">
      <input
        className="search"
        type="search"
        placeholder="Search machines and exercises"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="chips">
        <button className={!muscle ? 'chip on' : 'chip'} onClick={() => setMuscle(null)}>
          All
        </button>
        {MUSCLES.map((m) => (
          <button key={m} className={muscle === m ? 'chip on' : 'chip'} onClick={() => setMuscle(muscle === m ? null : m)}>
            {m}
          </button>
        ))}
      </div>

      <ul className="rows">
        {shown.map((e) => (
          <li key={e.id}>
            <button className="row" onClick={() => onPick(e)}>
              <span>
                <strong>{e.name}</strong>
                <small>
                  {e.muscle} · {e.equipment}
                  {e.custom ? ' · yours' : ''}
                </small>
              </span>
              {action && <span className="row-action">{action}</span>}
            </button>
          </li>
        ))}
      </ul>

      {adding ? (
        <div className="card add-form">
          <label>
            Name
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Rear delt machine" autoFocus />
          </label>
          <label>
            Muscle
            <select value={newMuscle} onChange={(e) => setNewMuscle(e.target.value as Muscle)}>
              {MUSCLES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label>
            Type
            <select value={newEquipment} onChange={(e) => setNewEquipment(e.target.value as Equipment)}>
              {EQUIPMENT.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <div className="buttons">
            <button className="btn" onClick={() => setAdding(false)}>
              Cancel
            </button>
            <button className="btn primary" onClick={addCustom} disabled={!query.trim()}>
              Add exercise
            </button>
          </div>
        </div>
      ) : (
        <button className="btn wide" onClick={() => setAdding(true)}>
          {shown.length === 0 && q ? `Add “${query.trim()}” as a new exercise` : '+ Add your own machine or exercise'}
        </button>
      )}
    </div>
  )
}
