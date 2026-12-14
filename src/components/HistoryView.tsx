import { useState } from 'react'
import { exerciseById, formatDuration, formatSet, volume } from '../store'
import type { Data, Session } from '../types'
import { Sheet } from './Sheet'

interface Props {
  data: Data
  setData: (f: (d: Data) => Data) => void
}

export function HistoryView({ data, setData }: Props) {
  const [open, setOpen] = useState<Session | null>(null)
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000
  const thisWeek = data.history.filter((s) => s.startedAt > weekAgo).length

  return (
    <>
      <h1>History</h1>
      {data.history.length === 0 ? (
        <p className="empty">Finished workouts show up here.</p>
      ) : (
        <div className="stats">
          <div>
            <small>Workouts</small>
            <strong>{data.history.length}</strong>
          </div>
          <div>
            <small>Last 7 days</small>
            <strong>{thisWeek}</strong>
          </div>
        </div>
      )}
      <ul className="rows">
        {[...data.history].reverse().map((s) => (
          <li key={s.id}>
            <button className="row" onClick={() => setOpen(s)}>
              <span>
                <strong>{s.name}</strong>
                <small>
                  {new Date(s.startedAt).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })} ·{' '}
                  {formatDuration((s.finishedAt ?? s.startedAt) - s.startedAt)} · {Math.round(volume(s)).toLocaleString()} kg
                  lifted
                </small>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <Sheet title={open.name} onClose={() => setOpen(null)}>
          <p className="muted">
            {new Date(open.startedAt).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })}
          </p>
          {open.entries.map((e, i) => (
            <div key={i} className="history-entry">
              <strong>{exerciseById(data, e.exerciseId).name}</strong>
              <span>{e.sets.map(formatSet).join(', ')}</span>
            </div>
          ))}
          <button
            className="btn danger wide"
            onClick={() => {
              if (!confirm('Delete this workout from your history?')) return
              setData((d) => ({ ...d, history: d.history.filter((s) => s.id !== open.id) }))
              setOpen(null)
            }}
          >
            Delete workout
          </button>
        </Sheet>
      )}
    </>
  )
}
