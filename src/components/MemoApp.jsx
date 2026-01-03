import { useState, useEffect } from 'react'
import './MemoApp.css'

function MemoApp() {
  const [memos, setMemos] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [showForm, setShowForm] = useState(false)

  // 로컬 스토리지에서 메모 불러오기
  useEffect(() => {
    const savedMemos = localStorage.getItem('pomodoro-memos')
    if (savedMemos) {
      try {
        setMemos(JSON.parse(savedMemos))
      } catch (error) {
        console.error('메모 로드 실패:', error)
      }
    }
  }, [])

  // 메모 저장
  const saveMemos = (updatedMemos) => {
    localStorage.setItem('pomodoro-memos', JSON.stringify(updatedMemos))
    setMemos(updatedMemos)
  }

  // 새 메모 추가
  const handleAddMemo = () => {
    if (newTitle.trim() || newContent.trim()) {
      const newMemo = {
        id: Date.now(),
        title: newTitle.trim() || '제목 없음',
        content: newContent.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      const updatedMemos = [newMemo, ...memos]
      saveMemos(updatedMemos)
      setNewTitle('')
      setNewContent('')
      setShowForm(false)
    }
  }

  // 메모 삭제
  const handleDeleteMemo = (id) => {
    if (window.confirm('이 메모를 삭제하시겠습니까?')) {
      const updatedMemos = memos.filter((memo) => memo.id !== id)
      saveMemos(updatedMemos)
      if (editingId === id) {
        setEditingId(null)
      }
    }
  }

  // 편집 모드 시작
  const handleStartEdit = (memo) => {
    setEditingId(memo.id)
    setEditTitle(memo.title)
    setEditContent(memo.content)
  }

  // 편집 취소
  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
    setEditContent('')
  }

  // 메모 수정 저장
  const handleSaveEdit = () => {
    if (editTitle.trim() || editContent.trim()) {
      const updatedMemos = memos.map((memo) =>
        memo.id === editingId
          ? {
              ...memo,
              title: editTitle.trim() || '제목 없음',
              content: editContent.trim(),
              updatedAt: new Date().toISOString(),
            }
          : memo
      )
      saveMemos(updatedMemos)
      setEditingId(null)
      setEditTitle('')
      setEditContent('')
    }
  }

  // 날짜 포맷팅
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return '방금 전'
    if (minutes < 60) return `${minutes}분 전`
    if (hours < 24) return `${hours}시간 전`
    if (days < 7) return `${days}일 전`
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <div className="memo-container">
      <div className="memo-header">
        <h2>내 메모</h2>
        <button
          className="add-memo-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ 취소' : '+ 새 메모'}
        </button>
      </div>

      {showForm && (
        <div className="memo-form">
          <input
            type="text"
            className="memo-input-title"
            placeholder="제목을 입력하세요..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <textarea
            className="memo-textarea"
            placeholder="메모 내용을 입력하세요..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows="5"
          />
          <button className="save-button" onClick={handleAddMemo}>
            저장
          </button>
        </div>
      )}

      <div className="memo-list">
        {memos.length === 0 ? (
          <div className="empty-state">
            <p>📝 메모가 없습니다</p>
            <p className="empty-hint">새 메모를 추가해보세요!</p>
          </div>
        ) : (
          memos.map((memo) => (
            <div key={memo.id} className="memo-item">
              {editingId === memo.id ? (
                <div className="memo-edit-form">
                  <input
                    type="text"
                    className="memo-input-title"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                  <textarea
                    className="memo-textarea"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows="5"
                  />
                  <div className="edit-buttons">
                    <button className="save-button" onClick={handleSaveEdit}>
                      저장
                    </button>
                    <button
                      className="cancel-button"
                      onClick={handleCancelEdit}
                    >
                      취소
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="memo-item-header">
                    <h3 className="memo-title">{memo.title}</h3>
                    <div className="memo-actions">
                      <button
                        className="action-button edit-button"
                        onClick={() => handleStartEdit(memo)}
                      >
                        ✏️ 수정
                      </button>
                      <button
                        className="action-button delete-button"
                        onClick={() => handleDeleteMemo(memo.id)}
                      >
                        🗑️ 삭제
                      </button>
                    </div>
                  </div>
                  {memo.content && (
                    <p className="memo-content">{memo.content}</p>
                  )}
                  <div className="memo-footer">
                    <span className="memo-date">
                      {formatDate(memo.updatedAt)}
                    </span>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default MemoApp

