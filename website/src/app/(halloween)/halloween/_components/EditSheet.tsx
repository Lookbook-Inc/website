'use client'

import { useEffect, useMemo, useState } from 'react'
import { songFor } from '@/lib/halloween/songs'
import { loadLikes, saveLikes } from '@/lib/halloween/storage'
import type { Weather } from '@/lib/halloween/weather'
import { HalloweenPhoto } from '@/types/halloween-api'
import { CloseIcon } from './icons'
import { nameOf } from './PhotoCard'
import styles from './halloween.module.css'

const APP_STORE_URL =
  'https://apps.apple.com/us/app/lookbook-your-style-anthology/id6762231832?itscg=30200&itsct=apps_box_badge&mttnsubad=6762231832'

const PACIFIC = 'America/Los_Angeles'
const weekdayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: PACIFIC })
const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: PACIFIC })

const SWATCH_COUNT = 4
/** How far apart two colours must be (summed RGB difference) to both get a swatch. */
const SWATCH_MIN_DISTANCE = 120

/** The most common distinct colours in the photo. Throws if the image can't be read. */
function swatchesOf(img: HTMLImageElement): string[] {
  const w = 48
  const h = 64
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data
  const counts = new Map<string, number>()
  for (let i = 0; i < data.length; i += 4) {
    const key = `${data[i] >> 5},${data[i + 1] >> 5},${data[i + 2] >> 5}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const picked: number[][] = []
  for (const [key] of [...counts].sort((a, b) => b[1] - a[1])) {
    const rgb = key.split(',').map((v) => Number(v) * 32 + 16)
    const distinct = picked.every((q) => Math.abs(q[0] - rgb[0]) + Math.abs(q[1] - rgb[1]) + Math.abs(q[2] - rgb[2]) > SWATCH_MIN_DISTANCE)
    if (distinct) picked.push(rgb)
    if (picked.length === SWATCH_COUNT) break
  }
  return picked.map((rgb) => `rgb(${rgb.join(',')})`)
}

interface EditSheetProps {
  photo: HalloweenPhoto
  spotName: string
  /** San Francisco's current weather; left off the card without it. */
  weather: Weather | null
  onClose: () => void
}

/** A photo opened from the feed, laid out as an "edit": date, spot, name, photo, song and its colours. */
export function EditSheet({ photo, spotName, weather, onClose }: EditSheetProps) {
  const [swatches, setSwatches] = useState<string[]>([])
  /** Reading the photo's colours needs a cross-origin load; if that fails, show the photo without them. */
  const [plainLoad, setPlainLoad] = useState(false)
  const [liked, setLiked] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => setLiked(loadLikes().includes(photo.id)), [photo.id])

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [copied])

  const name = nameOf(photo)
  const song = useMemo(() => songFor(photo.id), [photo.id])
  const taken = new Date(photo.created_at)

  const toggleLike = () => {
    const others = loadLikes().filter((id) => id !== photo.id)
    saveLikes(liked ? others : [...others, photo.id])
    setLiked(!liked)
  }

  const share = async () => {
    const data = { title: `${name} at ${spotName}`, url: window.location.href }
    try {
      if (navigator.share) {
        await navigator.share(data)
      } else {
        await navigator.clipboard.writeText(data.url)
        setCopied(true)
      }
    } catch {
      // The visitor closed the share menu, or the browser refused: nothing to do.
    }
  }

  return (
    <div className={styles.edit} role="dialog" aria-modal="true" aria-label={`Photo by ${name}`}>
      <div className={styles.editIn}>
        <div className={styles.editBar}>
          <button className={styles.editClose} aria-label="Close" onClick={onClose} autoFocus>
            <CloseIcon />
          </button>
        </div>

        <article className={styles.editCard}>
          <div className={styles.editTop}>
            <span>
              {weekdayFormat.format(taken)}
              <br />
              {dayFormat.format(taken)}
            </span>
            <span className={styles.editKicker}>{spotName}</span>
            <span className={styles.editTopRight}>
              {weather && (
                <>
                  {weather.tempF}°F
                  <br />
                  {weather.summary}
                </>
              )}
            </span>
          </div>
          <h2 className={styles.editName}>{name}</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={plainLoad ? 'plain' : 'cors'}
            className={styles.editPhoto}
            src={photo.image_url}
            alt={`Photo by ${name} at ${spotName}`}
            crossOrigin={plainLoad ? undefined : 'anonymous'}
            onLoad={(e) => {
              if (plainLoad) return
              try {
                setSwatches(swatchesOf(e.currentTarget))
              } catch {
                setSwatches([])
              }
            }}
            onError={() => setPlainLoad(true)}
          />
          <p className={styles.editSong}>
            <span className={styles.editNote} aria-hidden="true">♪</span>
            “{song.title}” <span className={styles.editBy}>· {song.artist}</span>
          </p>
          <div className={styles.editSwatches} aria-hidden="true">
            {swatches.map((color) => (
              <i key={color} style={{ background: color }} />
            ))}
          </div>
        </article>

        <div className={styles.editActions}>
          <button
            className={`${styles.editHeart} ${liked ? styles.editHeartOn : ''}`}
            aria-label="Like"
            aria-pressed={liked}
            onClick={toggleLike}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </button>
          <button className={styles.editShare} aria-label="Share" onClick={share}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span role="status">{copied ? 'Link copied' : ''}</span>
          </button>
          <a className={styles.editSeeIn} href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
            See in Lookbook
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>

        <div className={styles.editPromo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.editAppIcon} src="/icon.png" alt="" width={76} height={76} />
          <div className={styles.editPromoText}>
            <b>Keep the night going in Lookbook.</b>
            <span>Your photos, songs, and places — all in one app.</span>
          </div>
          <a className={styles.editDownload} href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9.5 4.5 4.5 13M14.5 4.5l5 8.5M3 13h18M6.5 13l-2.5 6M17.5 13l2.5 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            Download
          </a>
        </div>
      </div>
    </div>
  )
}
