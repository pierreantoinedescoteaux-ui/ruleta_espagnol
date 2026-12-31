// A purpose differs from a cause. Its subject is controlled by the actor.
// No scene, vocabulary ID or answer strings belong in this function.
export function purpose(goal,part,choice) {
  const {es,fr}=goal
  const marks={purpose:'independent'}
  return part('purpose','para '+es,'pour '+fr,marks,
    [choice('con el fin de '+es,marks),choice('a fin de '+es,marks)])
}
