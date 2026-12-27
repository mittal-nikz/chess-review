// A smooth line through `values` (0 to 100), for a box of the given size.
export function makeCurve(values, width, height, { top = 0, bottom = 0 } = {}) {
  const last = Math.max(1, values.length - 1)
  const x = (i) => (i / last) * width
  const y = (value) => top + (1 - value / 100) * (height - top - bottom)
  const xs = values.map((_, i) => x(i))
  const ys = values.map(y)
  let line = `M${xs[0].toFixed(1)} ${ys[0].toFixed(1)}`
  for (let i = 1; i < values.length; i++) {
    const middle = ((xs[i - 1] + xs[i]) / 2).toFixed(1)
    line += `C${middle} ${ys[i - 1].toFixed(1)} ${middle} ${ys[i].toFixed(1)} ${xs[i].toFixed(1)} ${ys[i].toFixed(1)}`
  }
  return { line, area: `${line}L${width} ${height}L0 ${height}Z`, xs, ys, last }
}

// Follows the curve: where to be, given an animated position counted in values.
export const alongCurve = (at, { xs, ys }) => {
  const inputRange = xs.length > 1 ? xs.map((_, i) => i) : [0, 1]
  const range = (list) => (list.length > 1 ? list : [list[0], list[0]])
  return {
    x: at.interpolate({ inputRange, outputRange: range(xs), extrapolate: 'clamp' }),
    y: at.interpolate({ inputRange, outputRange: range(ys), extrapolate: 'clamp' }),
  }
}
