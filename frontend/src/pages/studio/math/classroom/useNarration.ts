import { sceneIndexAt } from '../mathAudioTimeline'
import { useEffect, useRef, useState } from 'react'
import { scriptKey } from './narration'
import voices from './voices.json'
import proofVoices from './proofVoices.json'

const recordings: Record<string, (string | number)[]> = {...voices,...proofVoices}

export function useNarration(id: string, lines: string[], onStep: (step: number, milliseconds?:number) => void) {
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState('')
  const audio = useRef<HTMLAudioElement | null>(null)
  const utterance = useRef<SpeechSynthesisUtterance | null>(null)
  const current = useRef(0)
  const rate = useRef(speed)
  const silent = useRef(muted)

  function clear() {
    const player = audio.current
    audio.current = null
    if (player) {
      player.ontimeupdate = player.onended = player.onerror = null
      player.pause()
      player.removeAttribute('src')
      player.load()
    }
    if (utterance.current) {
      utterance.current = null
      window.speechSynthesis.cancel()
    }
  }
  useEffect(() => clear, [])

  function stop() {
    clear()
    setPlaying(false)
    setPaused(false)
    setError('')
  }

  function select(i: number, milliseconds?:number) {
    current.current = i
    onStep(i,milliseconds)
  }

  // 分册英语的例句和讲解分开朗读，同一步内切换语言。
  function speak(i: number, part = 0) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      stop()
      setError('设备没有朗读功能，请使用支持中文朗读的浏览器。')
      return
    }
    const parts = lines[i].split('\n').filter(s => s.trim())
    const speech = new SpeechSynthesisUtterance(parts[part])
    utterance.current = speech
    speech.lang = /[a-z]/i.test(speech.text) && !/\p{Script=Han}/u.test(speech.text) ? 'en-US' : 'zh-CN'
    const local = window.speechSynthesis.getVoices().find(v => v.localService && v.lang.replace('_','-').toLowerCase() === speech.lang.toLowerCase())
    if (local) speech.voice = local
    speech.rate = rate.current
    speech.volume = silent.current ? 0 : 1
    speech.onend = () => {
      if (utterance.current !== speech) return
      utterance.current = null
      if (part + 1 < parts.length) speak(i, part + 1)
      else if (i === 2) stop()
      else { select(i + 1); speak(i + 1) }
    }
    speech.onerror = () => {
      if (utterance.current !== speech) return
      stop()
      setError('无法播放讲解，请检查设备的语音包和声音权限。')
    }
    window.speechSynthesis.speak(speech)
  }

  function play(restart = false) {
    const resume = paused && !restart
    if (!resume) { stop(); select(0) }
    setPlaying(true)
    setPaused(false)
    const [key, second, third] = recordings[id] ?? []
    if (key !== scriptKey(lines) || typeof second !== 'number' || typeof third !== 'number') {
      speak(current.current)
      return
    }
    const player = audio.current ?? new Audio('/classroom-audio/' + id + '-' + key + '.mp3')
    audio.current = player
    player.playbackRate = rate.current
    player.muted = silent.current
    const starts=[0,second,third]
    player.ontimeupdate = () => {
      const i = sceneIndexAt(starts,player.currentTime)
      if (i !== current.current) select(i,i===1 ? (third-player.currentTime)*1000 : undefined)
    }
    player.onended = stop
    const fallback = () => {
      if (audio.current !== player) return
      clear()
      speak(current.current)
    }
    player.onerror = fallback
    player.play().catch(e => {
      if (e.name !== 'AbortError') fallback()
    })
  }

  function pause() {
    if (audio.current) audio.current.pause()
    else clear()
    setPlaying(false)
    setPaused(true)
  }

  function adjust(value: number, mute: boolean) {
    rate.current = value
    silent.current = mute
    setSpeed(value)
    setMuted(mute)
    if (audio.current) {
      audio.current.playbackRate = value
      audio.current.muted = mute
    } else if (utterance.current) {
      clear()
      speak(current.current)
    }
  }
  return { playing, paused, speed, muted, error, play, pause, stop, adjust }
}
