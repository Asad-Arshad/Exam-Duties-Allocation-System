const GAP = 16
const MARGIN = 12
const PAD = 6

export const spotlightBox = (rect) => ({ top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 })

// Puts the tip card below the target, else above, else inside the viewport over a tall target; centred when there is no target.
export function placeCard(rect, height) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const width = Math.min(360, vw - MARGIN * 2)
  if (!rect) return { top: Math.max(MARGIN, (vh - height) / 2), left: (vw - width) / 2, width, side: 'center' }

  let side = 'bottom'
  let top = rect.top + rect.height + PAD + GAP
  if (top + height > vh - MARGIN) {
    side = 'top'
    top = rect.top - PAD - GAP - height
  }
  if (top < MARGIN) {
    // Tall target: beside it if there is room, otherwise overlapping its top edge inside the viewport.
    top = Math.min(vh - height - MARGIN, Math.max(MARGIN, rect.top + Math.min(rect.height, vh) / 2 - height / 2))
    const before = rect.left - PAD - GAP - width
    const after = rect.left + rect.width + PAD + GAP
    if (before >= MARGIN) return { top, left: before, width, side: 'left' }
    if (after + width <= vw - MARGIN) return { top, left: after, width, side: 'right' }
    side = 'inside'
    top = Math.min(vh - height - MARGIN, Math.max(MARGIN, rect.top + MARGIN))
  }
  const left = Math.min(vw - width - MARGIN, Math.max(MARGIN, rect.left + rect.width / 2 - width / 2))
  const arrow = Math.min(width - 24, Math.max(24, rect.left + rect.width / 2 - left))
  return { top, left, width, side, arrow }
}
