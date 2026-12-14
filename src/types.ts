export type Muscle = 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core'
export type Equipment = 'Machine' | 'Cable' | 'Barbell' | 'Dumbbell' | 'Bodyweight'

export const MUSCLES: Muscle[] = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core']
export const EQUIPMENT: Equipment[] = ['Machine', 'Cable', 'Barbell', 'Dumbbell', 'Bodyweight']

export interface Exercise {
  id: string
  name: string
  muscle: Muscle
  equipment: Equipment
  custom?: boolean
}

/** One exercise in a routine: how many sets, the target reps, and the rest after each set. */
export interface RoutineItem {
  exerciseId: string
  sets: number
  reps: number
  restSec: number
}

export interface Routine {
  id: string
  name: string
  items: RoutineItem[]
}

export interface SetLog {
  weight: string
  reps: string
  done: boolean
}

export interface SessionEntry {
  exerciseId: string
  restSec: number
  sets: SetLog[]
}

export interface Session {
  id: string
  name: string
  startedAt: number
  finishedAt?: number
  entries: SessionEntry[]
  /** While a rest timer runs: when it ends, as a timestamp, so it survives the phone locking. */
  restEndsAt?: number
  /** The full length of the current rest in milliseconds, for the progress bar. */
  restTotal?: number
}

export interface Data {
  customExercises: Exercise[]
  routines: Routine[]
  history: Session[]
  active: Session | null
}
