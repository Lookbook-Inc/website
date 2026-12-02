/**
 * PLACEHOLDER songs for the photo "edit" view.
 *
 * Photos have no song in the backend yet, so each one is given a song from this list, picked
 * from its id so the same photo always shows the same song. Replace `songFor` with the real
 * field once the backend returns one.
 */

export interface Song {
  title: string
  artist: string
}

const SONGS: Song[] = [
  { title: 'Thriller', artist: 'Michael Jackson' },
  { title: 'Monster Mash', artist: 'Bobby Pickett' },
  { title: 'Somebody’s Watching Me', artist: 'Rockwell' },
  { title: 'Spooky Scary Skeletons', artist: 'Andrew Gold' },
  { title: 'Espresso', artist: 'Sabrina Carpenter' },
  { title: 'Ghostbusters', artist: 'Ray Parker Jr.' },
  { title: 'Superstition', artist: 'Stevie Wonder' },
  { title: 'I Put a Spell on You', artist: 'Nina Simone' },
  { title: 'Psycho Killer', artist: 'Talking Heads' },
  { title: 'Disturbia', artist: 'Rihanna' },
]

export function songFor(photoId: string): Song {
  let hash = 0
  for (let i = 0; i < photoId.length; i++) hash = (hash * 31 + photoId.charCodeAt(i)) >>> 0
  return SONGS[hash % SONGS.length]
}
