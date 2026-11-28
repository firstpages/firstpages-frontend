/** Resolve the single CSS time used by a motion token to milliseconds. */
export function parseCssDuration(value: string, fallback = 240): number {
  const match = value.trim().match(/^(\+?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)(ms|s)?$/i)
  if (!match) return fallback
  const duration = Number(match[1]) * (match[2]?.toLowerCase() === 's' ? 1000 : 1)
  if (!Number.isFinite(duration) || (!match[2] && duration !== 0)) return fallback
  return duration
}

const keywordCurves: Record<string, readonly [number, number, number, number]> = {
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
}

/** Invert the Bezier's x axis so JavaScript uses the same curve as CSS. */
export function cssTimingFunction(value: string): (progress: number) => number {
  const timing = value.trim().toLowerCase()
  if (timing === 'linear') return progress => Math.min(1, Math.max(0, progress))
  let curve = keywordCurves[timing] ?? keywordCurves['ease-out']
  const match = timing.match(/^cubic-bezier\(\s*([^)]*)\)$/)
  if (match) {
    const parts = match[1].split(',')
    const numbers = parts.map(Number)
    if (parts.length === 4 && parts.every(part => part.trim() !== '') && numbers.every(Number.isFinite) && numbers[0] >= 0 && numbers[0] <= 1 && numbers[2] >= 0 && numbers[2] <= 1) {
      curve = numbers as [number, number, number, number]
    }
  }
  const [x1, y1, x2, y2] = curve
  const sample = (position: number, first: number, second: number) => {
    const inverse = 1 - position
    return 3 * inverse * inverse * position * first + 3 * inverse * position * position * second + position * position * position
  }

  return progress => {
    if (progress <= 0) return 0
    if (progress >= 1) return 1
    let lower = 0
    let upper = 1
    // Bisection also handles valid curves whose x derivative approaches zero.
    for (let iteration = 0; iteration < 28; iteration++) {
      const position = (lower + upper) / 2
      if (sample(position, x1, x2) < progress) lower = position
      else upper = position
    }
    return sample((lower + upper) / 2, y1, y2)
  }
}
