/**
 * Lightweight Web Audio sound effects — no asset files needed.
 * Respects the user's sound preference passed in by callers.
 */
let audioCtx = null

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext
    audioCtx = AC ? new AC() : null
  }
  return audioCtx
}

function tone(freq, start, duration, type = 'sine', gain = 0.08) {
  const ac = ctx()
  if (!ac) return
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(gain, ac.currentTime + start)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + duration)
  osc.connect(g)
  g.connect(ac.destination)
  osc.start(ac.currentTime + start)
  osc.stop(ac.currentTime + start + duration)
}

/** Pleasant two-note chime for task completion. */
export function playSuccess() {
  tone(660, 0, 0.15, 'sine')
  tone(880, 0.12, 0.22, 'sine')
}

/** Sharp warning buzz (used by the doomscrolling alert in P6). */
export function playWarning() {
  tone(220, 0, 0.18, 'square', 0.06)
  tone(180, 0.18, 0.22, 'square', 0.06)
}
