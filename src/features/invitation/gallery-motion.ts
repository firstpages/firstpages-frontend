/** Pick a resting photo from the released position and the last few drag samples. */
export function galleryReleaseIndex(offsets: number[], startIndex: number, startLeft: number, left: number, velocity: number) {
  if (offsets.length < 2) return 0
  const width = offsets[1] - offsets[0]
  const travel = left - startLeft
  // Keep a quick flick responsive without skipping several photos from one release.
  const projected = left + Math.max(-width / 2, Math.min(width / 2, velocity * 160))
  let nearest = 0
  offsets.forEach((offset, index) => {
    if (Math.abs(offset - projected) < Math.abs(offsets[nearest] - projected)) nearest = index
  })
  const reversed = Math.abs(velocity) > .45 && velocity * travel < 0
  if (nearest === startIndex && !reversed && (Math.abs(travel) > Math.min(60, width * .2) || Math.abs(velocity) > .45)) {
    nearest += Math.sign(Math.abs(velocity) > .45 ? velocity : travel)
  }
  return Math.max(0, Math.min(offsets.length - 1, nearest))
}
