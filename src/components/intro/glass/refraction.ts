/**
 * Edge refraction for the glass panes.
 *
 * A pane's border bends what's under it, like the bevel on thick glass.
 * That's an SVG displacement filter used as a backdrop-filter. The map
 * is drawn per pane size: neutral in the middle, and within `band` px of
 * the rounded edge it pulls the picture outward along the edge's normal,
 * strongest right at the rim. Red, green and blue are displaced by
 * slightly different amounts for a little chromatic fringe.
 *
 * Chromium renders this. Elsewhere the filter is ignored and the pane
 * keeps its rim highlight without the bend.
 */

const NS = 'http://www.w3.org/2000/svg'

export interface RefractionOptions {
  radius: number      // corner radius of the pane, px
  band: number        // how far in from the edge the bend reaches, px
  strength: number    // max displacement at the rim, px (keep under ~0.38 * band)
  fringe: number      // 0..1, how far apart the colour channels split
}

const mapCache = new Map<string, string>()

function drawMap(w: number, h: number, { radius, band }: RefractionOptions): string {
  const key = `${w}x${h}:${radius}:${band}`
  const hit = mapCache.get(key)
  if (hit) return hit

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(w, h)
  const d = img.data
  const hw = w / 2
  const hh = h / 2
  const r = Math.min(radius, hw, hh)

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hw
      const py = y + 0.5 - hh
      // Signed distance to a rounded rectangle (negative inside).
      const qx = Math.abs(px) - (hw - r)
      const qy = Math.abs(py) - (hh - r)
      const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
      const sd = outside + Math.min(Math.max(qx, qy), 0) - r

      // Each axis bends on its own and the two add up, so there's no seam
      // where the side and the top meet at a corner. Quadratic bevel: with
      // strength <= ~0.38 * band the picture is magnified at most ~4x at the
      // rim, so it bends rather than smears.
      let ox = 0
      let oy = 0
      if (sd <= 0) {
        const tx = Math.max(0, 1 - (hw - Math.abs(px)) / band)
        const ty = Math.max(0, 1 - (hh - Math.abs(py)) / band)
        // Sample from further in, so the picture near the rim is pulled outward.
        ox = -(Math.sign(px) || 1) * tx * tx
        oy = -(Math.sign(py) || 1) * ty * ty
      }
      const i = (y * w + x) * 4
      d[i] = 128 + Math.round(ox * 127)
      d[i + 1] = 128 + Math.round(oy * 127)
      d[i + 2] = 128
      d[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const url = canvas.toDataURL()
  mapCache.set(key, url)
  return url
}

const el = <K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number>) => {
  const node = document.createElementNS(NS, name)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v))
  return node
}

/** A small pool of filters, so a pane fading out keeps its own map while the next one lights. */
export function createRefraction(options: RefractionOptions, slots = 3) {
  const svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true' })
  svg.style.position = 'absolute'
  svg.style.pointerEvents = 'none'
  const defs = el('defs', {})
  svg.appendChild(defs)

  const uid = Math.random().toString(36).slice(2, 7)
  const pool = Array.from({ length: slots }, (_, n) => {
    const id = `glass-refract-${uid}-${n}`
    const filter = el('filter', {
      id,
      x: 0, y: 0, width: 1, height: 1,
      filterUnits: 'userSpaceOnUse',
      'color-interpolation-filters': 'sRGB',
    })
    const image = el('feImage', { x: 0, y: 0, width: 1, height: 1, preserveAspectRatio: 'none', result: 'map' })
    filter.appendChild(image)

    const s = options.strength * 2
    const channels: Array<[string, number, string]> = [
      ['r', s, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['g', s * (1 - options.fringe * 0.5), '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['b', s * (1 - options.fringe), '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'],
    ]
    for (const [c, scale, matrix] of channels) {
      filter.appendChild(el('feDisplacementMap', {
        in: 'SourceGraphic', in2: 'map', scale,
        xChannelSelector: 'R', yChannelSelector: 'G', result: `d${c}`,
      }))
      filter.appendChild(el('feColorMatrix', { in: `d${c}`, type: 'matrix', values: matrix, result: c }))
    }
    filter.appendChild(el('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }))
    filter.appendChild(el('feBlend', { in: 'rg', in2: 'b', mode: 'screen' }))
    defs.appendChild(filter)
    return { id, filter, image }
  })

  document.body.appendChild(svg)
  let next = 0

  return {
    /** Point a free filter at this pane's size and hand back its url(). */
    assign(w: number, h: number): string {
      const slot = pool[next]
      next = (next + 1) % pool.length
      const W = Math.max(1, Math.round(w))
      const H = Math.max(1, Math.round(h))
      slot.filter.setAttribute('width', String(W))
      slot.filter.setAttribute('height', String(H))
      slot.image.setAttribute('width', String(W))
      slot.image.setAttribute('height', String(H))
      slot.image.setAttribute('href', drawMap(W, H, options))
      return `url(#${slot.id})`
    },
    destroy() {
      svg.remove()
    },
  }
}
