export const pockets = [
  [0, 0],
  [400, 0],
  [800, 0],
  [0, 400],
  [400, 400],
  [800, 400],
]
export const radius = 13
export function rack() {
  const balls = [{ x: 185, y: 200 }]
  for (let col = 0; col < 3; col++)
    for (let row = 0; row <= col; row++) balls.push({ x: 535 + col * 23, y: 200 + (row - col / 2) * 26.5 })
  return balls
}
// Shared deterministic simulation. The server stores only the shot and the final positions.
export function simulate(before, angle, power) {
  const balls = before.map((b) => ({ ...b, vx: 0, vy: 0 }))
  const cue = balls[0],
    frames = []
  cue.vx = Math.cos(angle) * power * 0.16
  cue.vy = Math.sin(angle) * power * 0.16
  const snapshot = () => balls.map(({ x, y, out }) => ({ x, y, out: !!out }))
  let sunk = 0
  for (let frame = 0; frame < 420; frame++) {
    for (let step = 0; step < 3; step++) {
      for (const b of balls) {
        if (b.out) continue
        b.x += b.vx / 3
        b.y += b.vy / 3
        if (pockets.some(([x, y]) => Math.hypot(b.x - x, b.y - y) < 23)) {
          b.out = true
          if (b !== cue) sunk++
          continue
        }
        if (b.x < 13 || b.x > 787) {
          b.vx *= -0.86
          b.x = Math.max(13, Math.min(787, b.x))
        }
        if (b.y < 13 || b.y > 387) {
          b.vy *= -0.86
          b.y = Math.max(13, Math.min(387, b.y))
        }
      }
      for (const [i, a] of balls.entries())
        for (const b of balls.slice(i + 1)) {
          if (a.out || b.out) continue
          const d = Math.hypot(a.x - b.x, a.y - b.y) || 0.001
          if (d >= 26) continue
          const x = (b.x - a.x) / d,
            y = (b.y - a.y) / d
          const impulse = Math.max(0, ((a.vx - b.vx) * x + (a.vy - b.vy) * y) * 0.98)
          a.vx -= x * impulse
          a.vy -= y * impulse
          b.vx += x * impulse
          b.vy += y * impulse
          a.x -= (x * (26 - d)) / 2
          a.y -= (y * (26 - d)) / 2
          b.x += (x * (26 - d)) / 2
          b.y += (y * (26 - d)) / 2
        }
    }
    frames.push(snapshot())
    for (const b of balls) {
      b.vx *= 0.984
      b.vy *= 0.984
    }
    if (balls.every((b) => b.out || Math.hypot(b.vx, b.vy) < 0.06)) break
  }
  const foul = !!cue.out
  if (foul) {
    cue.out = false
    cue.x = 185
    cue.y = 200
    while (balls.slice(1).some((b) => !b.out && Math.hypot(b.x - cue.x, b.y - cue.y) < 27)) cue.x += 28
  }
  return { frames, balls: snapshot(), foul, sunk }
}
