/**
 * 30-second song previews for the intro's "now playing".
 *
 * A song can carry its own `preview` URL (a clip you host yourself). If it
 * doesn't, the preview is looked up once in the iTunes Search API, which
 * needs no key and answers cross-site by JSONP (a script tag with a
 * callback, as Apple's docs suggest). Results are cached per song.
 */
export interface PreviewSong {
  title: string
  artist: string
  /** A clip URL of your own; skips the lookup */
  preview?: string
  /** The track's iTunes id: looked up directly, so the search can't pick a
      cover or karaoke version instead (it does, for some songs) */
  itunesId?: number
}

interface Found { preview: string | null; art: string | null }
const cache = new Map<string, Promise<Found>>()
let seq = 0

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

interface ItunesTrack { trackName?: string; artistName?: string; previewUrl?: string; artworkUrl100?: string }

function jsonp(url: string, timeout = 12000): Promise<{ results?: ItunesTrack[] } | null> {
  return new Promise((resolve) => {
    const name = `__nkPreview${++seq}`
    const script = document.createElement('script')
    const w = window as unknown as Record<string, unknown>
    const done = (v: { results?: ItunesTrack[] } | null) => {
      window.clearTimeout(timer)
      delete w[name]
      script.remove()
      resolve(v)
    }
    const timer = window.setTimeout(() => done(null), timeout)
    w[name] = (data: { results?: ItunesTrack[] }) => done(data)
    script.src = `${url}&callback=${name}`
    script.onerror = () => done(null)
    document.head.appendChild(script)
  })
}

function lookup(song: PreviewSong): Promise<Found> {
  const key = `${song.artist}|${song.title}`
  let p = cache.get(key)
  if (!p && song.itunesId) {
    p = jsonp(`https://itunes.apple.com/lookup?id=${song.itunesId}&country=us`).then((data) => {
      const r = data?.results?.[0]
      return {
        preview: r?.previewUrl ?? null,
        art: r?.artworkUrl100?.replace(/\/\d+x\d+bb\./, '/600x600bb.') ?? null,
      }
    })
    cache.set(key, p)
  }
  if (!p) {
    const lead = song.artist.split(/,|&| feat/i)[0].trim()
    const term = encodeURIComponent(`${lead} ${song.title}`.slice(0, 80))
    p = jsonp(`https://itunes.apple.com/search?term=${term}&media=music&entity=song&limit=10&country=us`).then((data) => {
      const results = (data?.results ?? []).filter((r) => r.previewUrl)
      // match on the lead artist ("Zach Bryan, Lana Del Rey" → zach bryan)
      const t = norm(song.title), a = norm(lead)
      const best =
        results.find((r) => norm(r.trackName ?? '') === t && norm(r.artistName ?? '').includes(a)) ??
        results.find((r) => norm(r.trackName ?? '').startsWith(t.slice(0, 18)) && norm(r.artistName ?? '').includes(a)) ??
        null
      return {
        preview: best?.previewUrl ?? null,
        // the store's cover, asked for at 600px instead of 100px
        art: best?.artworkUrl100?.replace(/\/\d+x\d+bb\./, '/600x600bb.') ?? null,
      }
    })
    cache.set(key, p)
  }
  return p
}

export function previewFor(song: PreviewSong): Promise<string | null> {
  if (song.preview) return Promise.resolve(song.preview)
  return lookup(song).then((f) => {
    // a lookup that timed out or failed isn't kept: the next ask tries again
    if (!f.preview) cache.delete(`${song.artist}|${song.title}`)
    return f.preview
  })
}

/** The song's cover from the store, for songs without a cover of their own */
export function artFor(song: PreviewSong): Promise<string | null> {
  return lookup(song).then((f) => f.art)
}
