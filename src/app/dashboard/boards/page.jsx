'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { FaTrash } from 'react-icons/fa';
import { SyncLoader } from 'react-spinners';

const PAGE_SIZE = 6;

export default function BoardsPage() {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [user, setUser] = useState(null);
  const [boardToDelete, setBoardToDelete] = useState(null); // for confirmation
  const router = useRouter();
  
  const [color, setColor] = useState('');
      useEffect(()=>{ 
   document.title = "My Boards | Collaboard"; 
    }, []);
    useEffect(() => {
    // Detect system dark mode
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    const updateColor = (e) => {
      if (e.matches) {
        setColor('#1979E6');
      } else {
        setColor('#092B52');
      }
    };

    updateColor(prefersDark);

    prefersDark.addEventListener('change', updateColor);

    return () => prefersDark.removeEventListener('change', updateColor);
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: userData, error } = await supabase.auth.getUser();
      if (error || !userData?.user) {
        console.error('User not logged in');
        return;
      }
      setUser(userData.user);
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (user) fetchBoards(1, user.id);
  }, [user]);

  const fetchBoards = async (pageNumber, userId) => {
    setLoading(true);
    const from = (pageNumber - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data, error } = await supabase
      .from('boards')
      .select('id, title, updated_at, created_by')
      .eq('created_by', userId)
      .order('updated_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching boards:', error);
      setLoading(false);
      return;
    }

    setBoards((prev) => {
      const ids = new Set(prev.map((b) => b.id));
      const newBoards = data.filter((b) => !ids.has(b.id));
      return [...prev, ...newBoards];
    });

    setHasMore(data.length === PAGE_SIZE);
    setPage(pageNumber);
    setLoading(false);
  };

  const handleLoadMore = () => {
    if (user) fetchBoards(page + 1, user.id);
  };

  const openBoard = (id) => router.push(`/editor/boards/${id}`);

  const confirmDeleteBoard = (board) => setBoardToDelete(board);

  const deleteBoard = async () => {
    if (!boardToDelete) return;
    const { error } = await supabase.from('boards').delete().eq('id', boardToDelete.id);
    if (error) {
      console.error('Failed to delete board:', error);
    } else {
      setBoards((prev) => prev.filter((b) => b.id !== boardToDelete.id));
    }
    setBoardToDelete(null);
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <div style={{
          padding: '2rem',
          background: 'var(--background)',
          color: 'var(--text-primary)',
          minHeight: '100vh'
        }}>
          <h1 style={{
            fontSize: '1.5rem',
            fontWeight: '600',
            marginBottom: '1.5rem'
          }}>Your Boards</h1>

          {boards.length === 0 && !loading && (
            <p style={{ color: 'var(--text-secondary)' }}>No boards created yet.</p>
          )}

          <div className="boards-list" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.25rem'
          }}>
            {boards.map((board) => (
              <div
                key={board.id}
                className="board-card"
                style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  background: 'var(--surface)',
                  boxShadow: `0 4px 8px var(--shadow)`,
                  cursor: 'pointer',
                  border: `1px solid var(--border)`,
                  transition: 'background 0.2s',
                  position: 'relative'
                }}
                onClick={() => openBoard(board.id)}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--hover)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'var(--surface)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.5rem', fontSize: '1.05rem' }}>
                    {board.title || 'Untitled Board'}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmDeleteBoard(board);
                    }}
                    style={{
                      color: 'var(--text-secondary)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1rem'
                    }}
                    title="Delete board"
                  >
                    <FaTrash size={16} />
                  </button>
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Updated: {new Date(board.updated_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {hasMore && (
            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
              <button
                onClick={handleLoadMore}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: 'var(--primary)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  transition: 'background 0.2s'
                }}
              >
                Load More
              </button>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center h-screen">
              <div className="text-center">
                <SyncLoader color={color} className="text-foreground mt-4" />
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {boardToDelete && (
            <div style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border)',
              backdropFilter: 'blur(15px)',
              padding: '2rem',
              borderRadius: '12px',
              boxShadow: '0 8px 24px var(--shadow)',
              zIndex: 1000,
              color: 'var(--text-primary)',
              maxWidth: '400px',
              width: '90%',
              textAlign: 'center'
            }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Delete Board?</h2>
              <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                Are you sure you want to delete <strong>{boardToDelete.title || "Untitled Board"}</strong>?
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button
                  onClick={deleteBoard}
                  style={{
                    background: 'red',
                    color: '#fff',
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Yes, Delete
                </button>
                <button
                  onClick={() => setBoardToDelete(null)}
                  style={{
                    background: 'var(--border)',
                    color: 'var(--text-primary)',
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
