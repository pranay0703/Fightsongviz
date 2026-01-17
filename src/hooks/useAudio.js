import { useRef, useEffect, useCallback } from 'react'

/**
 * Web Audio API hook for dynamic audio processing
 * Supports Low Pass Filter for the "muffled tunnel" effect
 */
export function useAudio() {
  const audioContextRef = useRef(null)
  const sourceRef = useRef(null)
  const lowPassFilterRef = useRef(null)
  const gainNodeRef = useRef(null)
  const isPlayingRef = useRef(false)

  // Initialize audio context lazily (requires user interaction)
  const initAudioContext = useCallback(() => {
    if (audioContextRef.current) return audioContextRef.current

    const AudioContext = window.AudioContext || window.webkitAudioContext
    const ctx = new AudioContext()
    
    // Create nodes
    const lowPass = ctx.createBiquadFilter()
    lowPass.type = 'lowpass'
    lowPass.frequency.value = 20000 // Start fully open
    lowPass.Q.value = 1
    
    const gainNode = ctx.createGain()
    gainNode.gain.value = 0.7
    
    // Connect: source -> lowpass -> gain -> destination
    lowPass.connect(gainNode)
    gainNode.connect(ctx.destination)
    
    audioContextRef.current = ctx
    lowPassFilterRef.current = lowPass
    gainNodeRef.current = gainNode
    
    return ctx
  }, [])

  // Set low pass filter frequency (400Hz for muffled, 20000Hz for clear)
  const setLowPassFrequency = useCallback((frequency, rampTime = 0.5) => {
    if (!lowPassFilterRef.current || !audioContextRef.current) return
    
    const now = audioContextRef.current.currentTime
    lowPassFilterRef.current.frequency.cancelScheduledValues(now)
    lowPassFilterRef.current.frequency.setValueAtTime(
      lowPassFilterRef.current.frequency.value,
      now
    )
    lowPassFilterRef.current.frequency.linearRampToValueAtTime(
      Math.max(20, Math.min(20000, frequency)),
      now + rampTime
    )
  }, [])

  // Set volume
  const setVolume = useCallback((volume, rampTime = 0.1) => {
    if (!gainNodeRef.current || !audioContextRef.current) return
    
    const now = audioContextRef.current.currentTime
    gainNodeRef.current.gain.cancelScheduledValues(now)
    gainNodeRef.current.gain.setValueAtTime(gainNodeRef.current.gain.value, now)
    gainNodeRef.current.gain.linearRampToValueAtTime(
      Math.max(0, Math.min(1, volume)),
      now + rampTime
    )
  }, [])

  // Load and play audio from URL
  const loadAndPlay = useCallback(async (url, loop = true) => {
    const ctx = initAudioContext()
    
    // Resume context if suspended (autoplay policy)
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    
    // Stop existing source
    if (sourceRef.current && isPlayingRef.current) {
      sourceRef.current.stop()
      isPlayingRef.current = false
    }
    
    try {
      const response = await fetch(url)
      const arrayBuffer = await response.arrayBuffer()
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer)
      
      const source = ctx.createBufferSource()
      source.buffer = audioBuffer
      source.loop = loop
      source.connect(lowPassFilterRef.current)
      source.start()
      
      sourceRef.current = source
      isPlayingRef.current = true
      
      return source
    } catch (error) {
      console.error('Failed to load audio:', error)
      return null
    }
  }, [initAudioContext])

  // Stop playback
  const stop = useCallback(() => {
    if (sourceRef.current && isPlayingRef.current) {
      sourceRef.current.stop()
      isPlayingRef.current = false
    }
  }, [])

  // Pause/resume context
  const pause = useCallback(() => {
    if (audioContextRef.current && audioContextRef.current.state === 'running') {
      audioContextRef.current.suspend()
    }
  }, [])

  const resume = useCallback(async () => {
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume()
    }
  }, [])

  // Map scroll position to filter frequency
  // Zone 0 (tunnel): 400Hz (muffled)
  // Zone 1+ (field): 20000Hz (clear)
  const setFilterFromScroll = useCallback((scrollOffset) => {
    if (scrollOffset < 0.2) {
      // Tunnel zone - muffled
      const t = scrollOffset / 0.2
      const freq = 400 + t * 1000 // 400 -> 1400Hz
      setLowPassFrequency(freq, 0.1)
    } else if (scrollOffset < 0.4) {
      // Transition to clear
      const t = (scrollOffset - 0.2) / 0.2
      const freq = 1400 + t * 18600 // 1400 -> 20000Hz
      setLowPassFrequency(freq, 0.1)
    } else {
      // Clear audio
      setLowPassFrequency(20000, 0.1)
    }
  }, [setLowPassFrequency])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sourceRef.current && isPlayingRef.current) {
        sourceRef.current.stop()
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  return {
    initAudioContext,
    loadAndPlay,
    stop,
    pause,
    resume,
    setLowPassFrequency,
    setVolume,
    setFilterFromScroll,
    isPlaying: () => isPlayingRef.current,
  }
}

export default useAudio
