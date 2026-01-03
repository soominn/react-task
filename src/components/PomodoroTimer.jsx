import { useState, useEffect, useRef } from 'react'
import './PomodoroTimer.css'

function PomodoroTimer() {
  const [minutes, setMinutes] = useState(25)
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [sessionType, setSessionType] = useState('work') // 'work', 'shortBreak', 'longBreak'
  const [sessionCount, setSessionCount] = useState(0)
  const intervalRef = useRef(null)
  const sessionTypeRef = useRef('work')
  const sessionCountRef = useRef(0)

  const WORK_TIME = 25
  const SHORT_BREAK = 5
  const LONG_BREAK = 15

  // ref 동기화
  useEffect(() => {
    sessionTypeRef.current = sessionType
  }, [sessionType])

  useEffect(() => {
    sessionCountRef.current = sessionCount
  }, [sessionCount])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prevSeconds) => {
          if (prevSeconds > 0) {
            return prevSeconds - 1
          } else {
            setMinutes((prevMinutes) => {
              if (prevMinutes > 0) {
                return prevMinutes - 1
              } else {
                // 타이머 완료 처리
                setIsRunning(false)
                playNotificationSound()
                
                const currentType = sessionTypeRef.current
                const currentCount = sessionCountRef.current
                
                if (currentType === 'work') {
                  const newCount = currentCount + 1
                  setSessionCount(newCount)
                  
                  if (newCount % 4 === 0) {
                    setSessionType('longBreak')
                    setMinutes(LONG_BREAK)
                    setSeconds(0)
                    alert('🎉 작업 세션 완료! 긴 휴식 시간입니다.')
                  } else {
                    setSessionType('shortBreak')
                    setMinutes(SHORT_BREAK)
                    setSeconds(0)
                    alert('✅ 작업 세션 완료! 짧은 휴식 시간입니다.')
                  }
                } else {
                  setSessionType('work')
                  setMinutes(WORK_TIME)
                  setSeconds(0)
                  alert('⏰ 휴식 시간 종료! 다시 작업을 시작하세요.')
                }
                return 0
              }
            })
            return 59
          }
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }

    return () => clearInterval(intervalRef.current)
  }, [isRunning])

  const handleTimerComplete = () => {
    setIsRunning(false)
    playNotificationSound()
    
    if (sessionType === 'work') {
      const newCount = sessionCount + 1
      setSessionCount(newCount)
      
      if (newCount % 4 === 0) {
        setSessionType('longBreak')
        setMinutes(LONG_BREAK)
        setSeconds(0)
        alert('🎉 작업 세션 완료! 긴 휴식 시간입니다.')
      } else {
        setSessionType('shortBreak')
        setMinutes(SHORT_BREAK)
        setSeconds(0)
        alert('✅ 작업 세션 완료! 짧은 휴식 시간입니다.')
      }
    } else {
      setSessionType('work')
      setMinutes(WORK_TIME)
      setSeconds(0)
      alert('⏰ 휴식 시간 종료! 다시 작업을 시작하세요.')
    }
  }

  const playNotificationSound = () => {
    // 간단한 비프음 시뮬레이션 (브라우저 API 사용)
    const audioContext = new (window.AudioContext || window.webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = 800
    oscillator.type = 'sine'

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  }

  const handleStart = () => {
    setIsRunning(true)
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleReset = () => {
    setIsRunning(false)
    if (sessionType === 'work') {
      setMinutes(WORK_TIME)
    } else if (sessionType === 'shortBreak') {
      setMinutes(SHORT_BREAK)
    } else {
      setMinutes(LONG_BREAK)
    }
    setSeconds(0)
  }

  const handleSkip = () => {
    handleTimerComplete()
  }

  const formatTime = (min, sec) => {
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const getSessionLabel = () => {
    if (sessionType === 'work') return '작업 시간'
    if (sessionType === 'shortBreak') return '짧은 휴식'
    return '긴 휴식'
  }

  const getProgress = () => {
    let totalSeconds
    if (sessionType === 'work') {
      totalSeconds = WORK_TIME * 60
    } else if (sessionType === 'shortBreak') {
      totalSeconds = SHORT_BREAK * 60
    } else {
      totalSeconds = LONG_BREAK * 60
    }
    const currentTotal = minutes * 60 + seconds
    const remaining = totalSeconds - currentTotal
    return (remaining / totalSeconds) * 100
  }

  return (
    <div className="pomodoro-container">
      <div className="pomodoro-header">
        <h2>{getSessionLabel()}</h2>
        <p className="session-count">완료된 세션: {sessionCount}개</p>
      </div>

      <div className="timer-circle">
        <svg className="timer-svg" viewBox="0 0 200 200">
          <circle
            className="timer-circle-bg"
            cx="100"
            cy="100"
            r="90"
          />
          <circle
            className="timer-circle-progress"
            cx="100"
            cy="100"
            r="90"
            style={{
              strokeDasharray: `${2 * Math.PI * 90}`,
              strokeDashoffset: `${2 * Math.PI * 90 * (1 - getProgress() / 100)}`,
            }}
          />
        </svg>
        <div className="timer-display">
          <div className="timer-time">{formatTime(minutes, seconds)}</div>
          <div className="timer-label">{getSessionLabel()}</div>
        </div>
      </div>

      <div className="timer-controls">
        {!isRunning ? (
          <button className="control-button start-button" onClick={handleStart}>
            ▶ 시작
          </button>
        ) : (
          <button className="control-button pause-button" onClick={handlePause}>
            ⏸ 일시정지
          </button>
        )}
        <button className="control-button reset-button" onClick={handleReset}>
          ⏹ 재설정
        </button>
        <button className="control-button skip-button" onClick={handleSkip}>
          ⏭ 건너뛰기
        </button>
      </div>

      <div className="timer-info">
        <div className="info-card">
          <div className="info-label">다음 세션</div>
          <div className="info-value">
            {sessionType === 'work'
              ? sessionCount % 4 === 3
                ? '긴 휴식 (15분)'
                : '짧은 휴식 (5분)'
              : '작업 시간 (25분)'}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PomodoroTimer

