import { useEffect, useState } from 'react'
import { exerciseById, formatDuration, formatSet, lastSets, nextSet } from '../store'
import type { Data, Session, SetLog } from '../types'
import { ExerciseList } from './ExerciseList'
import { ExerciseSheet } from './ExercisesView'
import { Sheet } from './Sheet'

interface Props {
  data: Data
  setData: (f: (d: Data) => Data) => void
  onMinimise: () => void
}

let audio: AudioContext | undefined

/** Browsers only allow sound after a tap, so this runs from the Done button and the beep can play later. */
function unlockAudio() {
  audio ??= new AudioContext()
  void audio.resume()
}

function beep() {
  navigator.vibrate?.([200, 100, 200])
  if (!audio) return
  for (const at of [0, 0.25, 0.5]) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.frequency.value = 880
    gain.gain.value = 0.2
    osc.connect(gain).connect(audio.destination)
    osc.start(audio.currentTime + at)
    osc.stop(audio.currentTime + at + 0.15)
  }
}

export function WorkoutView({ data, setData, onMinimise }: Props) {
  const session = data.active!
  const [now, setNow] = useState(Date.now())
  const [picking, setPicking] = useState(false)
  const [viewing, setViewing] = useState<string | null>(null)

  const update = (f: (s: Session) => Session) => setData((d) => (d.active ? { ...d, active: f(d.active) } : d))
  const updateSet = (e: number, s: number, patch: Partial<SetLog>) =>
    update((x) => ({
      ...x,
      entries: x.entries.map((en, i) =>
        i === e ? { ...en, sets: en.sets.map((st, j) => (j === s ? { ...st, ...patch } : st)) } : en,
      ),
    }))

  const resting = session.restEndsAt !== undefined
  const restLeft = resting ? session.restEndsAt! - now : 0

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (resting && restLeft <= 0) {
      beep()
      update((x) => ({ ...x, restEndsAt: undefined }))
    }
  })

  const current = nextSet(session)

  function completeSet(e: number, s: number) {
    unlockAudio()
    update((x) => {
      const done = {
        ...x,
        entries: x.entries.map((en, i) =>
          i === e
            ? {
                ...en,
                // Later sets with no weight yet start at this set's weight, so you don't retype it.
                sets: en.sets.map((st, j) =>
                  j === s ? { ...st, done: true } : j > s && !st.done && !st.weight ? { ...st, weight: en.sets[s].weight } : st,
                ),
              }
            : en,
        ),
      }
      const rest = x.entries[e].restSec
      return nextSet(done) && rest > 0
        ? { ...done, restEndsAt: Date.now() + rest * 1000, restTotal: rest * 1000 }
        : { ...done, restEndsAt: undefined }
    })
  }

  function addRest(sec: number) {
    update((x) =>
      x.restEndsAt
        ? { ...x, restEndsAt: Math.max(Date.now(), x.restEndsAt + sec * 1000), restTotal: Math.max(0, (x.restTotal ?? 0) + sec * 1000) }
        : x,
    )
  }

  const skipRest = () => update((x) => ({ ...x, restEndsAt: undefined }))

  function finish() {
    const entries = session.entries
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
      .filter((e) => e.sets.length > 0)
    if (entries.length === 0) {
      if (!confirm('No sets are ticked off. Discard this workout?')) return
      setData((d) => ({ ...d, active: null }))
      return
    }
    if (current && !confirm('Some sets are not done yet. Finish anyway? Only ticked sets are saved.')) return
    const done: Session = { ...session, entries, finishedAt: Date.now(), restEndsAt: undefined }
    setData((d) => ({ ...d, active: null, history: [...d.history, done] }))
  }

  return (
    <div className="app workout">
      <header className="workout-bar">
        <button className="link" onClick={onMinimise}>
          ‹ Back
        </button>
        <div className="workout-title">
          <strong>{session.name}</strong>
          <small>{formatDuration(now - session.startedAt)}</small>
        </div>
        <button className="link strong" onClick={finish}>
          Finish
        </button>
      </header>

      <main className="page">
        {resting ? (
          <RestPanel data={data} session={session} restLeft={restLeft} onAdd={addRest} onSkip={skipRest} />
        ) : current ? (
          <NowPanel data={data} session={session} at={current} onChange={updateSet} onDone={completeSet} />
        ) : (
          session.entries.length > 0 && (
            <div className="card hero done">
              <h2>All sets done 💪</h2>
              <button className="btn primary wide big" onClick={finish}>
                Finish workout
              </button>
            </div>
          )
        )}

        {session.entries.map((entry, e) => (
          <div key={e} className="card item">
            <div className="routine-head">
              <button className="link-plain" onClick={() => setViewing(entry.exerciseId)}>
                <h3>{exerciseById(data, entry.exerciseId).name}</h3>
              </button>
              <button
                className="link small"
                onClick={() =>
                  confirm('Remove this exercise from the workout?') &&
                  update((x) => ({ ...x, entries: x.entries.filter((_, i) => i !== e) }))
                }
              >
                Remove
              </button>
            </div>
            <div className="set-grid">
              <small>Set</small>
              <small>kg</small>
              <small>Reps</small>
              <small />
              {entry.sets.map((s, i) => {
                const isCurrent = !resting && current?.[0] === e && current[1] === i
                return (
                  <div key={i} className={`set-row${s.done ? ' done' : ''}${isCurrent ? ' current' : ''}`}>
                    <span>{i + 1}</span>
                    <input
                      inputMode="decimal"
                      value={s.weight}
                      placeholder="–"
                      onChange={(ev) => updateSet(e, i, { weight: ev.target.value })}
                    />
                    <input
                      inputMode="numeric"
                      value={s.reps}
                      placeholder="–"
                      onChange={(ev) => updateSet(e, i, { reps: ev.target.value })}
                    />
                    <button
                      className="tick"
                      aria-label={s.done ? 'Mark not done' : 'Mark done'}
                      onClick={() => (s.done ? updateSet(e, i, { done: false }) : completeSet(e, i))}
                    >
                      ✓
                    </button>
                  </div>
                )
              })}
            </div>
            <button
              className="link small"
              onClick={() =>
                update((x) => ({
                  ...x,
                  entries: x.entries.map((en, j) =>
                    j === e ? { ...en, sets: [...en.sets, { ...en.sets[en.sets.length - 1], done: false }] } : en,
                  ),
                }))
              }
            >
              + Add set
            </button>
          </div>
        ))}

        <button className="btn wide" onClick={() => setPicking(true)}>
          + Add exercise
        </button>
      </main>

      {picking && (
        <Sheet title="Add exercise" onClose={() => setPicking(false)}>
          <ExerciseList
            data={data}
            setData={setData}
            action="Add"
            onPick={(ex) => {
              const last = lastSets(data, ex.id)
              const sets = last?.map((s) => ({ ...s, done: false })) ?? [1, 2, 3].map(() => ({ weight: '', reps: '10', done: false }))
              update((x) => ({ ...x, entries: [...x.entries, { exerciseId: ex.id, restSec: 90, sets }] }))
              setPicking(false)
            }}
          />
        </Sheet>
      )}
      {viewing && <ExerciseSheet data={data} setData={setData} exerciseId={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}

/** What to do now: the exercise, which set, last time's numbers, and a big Done button. */
function NowPanel(props: {
  data: Data
  session: Session
  at: [number, number]
  onChange: (e: number, s: number, patch: Partial<SetLog>) => void
  onDone: (e: number, s: number) => void
}) {
  const { data, session, at, onChange, onDone } = props
  const [e, s] = at
  const entry = session.entries[e]
  const set = entry.sets[s]
  const prev = lastSets(data, entry.exerciseId)
  const prevSet = prev?.[Math.min(s, prev.length - 1)]
  return (
    <div className="card hero">
      <small className="eyebrow">Now</small>
      <h2>{exerciseById(data, entry.exerciseId).name}</h2>
      <p className="muted">
        Set {s + 1} of {entry.sets.length}
        {prevSet && ` · last time ${formatSet(prevSet)}`}
      </p>
      <div className="big-inputs">
        <label>
          <input inputMode="decimal" value={set.weight} placeholder="0" onChange={(ev) => onChange(e, s, { weight: ev.target.value })} />
          kg
        </label>
        <span>×</span>
        <label>
          <input inputMode="numeric" value={set.reps} placeholder="0" onChange={(ev) => onChange(e, s, { reps: ev.target.value })} />
          reps
        </label>
      </div>
      <button className="btn primary wide big" onClick={() => onDone(e, s)}>
        Done set
      </button>
    </div>
  )
}

/** The rest countdown, with what comes next so you can set up the machine while you wait. */
function RestPanel(props: { data: Data; session: Session; restLeft: number; onAdd: (sec: number) => void; onSkip: () => void }) {
  const { data, session, restLeft, onAdd, onSkip } = props
  const next = nextSet(session)
  const entry = next && session.entries[next[0]]
  const fraction = Math.min(1, restLeft / Math.max(session.restTotal ?? 0, restLeft, 1))
  return (
    <div className="card hero rest">
      <small className="eyebrow">Rest</small>
      <div className="countdown">{formatDuration(restLeft)}</div>
      <div className="bar">
        <div style={{ width: `${fraction * 100}%` }} />
      </div>
      <div className="buttons">
        <button className="btn" onClick={() => onAdd(-15)}>
          −15s
        </button>
        <button className="btn" onClick={() => onAdd(15)}>
          +15s
        </button>
        <button className="btn primary" onClick={onSkip}>
          Skip
        </button>
      </div>
      {entry && next && (
        <div className="up-next">
          <small>Up next</small>
          <strong>{exerciseById(data, entry.exerciseId).name}</strong>
          <span>
            Set {next[1] + 1} of {entry.sets.length} · {formatSet(entry.sets[next[1]])}
          </span>
        </div>
      )}
    </div>
  )
}
