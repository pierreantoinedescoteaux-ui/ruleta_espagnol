// A purpose differs from a cause. Its subject is controlled by the actor.
// No scene, vocabulary ID or answer strings belong in this function.
import {part,choice} from './parts.mjs'
export function purpose(goal) {
  const {es,fr}=goal
  const marks={purpose:'independent'}
  return part('purpose','para '+es,'pour '+fr,marks,
    [choice('con el fin de '+es,marks),choice('a fin de '+es,marks)])
}
