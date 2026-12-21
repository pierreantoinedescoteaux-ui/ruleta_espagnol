// Checkpoints share one preference. New vocabulary intake remains a rate
// per ten prompts. Explicit short drills and dialogue scenes own their size.
export const defaultLength=10;
export const roundLength=settings=>[5,10,15,20,30].includes(settings?.spins) ? settings.spins : defaultLength;
