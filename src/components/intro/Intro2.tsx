import { useCallback, useEffect, useRef, useState } from 'react'
import { artFor, previewFor, type PreviewSong } from '@/lib/songPreview'
import { IconImgSwapCell } from './IconImgSwapCell'
import SF01 from '@/assets/intro/sf/sf-01.webp'
import SF02 from '@/assets/intro/sf/sf-02.webp'
import SF03 from '@/assets/intro/sf/sf-03.webp'
import CAT01 from '@/assets/intro/cat/cat-01.webp'
import CAT02 from '@/assets/intro/cat/cat-02.webp'
import CAT03 from '@/assets/intro/cat/cat-03.webp'
import CAT04 from '@/assets/intro/cat/cat-04.webp'
import CAT05 from '@/assets/intro/cat/cat-05.webp'
import Art01 from '@/assets/intro/art/3am.webp'
import QR01 from '@/assets/intro/qr-01.webp'
import HowImFeelingNow from '@/assets/intro/albums/how-im-feeling-now.webp'
import NFR from '@/assets/intro/albums/nfr.webp'
import Brat from '@/assets/intro/albums/brat.webp'
import Evermore from '@/assets/intro/albums/evermore.webp'
import CowboyCarter from '@/assets/intro/albums/cowboy-carter.webp'
import CloudFront1 from '@/assets/intro/clouds/front-1.svg'
import CloudFront2 from '@/assets/intro/clouds/front-2.svg'
import CloudFront3 from '@/assets/intro/clouds/front-3.svg'
import CloudBack1 from '@/assets/intro/clouds/back-1.svg'
import CloudBack2 from '@/assets/intro/clouds/back-2.svg'
import RockMusic from '@/assets/intro/albums/rock-music.webp'
import MusicFashionFilm from '@/assets/intro/albums/mff.webp'
import Sexistential from '@/assets/intro/albums/sexistential.webp'
import Popstar from '@/assets/intro/albums/popstar.webp'
import Detour from '@/assets/intro/albums/detour.webp'
import WorstGirl from '@/assets/intro/albums/worst-girl.webp'
import Gta6 from '@/assets/intro/albums/gta6.webp'
import SpokeTooSoon from '@/assets/intro/albums/spoke-too-soon.webp'
import GGPeek from '@/assets/intro/sf/gg-peek.svg'
import './Intro2.css'

const SF_IMAGES = [SF01, SF02, SF03]
const CAT_IMAGES = [CAT01, CAT02, CAT03, CAT04, CAT05]

interface Song extends PreviewSong {
  album: string
  /** Saved with the site; without one, the store's cover is looked up */
  albumArt?: string
  /** The preview's beat, for the sound rings: a steady grid found by
      analysing the 30-second preview (tempo folded into a comfortable
      pulse range), and where its first beat falls (s) */
  beat?: { bpm: number; offset: number }
}

const SONGS: Song[] = [
  { title: 'party 4 u', itunesId: 1513162746, beat: { bpm: 79.4, offset: 0.288 }, artist: 'Charli XCX', album: 'how i’m feeling now', albumArt: HowImFeelingNow },
  {
    title: 'hope is a dangerous thing for a woman like me to have - but i have it', itunesId: 1474669296, beat: { bpm: 72.3, offset: 0.616 },
    artist: 'Lana Del Rey',
    album: 'Norman F***ing Rockwell!',
    albumArt: NFR,
  },
  { title: '360', itunesId: 1762679426, beat: { bpm: 120.0, offset: 0.244 }, artist: 'Charli XCX', album: 'BRAT', albumArt: Brat },
  { title: 'cowboy like me', itunesId: 1544276487, beat: { bpm: 128.0, offset: 0.304 }, artist: 'Taylor Swift', album: 'evermore', albumArt: Evermore },
  { title: 'II HANDS II HEAVEN', itunesId: 1738364005, beat: { bpm: 124.0, offset: 0.424 }, artist: 'Beyoncé', album: 'COWBOY CARTER', albumArt: CowboyCarter },
  /* From Nick's Spotify (2026 Top Songs and Liked Songs); covers saved
     from Spotify into assets/intro/albums */
  { title: 'Rock Music', itunesId: 6766314234, beat: { bpm: 90.0, offset: 0.512 }, artist: 'Charli xcx', album: 'Rock Music', albumArt: RockMusic },
  { title: '2007', itunesId: 6774745741, beat: { bpm: 125.0, offset: 0.32 }, artist: 'Charli xcx', album: 'Music, Fashion, Film', albumArt: MusicFashionFilm },
  { title: 'Sucker For Love', itunesId: 1852752617, beat: { bpm: 85.0, offset: 0.28 }, artist: 'Robyn', album: 'Sexistential', albumArt: Sexistential },
  { title: 'Too Easy', itunesId: 6774752170, beat: { bpm: 135.5, offset: 0.421 }, artist: 'Tinashe', album: 'Popstar', albumArt: Popstar },
  { title: 'Melatonin', itunesId: 6789739143, beat: { bpm: 136.0, offset: 0.391 }, artist: 'Tinashe', album: 'Popstar', albumArt: Popstar },
  { title: 'Check It', itunesId: 6771896366, beat: { bpm: 130.1, offset: 0.28 }, artist: 'Kim Petras', album: 'Detour', albumArt: Detour },
  { title: 'OLD TECHNOLOGY', itunesId: 1867531318, beat: { bpm: 125.0, offset: 0.232 }, artist: 'Slayyyter', album: 'WOR$T GIRL IN AMERICA', albumArt: WorstGirl },
  { title: 'All Again', itunesId: 6812477318, beat: { bpm: 128.0, offset: 0.344 }, artist: 'Rose Gray', album: 'All Again (from GTAVI: The Album)', albumArt: Gta6 },
  { title: 'Pretty girls', itunesId: 6792960700, beat: { bpm: 119.0, offset: 0.408 }, artist: 'Rachel Chinouriri', album: 'I think I spoke too soon', albumArt: SpokeTooSoon },
  /* Lana */
  { title: 'Mariners Apartment Complex', itunesId: 1474669066, beat: { bpm: 75.95, offset: 0.32 }, artist: 'Lana Del Rey', album: 'Norman F***ing Rockwell!', albumArt: NFR },
  /* Spotify won't list this album to the connector, so its cover comes
     from the iTunes lookup that also finds the preview */
]

/* Where each letter of "pop music enthusiast" drifts as it breaks up (em) */
const DRIFT: [string, string][] = [
  ['-0.10em', '-0.35em'], ['0.08em', '-0.55em'], ['-0.04em', '-0.25em'], ['0.12em', '-0.45em'],
  ['-0.14em', '-0.6em'], ['0.05em', '-0.3em'], ['-0.08em', '-0.5em'], ['0.14em', '-0.4em'],
  ['-0.06em', '-0.65em'], ['0.1em', '-0.28em'], ['-0.12em', '-0.42em'],
]

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]

/** Pick a different item than the current one, when the list allows it. */
const pickOther = <T,>(list: readonly T[], current: T): T => {
  if (list.length < 2) return current
  let next = current
  while (next === current) next = pick(list)
  return next
}

/**
 * Sound on: plays the open song's 30-second preview, then the next song in
 * the list (the album and the now playing change with it). Sound off
 * pauses. The preview of the open song is looked up ahead, so the tap that
 * turns sound on can start it straight away (browsers only let sound start
 * from a tap or click).
 */
/* A tenth of a second of silence. Played inside the tap when the song's
   preview isn't looked up yet: iPhone Safari only lets a page start audio
   from the tap itself, and once an audio element has played there it may
   go on playing later (when the lookup comes back, and song after song). */
const SILENCE = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='

function useSongPlayer(songs: Song[], index: number, setIndex: (n: number) => void) {
  const [on, setOn] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const onRef = useRef(false)
  const indexRef = useRef(index)
  indexRef.current = index
  const urls = useRef<(string | null | undefined)[]>([])

  const resolve = useCallback((n: number) => previewFor(songs[n]).then((u) => { if (u) urls.current[n] = u; return u }), [songs])

  // Look up the open song's preview ahead of the tap
  useEffect(() => { void resolve(index) }, [index, resolve])

  const audio = () => {
    if (!audioRef.current) {
      const a = new Audio()
      a.setAttribute('playsinline', '')
      a.preload = 'auto'
      a.volume = 0.6
      audioRef.current = a
    }
    return audioRef.current
  }

  /* Play, and if the browser still refuses, turn the sound back off rather
     than show it on with nothing playing */
  const start = (a: HTMLAudioElement) => {
    a.play().catch((e: unknown) => {
      if ((e as { name?: string })?.name === 'NotAllowedError' && onRef.current) {
        onRef.current = false
        setOn(false)
      }
    })
  }

  /* Play song n; a song with no preview is passed over */
  const playAt = useCallback(async (n: number, tries = songs.length) => {
    if (!onRef.current || tries <= 0) return
    const a = audio()
    const url = urls.current[n] !== undefined ? urls.current[n] : await resolve(n)
    if (!onRef.current) return
    if (!url) {
      // no preview for this one: find the next song that has one, and only
      // then show it (if none can be reached, the cells just stay open)
      for (let k = 1; k < tries; k++) {
        const m = (n + k) % songs.length
        const u = urls.current[m] !== undefined ? urls.current[m] : await resolve(m)
        if (!onRef.current) return
        if (u) { setIndex(m); void playAt(m, 1); return }
      }
      // nothing could be reached (offline, or iTunes is blocked): sound off
      onRef.current = false
      setOn(false)
      return
    }
    if (a.src !== url) a.src = url
    try { a.currentTime = 0 } catch { /* not loaded yet: it starts at 0 anyway */ }
    start(a)
    void resolve((n + 1) % songs.length)            // the next one, ready
  }, [songs, resolve, setIndex])

  useEffect(() => {
    const a = audio()
    const onEnded = () => {
      if (!onRef.current || a.src.startsWith('data:')) return   // the unlock silence, not a song
      const next = (indexRef.current + 1) % songs.length
      setIndex(next)
      void playAt(next)
    }
    a.addEventListener('ended', onEnded)
    return () => { a.removeEventListener('ended', onEnded); a.pause() }
  }, [songs, setIndex, playAt])

  const stop = useCallback(() => {
    if (!onRef.current) return
    onRef.current = false
    setOn(false)
    audioRef.current?.pause()
  }, [])

  const toggle = useCallback(() => {
    const next = !onRef.current
    onRef.current = next
    setOn(next)
    const a = audio()
    if (!next) { a.pause(); return }
    const url = urls.current[indexRef.current]
    if (url) {
      // started inside the tap itself, so the browser allows it
      if (a.src !== url) a.src = url
      start(a)
      void resolve((indexRef.current + 1) % songs.length)
    } else {
      // not looked up yet: unlock the element now, inside the tap, then
      // swap the song in when the lookup comes back
      a.src = SILENCE
      a.play().catch(() => {})
      void playAt(indexRef.current)
    }
  }, [songs, resolve, playAt])

  return { on, toggle, stop, audioRef }
}

/**
 * Radar rings from the speaker in the sound cell. Off: a slow, faint pair
 * drifts out on a loop, inviting a tap. On: a ring goes out on every beat
 * of the song, timed from the audio's own clock (so it holds the beat even
 * if playback stalls), with a stronger ring on the first beat of each bar.
 */
function SoundRings({ on, audioRef, beat, iconRef }: {
  on: boolean
  audioRef: React.RefObject<HTMLAudioElement | null>
  beat?: { bpm: number; offset: number }
  iconRef: React.RefObject<SVGSVGElement | null>
}) {
  const ref = useRef<HTMLSpanElement>(null)

  // centre the rings on the speaker icon, wherever the cell lays it out
  useEffect(() => {
    const stage = ref.current, icon = iconRef.current
    if (!stage || !icon) return
    const place = () => {
      const s = stage.getBoundingClientRect(), i = icon.getBoundingClientRect()
      stage.style.setProperty('--rx', `${i.left - s.left + i.width * 0.4}px`)
      stage.style.setProperty('--ry', `${i.top - s.top + i.height / 2}px`)
      stage.style.setProperty('--rs', `${i.height}px`)
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [iconRef])

  useEffect(() => {
    const stage = ref.current
    if (!on || !beat || !stage) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const period = 60 / beat.bpm
    let last = -1, raf = 0
    const tick = () => {
      const a = audioRef.current
      if (a && !a.paused && !a.src.startsWith('data:')) {
        const t = a.currentTime - beat.offset
        const n = t < 0 ? -1 : Math.floor(t / period)
        if (n < last) last = -1                 // the song started over
        if (n > last && n >= 0) {
          last = n
          const ring = document.createElement('i')
          ring.className = n % 4 === 0 ? 'sr-ring is-down' : 'sr-ring'
          ring.addEventListener('animationend', () => ring.remove())
          stage.appendChild(ring)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); stage.querySelectorAll('.sr-ring').forEach((r) => r.remove()) }
  }, [on, beat, audioRef])

  return (
    <span ref={ref} className={`sound-rings${on ? ' is-on' : ''}`} aria-hidden="true">
      <i className="sr-idle" />
      <i className="sr-idle" />
    </span>
  )
}

/**
 * "I'm a product designer", with a Figma-style artboard drawn around it on
 * hover: the frame grows from its top-left corner until it wraps the text,
 * the four handles ride its corners, and the size tag under it counts the
 * frame's real width × height as it grows. Everything is sized from the
 * text itself, so it fits at any screen size.
 */
function ArtboardText({ children }: { children: React.ReactNode }) {
  const frameRef = useRef<HTMLSpanElement>(null)
  const sizeRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const frame = frameRef.current
    const tag = sizeRef.current
    if (!frame || !tag) return
    const ro = new ResizeObserver(() => {
      tag.textContent = `${Math.round(frame.offsetWidth)} × ${Math.round(frame.offsetHeight)}`
    })
    ro.observe(frame)
    return () => ro.disconnect()
  }, [])
  return (
    // the stage fills the cell, so the intro's print-in clip (which hugs each
    // cell's content) leaves room for the frame, handles and size tag
    <span className="artboard-stage">
    <span className="artboard">
      <span className="artboard-text">{children}</span>
      <span ref={frameRef} className="artboard-frame" aria-hidden="true">
        <i className="ab-h ab-tl" /><i className="ab-h ab-tr" /><i className="ab-h ab-bl" /><i className="ab-h ab-br" />
        <span ref={sizeRef} className="ab-size" />
      </span>
    </span>
    </span>
  )
}

export interface Intro2Props {
  /** The ↑ cell: back up to panel 1 */
  onPrev?: () => void
  /** Panel 2 is the one on screen (not panel 1, not docked as the header) */
  active?: boolean
}

export function Intro2({ onPrev, active = true }: Intro2Props = {}) {
  const [sfImage, setSfImage] = useState(() => pick(SF_IMAGES))
  const [catImage, setCatImage] = useState(() => pick(CAT_IMAGES))
  const [songIndex, setSongIndex] = useState(() => Math.floor(Math.random() * SONGS.length))
  const song = SONGS[songIndex]
  /* A song without a saved cover takes the store's, once looked up */
  const [lookedUp, setLookedUp] = useState<Record<string, string>>({})
  useEffect(() => {
    if (song.albumArt || lookedUp[song.title]) return
    let live = true
    artFor(song).then((u) => { if (live && u) setLookedUp((m) => ({ ...m, [song.title]: u })) })
    return () => { live = false }
  }, [song, lookedUp])
  const art = song.albumArt ?? lookedUp[song.title]
  const sound = useSongPlayer(SONGS, songIndex, setSongIndex)
  /* The cells' state classes go on by hand: the intro adds its own classes
     to the cells (is-in, is-lit), which a className from React would wipe */
  const soundRef = useRef<HTMLButtonElement>(null)
  const soundIconRef = useRef<SVGSVGElement>(null)
  /* Sound only plays while panel 2 is on screen: leaving it turns it off */
  const { stop } = sound
  useEffect(() => { if (!active) stop() }, [active, stop])
  useEffect(() => {
    const cell = soundRef.current
    if (!cell) return
    cell.classList.toggle('is-on', sound.on)
    const section = cell.closest('.intro2-section')
    section?.querySelectorAll('#Music, #Album1').forEach((c) => c.classList.toggle('is-playing', sound.on))
  }, [sound.on])

  return (
    <>
      <svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
        <defs>
          <filter id="grainNoise">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" />
            <feColorMatrix type="saturate" values="0" />
            <feBlend mode="multiply" in="SourceGraphic" />
          </filter>
        </defs>
      </svg>

      <div className="intro2-section">
        {/* Row 1 */}
        <div className="grid-cell text-r1">
          <ArtboardText>I&rsquo;m a product designer</ArtboardText>
        </div>
        {/* First in the row: back up to panel 1 */}
        <button type="button" className="grid-cell blank-r1-c6 clickable" onClick={onPrev} aria-label="Back to the first panel">
          <span aria-hidden="true">&uarr;</span>
        </button>
        <div className="grid-cell image-r1r2">
          <span>Image</span>
        </div>

        {/* Row 2 */}
        <div className="grid-cell blank-r2-c1">
          <IconImgSwapCell
            cellId="QR"
            icon={
              <svg width="80" height="80" viewBox="0 0 100 86.6" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <polygon points="50,86.6 0,0 100,0" fill="#FF69B4" />
              </svg>
            }
            image={QR01}
            imageAlt="QR code"
          />
        </div>
        <div className="grid-cell blank-r2-c2">
          <IconImgSwapCell
            cellId="Art"
            icon={
              <svg width="72" height="72" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                {/* An easel: back leg, two front legs, a canvas with a little landscape, the ledge */}
                <path d="M40 6 L40 74" stroke="currentColor" strokeWidth="4" strokeLinecap="square" />
                <path d="M38 8 L16 74 M42 8 L64 74" stroke="currentColor" strokeWidth="5" strokeLinecap="square" />
                <rect x="16" y="12" width="48" height="38" fill="currentColor" />
                <rect x="20" y="16" width="40" height="30" fill="#9AD0FF" />
                <circle cx="31" cy="26" r="5" fill="#F6B93B" />
                <path d="M20 46 L20 39 Q30 30 38 37 Q46 44 60 33 L60 46 Z" fill="#FF69B4" />
                <path d="M20 46 L20 42 Q33 37 42 41 Q51 45 60 40 L60 46 Z" fill="#0077FF" />
                <rect x="10" y="50" width="60" height="6" fill="currentColor" />
              </svg>
            }
            image={Art01}
            imageAlt="3AM, artwork by Nick"
          />
        </div>
        <div className="grid-cell text-r2" id="QRCR">
          {'queer creative'.split('').map((char, index) => (
            <span key={index} className={char === ' ' ? 'space' : 'char'} style={{ '--ci': index } as React.CSSProperties}>
              {char}
            </span>
          ))}
        </div>

        {/* Row 3 */}
        <div className="grid-cell blank-r3-c1">
          <span>&amp;</span>
        </div>
        <div className="grid-cell text-r3" id="Music">
          <div className="text-r3-content">
            <span className="music-default-text" aria-label="pop music enthusiast">
              {'pop music enthusiast'.split('').map((ch, k) => (
                <span
                  key={k}
                  aria-hidden="true"
                  className={ch === ' ' ? 'mc mc-space' : 'mc'}
                  style={{ '--dx': DRIFT[k % DRIFT.length][0], '--dy': DRIFT[k % DRIFT.length][1], '--k': k } as React.CSSProperties}
                >
                  {ch}
                </span>
              ))}
            </span>
            {/* The now playing: a little iTunes 5 window, its display in the middle */}
            <span className="music-now-playing" aria-live="polite">
              <span className="np-window">
                <span className="np-titlebar" aria-hidden="true">
                  <span className="np-lights"><i /><i /><i /></span>
                  <span className="np-wintitle">iTunes</span>
                </span>
                <span className="np-body">
                  <span className="np-lcd">
                    <span className="np-title">{song.title}</span>
                    <span className="np-meta">
                      <span className="np-artist">{song.artist}</span>
                      <span className="np-dia" aria-hidden="true">◆</span>
                      <span className="np-album">{song.album}</span>
                    </span>
                  </span>
                </span>
              </span>
            </span>
          </div>
        </div>
        <div className="grid-cell blank-r3-c7" id="Album1">
          <div className="record" aria-hidden="true">
            <div className="record-disc">
              <div className="record-label" style={art ? { backgroundImage: `url(${art})` } : undefined} />
            </div>
            <div className="record-shine" />
          </div>
          <div className="album-image">
            {/* a cover that can't load (offline, or a host that blocks the
                CDN) leaves the sleeve's own colour rather than a broken image */}
            {art && <img
              key={art}
              src={art}
              alt={`${song.title} by ${song.artist}`}
              decoding="async"
              onError={(e) => { e.currentTarget.style.visibility = 'hidden' }}
            />}
          </div>
        </div>
        {/* Sound: plays the album's song, and pulls the record out */}
        <button
          type="button"
          className="grid-cell blank-r3-c8 sound-cell"
          ref={soundRef}
          aria-pressed={sound.on}
          aria-label={sound.on ? 'Sound off' : 'Sound on'}
          onClick={sound.toggle}
        >
          <SoundRings on={sound.on} audioRef={sound.audioRef} beat={song.beat} iconRef={soundIconRef} />
          <svg ref={soundIconRef} className="sound-icon" width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M6 15 H13 L22 7 V33 L13 25 H6 Z" fill="currentColor" />
            {sound.on ? (
              <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="square">
                <path d="M27 14 Q31 20 27 26" />
                <path d="M31 10 Q38 20 31 30" />
              </g>
            ) : (
              <path d="M27 15 L35 25 M35 15 L27 25" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
            )}
          </svg>
          <span className="sound-label">{sound.on ? 'Sound on' : 'Sound off'}</span>
        </button>

        {/* Row 4 */}
        <div className="grid-cell blank-r4-c1">
          <IconImgSwapCell
            cellId="Cat"
            icon={
              <svg width="64" height="64" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                {/* A cat's head in one shape; eyes, nose and mouth cut out of it (so the cell shows through in either theme), slit pupils, whiskers */}
                <defs>
                  <mask id="nk-cat-face">
                    <rect width="60" height="60" fill="white" />
                    <path d="M17 30 Q22 25 27 30 Q22 35 17 30 Z" fill="black" />
                    <path d="M33 30 Q38 25 43 30 Q38 35 33 30 Z" fill="black" />
                    <path d="M27.5 38 L32.5 38 L30 41 Z" fill="black" />
                    <path d="M30 41 L30 43.5 M30 43.5 Q27.5 46 25 44.5 M30 43.5 Q32.5 46 35 44.5" stroke="black" strokeWidth="1.4" strokeLinecap="round" />
                  </mask>
                </defs>
                <path d="M12 26 L11 5 L24 15 Q30 13 36 15 L49 5 L48 26 Q51 33 49 40 Q45 54 30 54 Q15 54 11 40 Q9 33 12 26 Z" fill="currentColor" mask="url(#nk-cat-face)" />
                <ellipse cx="22" cy="30" rx="1.1" ry="3.4" fill="currentColor" />
                <ellipse cx="38" cy="30" rx="1.1" ry="3.4" fill="currentColor" />
                <path d="M10 39 L1 37 M10 42.5 L1 44 M50 39 L59 37 M50 42.5 L59 44" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            }
            image={catImage}
            imageAlt="Nick's cat"
            onHover={() => setCatImage((current) => pickOther(CAT_IMAGES, current))}
          />
        </div>
        <div className="grid-cell blank-r4-c2" />
        <div className="grid-cell blank-r4-c3">
          <IconImgSwapCell
            cellId="SF"
            icon={
              <svg width="84" height="63" viewBox="0 0 80 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                {/* The Golden Gate in International Orange: suspenders, the main cable, two Art Deco towers, the deck, a line of water */}
                <path d="M6 25.3 L6 40 M12 19.7 L12 40 M17 14.3 L17 40 M28 20.3 L28 40 M33 29 L33 40 M38 33.1 L38 40 M42 33.1 L42 40 M47 29 L47 40 M52 20.3 L52 40 M63 14.3 L63 40 M68 19.7 L68 40 M74 25.3 L74 40" stroke="#C8402B" strokeWidth="0.9" opacity="0.75" />
                <path d="M0 30 Q11 22 23 7 Q40 60 57 7 Q69 22 80 30" stroke="#C8402B" strokeWidth="1.8" />
                <g fill="#C8402B">
                  <rect x="19" y="4" width="2.6" height="50" />
                  <rect x="24.4" y="4" width="2.6" height="50" />
                  <rect x="19" y="5" width="8" height="2" />
                  <rect x="19" y="13" width="8" height="2" />
                  <rect x="19" y="21" width="8" height="2" />
                  <rect x="19" y="29" width="8" height="2" />
                  <rect x="53" y="4" width="2.6" height="50" />
                  <rect x="58.4" y="4" width="2.6" height="50" />
                  <rect x="53" y="5" width="8" height="2" />
                  <rect x="53" y="13" width="8" height="2" />
                  <rect x="53" y="21" width="8" height="2" />
                  <rect x="53" y="29" width="8" height="2" />
                  <rect x="0" y="40" width="80" height="3.2" />
                </g>
                <path d="M0 51 L80 51" stroke="currentColor" strokeWidth="1" strokeDasharray="6 4" opacity="0.5" />
              </svg>
            }
            image={sfImage}
            imageAlt="San Francisco"
            onHover={() => setSfImage((current) => pickOther(SF_IMAGES, current))}
          />
        </div>
        <div className="grid-cell text-r4" id="Location">
          {/* Clouds drift past on the wind: each layer is two copies of its
              clouds side by side, sliding left one copy's width and round
              again, so it never runs out (the back layer slower) */}
          <div className="clouds-back">
            <div className="cloud-track">
              {[0, 1].map((k) => (
                <div className="cloud-set" key={k} aria-hidden={k === 1 || undefined}>
                  <img src={CloudBack2} alt="" className="cloud cloud-2" />
                  <img src={CloudBack1} alt="" className="cloud cloud-1" />
                </div>
              ))}
            </div>
          </div>
          {/* The top of a Golden Gate tower, in pixels, rising into view: up
              above the bridge */}
          <img src={GGPeek} alt="" className="gg-peek" />
          <div className="text">
            <span className="text-prefix"><span className="text-based">based </span>in </span>
            <span className="text-location">San Francisco</span>
          </div>
          <div className="clouds-front">
            <div className="cloud-track">
              {[0, 1].map((k) => (
                <div className="cloud-set" key={k}>
                  <img src={CloudFront1} alt="" className="cloud cloud-1" />
                  <img src={CloudFront2} alt="" className="cloud cloud-2" />
                  <img src={CloudFront3} alt="" className="cloud cloud-3" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Intro2
