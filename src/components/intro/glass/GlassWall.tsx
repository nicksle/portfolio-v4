/**
 * The dark seam the boxes sit in. Kept plain on purpose: each cell is its
 * own lit box, so nothing on the wall should read through or between them.
 */
export function GlassWall() {
  return (
    <div className="glass-wall" aria-hidden="true">
      <div className="gw-grain" />
    </div>
  )
}
