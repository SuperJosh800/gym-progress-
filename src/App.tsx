import { useState } from 'react'
import { ExercisesView } from './components/ExercisesView'
import { HistoryView } from './components/HistoryView'
import { RoutinesView } from './components/RoutinesView'
import { WorkoutView } from './components/WorkoutView'
import { useData } from './store'

type Tab = 'workouts' | 'exercises' | 'history'

const TABS: [Tab, string][] = [
  ['workouts', 'Workouts'],
  ['exercises', 'Exercises'],
  ['history', 'History'],
]

export function App() {
  const [data, setData] = useData()
  const [tab, setTab] = useState<Tab>('workouts')
  const [showWorkout, setShowWorkout] = useState(data.active !== null)

  if (data.active && showWorkout) {
    return <WorkoutView data={data} setData={setData} onMinimise={() => setShowWorkout(false)} />
  }

  return (
    <div className="app">
      <main className="page">
        {tab === 'workouts' && <RoutinesView data={data} setData={setData} onStart={() => setShowWorkout(true)} />}
        {tab === 'exercises' && <ExercisesView data={data} setData={setData} />}
        {tab === 'history' && <HistoryView data={data} setData={setData} />}
      </main>
      {data.active && (
        <button className="resume-bar" onClick={() => setShowWorkout(true)}>
          <span>Workout in progress: {data.active.name}</span>
          <strong>Resume</strong>
        </button>
      )}
      <nav className="tabbar">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
    </div>
  )
}
