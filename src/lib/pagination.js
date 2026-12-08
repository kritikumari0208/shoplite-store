/**
 * Page buttons to show, e.g. for page 6 of 20:
 * [1, 'ellipsis-start', 5, 6, 7, 'ellipsis-end', 20]
 */
export function getPageItems(current, total, siblings = 1) {
  // first + last + current + siblings on both sides + 2 ellipses
  const maxSlots = siblings * 2 + 5
  if (total <= maxSlots) return Array.from({ length: total }, (_, i) => i + 1)

  const left = Math.max(current - siblings, 1)
  const right = Math.min(current + siblings, total)
  const showLeftDots = left > 3
  const showRightDots = right < total - 2

  if (!showLeftDots) {
    const count = siblings * 2 + 3
    return [...Array.from({ length: count }, (_, i) => i + 1), 'ellipsis-end', total]
  }
  if (!showRightDots) {
    const count = siblings * 2 + 3
    return [1, 'ellipsis-start', ...Array.from({ length: count }, (_, i) => total - count + 1 + i)]
  }
  return [
    1,
    'ellipsis-start',
    ...Array.from({ length: right - left + 1 }, (_, i) => left + i),
    'ellipsis-end',
    total,
  ]
}
