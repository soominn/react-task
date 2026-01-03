import { useState } from 'react'
import PomodoroTimer from './components/PomodoroTimer'
import MemoApp from './components/MemoApp'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('pomodoro')

  return (
    <div className="app">
      <div className="app-container">
        <header className="app-header">
          <h1>POMODORO.EXE</h1>
          <div className="window-controls">
            <div className="window-control close"></div>
          </div>
        </header>
        
        <nav className="tab-navigation">
          <button
            className={`tab-button ${activeTab === 'pomodoro' ? 'active' : ''}`}
            onClick={() => setActiveTab('pomodoro')}
          >
            🍅 뽀모도로 타이머
          </button>
          <button
            className={`tab-button ${activeTab === 'memo' ? 'active' : ''}`}
            onClick={() => setActiveTab('memo')}
          >
            📝 메모장
          </button>
        </nav>

        <main className="app-content">
          {activeTab === 'pomodoro' && <PomodoroTimer />}
          {activeTab === 'memo' && <MemoApp />}
        </main>
      </div>
    </div>
  )
}

export default App

