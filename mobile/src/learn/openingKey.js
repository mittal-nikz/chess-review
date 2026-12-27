// A short key for a position, the same whichever order the moves came in. Used
// by scripts/make-openings.mjs too, so it can't import anything.
export function positionKey(fen) {
  const position = fen.split(' ', 4).join(' ')
  let a = 0xdeadbeef
  let b = 0x41c6ce57
  for (let i = 0; i < position.length; i++) {
    const code = position.charCodeAt(i)
    a = Math.imul(a ^ code, 2654435761)
    b = Math.imul(b ^ code, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return ((b >>> 0) % 2048) * 4294967296 + (a >>> 0)
}
