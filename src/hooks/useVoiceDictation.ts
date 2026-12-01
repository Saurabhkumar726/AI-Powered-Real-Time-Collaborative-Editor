// src/hooks/useVoiceDictation.ts
'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

interface UseVoiceDictationOptions {
  onTranscript?: (text: string, isFinal: boolean) => void
  onError?: (error: string) => void
}

export function useVoiceDictation({ onTranscript, onError }: UseVoiceDictationOptions = {}) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [transcript, setTranscript] = useState('')

  const recognitionRef = useRef<any>(null)
  const isListeningRef = useRef(false)
  const shouldBeListeningRef = useRef(false)
  const onTranscriptRef = useRef(onTranscript)
  const onErrorRef = useRef(onError)

  // Keep callback refs fresh without causing recognition re-creation
  useEffect(() => {
    onTranscriptRef.current = onTranscript
    onErrorRef.current = onError
  }, [onTranscript, onError])

  // Sync ref with state
  useEffect(() => {
    isListeningRef.current = isListening
  }, [isListening])

  const createRecognition = useCallback(() => {
    if (typeof window === 'undefined') return null

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return null

    try {
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'
      recognition.maxAlternatives = 1

      recognition.onstart = () => {
        isListeningRef.current = true
        setIsListening(true)
      }

      recognition.onresult = (event: any) => {
        let currentTranscript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript
          currentTranscript += piece
          if (event.results[i].isFinal) {
            onTranscriptRef.current?.(piece, true)
          } else {
            onTranscriptRef.current?.(piece, false)
          }
        }
        setTranscript(currentTranscript)
      }

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error event:', event.error)
        if (event.error === 'no-speech') {
          // Benign error when user is temporarily silent; do not abort completely unless asked
          return
        }

        if (event.error !== 'aborted') {
          onErrorRef.current?.(event.error)
        }

        isListeningRef.current = false
        shouldBeListeningRef.current = false
        setIsListening(false)
      }

      recognition.onend = () => {
        // If user didn't intentionally stop and browser timed out after a pause, auto-restart
        if (shouldBeListeningRef.current) {
          try {
            recognition.start()
            return
          } catch (e) {
            // If restart fails, reset state cleanly
          }
        }
        isListeningRef.current = false
        shouldBeListeningRef.current = false
        setIsListening(false)
      }

      return recognition
    } catch (err) {
      console.error('Error instantiating SpeechRecognition:', err)
      return null
    }
  }, [])

  // Check support on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasSpeech =
        !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
      setIsSupported(hasSpeech)
    }

    return () => {
      shouldBeListeningRef.current = false
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {}
        recognitionRef.current = null
      }
    }
  }, [])

  const startListening = useCallback(() => {
    shouldBeListeningRef.current = true
    setTranscript('')

    // Ensure we have a fresh instance or active recognition
    if (!recognitionRef.current) {
      recognitionRef.current = createRecognition()
    }

    if (!recognitionRef.current) return

    try {
      recognitionRef.current.start()
      isListeningRef.current = true
      setIsListening(true)
    } catch (err: any) {
      // If recognition was already started or in an invalid state, abort and recreate
      try {
        recognitionRef.current.abort()
      } catch {}
      recognitionRef.current = createRecognition()
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start()
          isListeningRef.current = true
          setIsListening(true)
        } catch (retryErr) {
          console.error('Failed to start speech recognition on retry:', retryErr)
          shouldBeListeningRef.current = false
          isListeningRef.current = false
          setIsListening(false)
        }
      }
    }
  }, [createRecognition])

  const stopListening = useCallback(() => {
    shouldBeListeningRef.current = false
    isListeningRef.current = false
    setIsListening(false)

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        try {
          recognitionRef.current.abort()
        } catch {}
      }
      // Re-create next time for clean state
      recognitionRef.current = null
    }
  }, [])

  const toggleListening = useCallback(() => {
    if (isListeningRef.current || shouldBeListeningRef.current) {
      stopListening()
    } else {
      startListening()
    }
  }, [startListening, stopListening])

  return {
    isListening,
    isSupported,
    transcript,
    startListening,
    stopListening,
    toggleListening,
  }
}
