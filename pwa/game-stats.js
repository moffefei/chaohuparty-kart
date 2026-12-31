// Inlined only in the public game. Reuse the simulation's clock and objects:
// never create a visitor ID, background timer, persistent queue or per-seat event.
const sampleKartStats = (() => {
  let run = null, drivers, remaining, started, finished
  let metres = 0, activeMinute = -1

  function report(event, minute, active) {
    // A hidden page can have moved since this minute's active pulse. Drain
    // that distance once without adding an extra active page.
    if (event === 'pulse' && !metres) return
    if (active) activeMinute = minute
    const distance = Math.min(metres, 700000)
    metres = 0
    try { kartCount(event, distance, active) } catch {}
  }

  function flush() {
    if (!metres) return
    if (navigator.onLine === false) metres = 0
    else report('pulse', Math.floor(Date.now() / 60000), false)
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush() })
  window.addEventListener('pagehide', flush)
  window.addEventListener('offline', () => { metres = 0 })

  function sample(before) {
    const current = onTrip ? journey : state.running ? cars : null
    if (current !== run) {
      run = current
      started = finished = false
      drivers = remaining = null
      if (!run) return flush()
      if (!onTrip) {
        // The player isn't necessarily first on a solo grid. Split seats are all human.
        drivers = splitActive ? cars : [state]
        remaining = drivers.map(() => raceDistance.remaining(stops[startAt]))
      }
    }
    if (!run || finished) return
    let moved = 0
    if (onTrip) {
      // Only count actual cruise steps. The next-stop shortcut changes s BEFORE
      // the step, and the model journal can start a new ride partway round.
      if (before === undefined) return
      moved = rideDistance.remaining(before) - rideDistance.remaining(journey.s)
      finished = journey.finished
    } else {
      if (state.time < 0) return
      for (let i = 0; i < drivers.length; i++) {
        // Never count the same road twice after contact pushes a kart back.
        const left = raceDistance.remaining(drivers[i].s)
        if (left < remaining[i]) {
          moved += remaining[i] - left
          remaining[i] = left
        }
      }
      finished = state.done
    }
    const relay = !onTrip && !splitActive && familyMode
    const first = !started && moved > 0
    if (first) started = true
    if (document.hidden || navigator.onLine === false) return
    // Express counts as an arrival, never as movement or active play.
    const end = finished && (onTrip || (started && (!relay || legs.length === playerCount)))
    if (moved <= 0 && !end) return
    const minute = Math.floor(Date.now() / 60000)
    const active = moved > 0 && activeMinute !== minute
    metres += Math.max(0, moved)
    // A relay swaps its grid at each hand-off but is still a single race.
    const begins = first && (!relay || startAt === 0)
    if (begins) report(onTrip ? 'ride' : 'race', minute, active)
    if (end) report(onTrip ? 'rideFinish' : 'raceFinish', minute, active && !begins)
    else if (active && !begins) report('pulse', minute, true)
  }

  return before => {
    // A broken or blocked counter must never stop the animation frame loop.
    try { sample(before) } catch {}
  }
})()
