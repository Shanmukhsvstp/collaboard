'use client'
import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { SyncLoader } from 'react-spinners'
import './dashboard-main.css'
import { createBoard } from '../lib/createBoard'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const [color, setColor] = useState('')
  const [boards, setBoards] = useState([])
    useEffect(()=>{ 
 document.title = "Home | Collaboard"; 
  }, []);
  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)')
    const updateColor = (e) => {
      if (e.matches) { 
        setColor('#B3D9FF');
      } else { 
        setColor('#1979E6');
      }
    };
 
    updateColor(prefersDark)
    prefersDark.addEventListener('change', updateColor)
    return () => prefersDark.removeEventListener('change', updateColor)
  }, [])

  useEffect(() => {
    const fetchBoards = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const user = userData?.user

      if (!user) {
        setBoards([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('boards')
        .select('id, title, updated_at')
        .eq('created_by', user.id)
        .order('updated_at', { ascending: false })
        .limit(3)

      if (error) {
        console.error('Error fetching boards:', error)
        setBoards([])
      } else {
        setBoards(data)
      }

      setLoading(false)
    }

    fetchBoards()
  }, [])
const handleCreate = async () => {
  setLoading(true);
  try {
    const boardId = await createBoard();  
    router.push(`/editor/boards/${boardId}`);
  } catch (err) {
    console.error('Failed to create board:', err);
  } finally {
    setLoading(false);
  }
};

  const handleOpenBoard = (id) => {
    router.push(`/editor/boards/${id}`)
  }
  useEffect(() => {
    const checkUser = async () => {
      const { data, error } = await supabase.auth.getUser()
      if (data?.user) {
        setUser(data.user)
      } else {
        router.replace('/login')
      }
      setLoading(false)
    }
    checkUser()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.replace('/login')
  }

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <SyncLoader color={color} className="text-foreground mt-4" />
      </div>
    </div>
  )

  return (
    <div className="main-content">
      <div className="page-header">
        <h1 className="page-title">Welcome back, {user.user_metadata?.full_name}!</h1>
        <p className="page-subtitle">Here's what's happening with your projects today.</p>
      </div>

      <div className="stats-grid">
        <div className="card">
          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Boards</h3>
              <p>{user.user_metadata?.board_count}</p>
            </div>
            <div className="stat-icon primary">
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="7" height="18" x="3" y="3" rx="1"></rect>
                <rect width="7" height="7" x="14" y="3" rx="1"></rect>
                <rect width="7" height="7" x="14" y="14" rx="1"></rect>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="boards-grid">
        
    <div className="boards-grid">
      <div className="card" style={{ gridColumn: 'span 2' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem', fontWeight: '600' }}>
          Recent Boards
        </h3>

        {loading ? (
          <p>Loading...</p>
        ) : boards.length === 0 ? (
          <p>No boards created yet.</p>
        ) : (
          boards.map((board) => (
            <div
              key={board.id}
              className="board-item cursor-pointer"
              onClick={() => handleOpenBoard(board.id)}
            >
              <div className="board-icon">
                <svg className="icon" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2">
                  <rect width="7" height="18" x="3" y="3" rx="1"></rect>
                  <rect width="7" height="7" x="14" y="3" rx="1"></rect>
                  <rect width="7" height="7" x="14" y="14" rx="1"></rect>
                </svg>
              </div>
              <div className="board-info">
                <div className="board-name">{board.title || 'Untitled Board'}</div>
                <div className="board-desc">Last updated: {new Date(board.updated_at).toLocaleString()}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem', fontWeight: '600' }}>Quick Actions</h3>
          <div className="actions-grid">
            <button className="action-btn primary" onClick={() => handleCreate()}>
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              <span>Create New Board</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}