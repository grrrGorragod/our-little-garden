import { useEffect, useRef, useState } from 'react'
import './MusicPlayer.css'

// ไฟล์เพลงอยู่ที่ public/music/ (อยากเปลี่ยนเพลง ให้แทนที่ไฟล์นี้ หรือแก้ชื่อตรงนี้)
const MUSIC_SRC = '/music/garden-theme.mp3'
const VOLUME = 0.35
const MUTE_KEY = 'garden-music-muted'

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

function saveMuted(muted: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // เบราว์เซอร์ไม่ให้จำค่า ก็ข้ามไป ไม่กระทบการเล่นเพลง
  }
}

function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  // เบราว์เซอร์ไม่ยอมให้เพลงดังเองก่อนมีการแตะหน้าเว็บ
  // เลยเริ่มเล่นตอนแตะหรือกดปุ่มอะไรก็ได้เป็นครั้งแรก (ถ้าไม่เคยกดปิดเพลงไว้)
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = VOLUME
    if (readMuted()) return

    const removeListeners = () => {
      window.removeEventListener('pointerdown', startOnFirstTouch)
      window.removeEventListener('keydown', startOnFirstTouch)
    }

    function startOnFirstTouch(event: Event) {
      // ถ้าแตะที่ปุ่มเพลงเอง ให้ปุ่มจัดการเอง ไม่งั้นจะเปิดแล้วปิดทันที
      if (
        event.target instanceof Element &&
        event.target.closest('.music-player')
      ) {
        return
      }

      audio?.play().then(removeListeners, () => {})
    }

    window.addEventListener('pointerdown', startOnFirstTouch)
    window.addEventListener('keydown', startOnFirstTouch)

    return removeListeners
  }, [])

  function toggleMusic() {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      saveMuted(false)
      audio.play().catch(() => {})
    } else {
      saveMuted(true)
      audio.pause()
    }
  }

  return (
    <div className="music-player">
      <audio
        ref={audioRef}
        src={MUSIC_SRC}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className={`music-button${playing ? ' is-playing' : ''}`}
        onClick={toggleMusic}
        aria-pressed={playing}
        aria-label={playing ? 'ปิดเพลง' : 'เปิดเพลง'}
        title={playing ? 'ปิดเพลง' : 'เปิดเพลง'}
      >
        <span aria-hidden="true">{playing ? '🎶' : '🔇'}</span>
      </button>
    </div>
  )
}

export default MusicPlayer
