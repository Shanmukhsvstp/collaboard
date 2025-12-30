"use client";
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import "./dashboard.css";
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabaseClient';
import { SyncLoader } from 'react-spinners'; 
import { createBoard } from '../lib/createBoard';
import { useRef } from 'react';


export default function DashboardLayout({ children }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('light');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true)
const profileRef = useRef(null);

const [showCreateBoard, setShowCreateBoard] = useState(false);

  const [color, setColor] = useState('');


  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    const updateColor = (e) => {
      if (e.matches) { 
        setColor('#B3D9FF');
      } else { 
        setColor('#1979E6');
      }
    };
 

    updateColor(prefersDark);

    prefersDark.addEventListener('change', updateColor);

    return () => prefersDark.removeEventListener('change', updateColor);
  }, []);

  const [user, setUser] = useState(null)
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setCurrentTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    const savedSidebarState = localStorage.getItem('sidebarCollapsed');
    if (savedSidebarState) {
      setSidebarCollapsed(savedSidebarState === 'true');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setCurrentTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const toggleMobileNav = () => {
    setMobileNavOpen(!mobileNavOpen);
  };

  const closeMobileNav = () => {
    setMobileNavOpen(false);
  };

  const toggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', newState.toString());
  };

  const toggleDropdown = (e) => {
    setDropdownOpen(!dropdownOpen);
  };

  const closeDropdown = () => {
    setDropdownOpen(false);
  };
useEffect(() => {
  const handleClickOutside = (e) => {
    if (profileRef.current && !profileRef.current.contains(e.target)) {
      setDropdownOpen(false);
    }
  };

  document.addEventListener('pointerdown', handleClickOutside); 
  return () => document.removeEventListener('pointerdown', handleClickOutside);
}, []);


const handleLogout = async () => {
  closeDropdown(); // Close dropdown before logout
  setLoading(true);
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Logout error:', error.message);
      return;
    }
    router.replace('/login'); // Redirect to login
  } catch (err) {
    console.error('Unexpected error during logout:', err);
  }
};

const handleCreate = async () => {
  setLoading(true);
  try {
    const boardId = await createBoard(); // no title passed
    router.push(`/editor/boards/${boardId}`);
  } catch (err) {
    console.error('Failed to create board:', err);
  } finally {
    setLoading(false);
  }
};


  const navItems = [
    {
      href: "/dashboard", label: "Home", icon: (
        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9,22 9,12 15,12 15,22"></polyline>
        </svg>
      )
    },
    {
      href: "/dashboard/boards", label: "My Boards", icon: (
        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect width="7" height="18" x="3" y="3" rx="1"></rect>
          <rect width="7" height="7" x="14" y="3" rx="1"></rect>
          <rect width="7" height="7" x="14" y="14" rx="1"></rect>
        </svg>
      )
    },
    {
      href: "/dashboard/account", label: "My Account", icon: (
        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      )
    }
  ];

    useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (e) => {
      document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    };

    // Initial check
    applyTheme(prefersDark);

    // Watch for changes
    prefersDark.addEventListener('change', applyTheme);

    return () => {
      prefersDark.removeEventListener('change', applyTheme);
    };
  }, []);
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
  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <SyncLoader color={color} className="text-foreground mt-4" />
      </div>
    </div>
  )

  return (
    <div className="dashboard-container">
      <header className="mobile-header">
        <div className="mobile-header-content">
          <div className="mobile-header-left">
            <button style={{cursor: 'pointer'}} className="btn-ghost" onClick={toggleMobileNav}>
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <h1 className="mobile-header-title">Dashboard</h1>
          </div>
          <div className="mobile-header-right">
            <button className="btn-ghost" onClick={toggleTheme}>
              <svg className="icon theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {currentTheme === 'dark' ? (
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                ) : (
                  <>
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                  </>
                )}
              </svg>
            </button>
            <img
              src={user?.user_metadata?.avatar_url}
              alt="Profile"
              className="user-avatar"
              onClick={toggleDropdown}
            />
          </div>
        </div>
      </header>

      {mobileNavOpen && (
        <div className="overlay" onClick={closeMobileNav}></div>
      )}

      <aside className={`sidebar ${mobileNavOpen ? 'mobile-open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-inner">
          <div className="sidebar-header">
            <div className="sidebar-header-top">
              <button className="btn-ghost mobile-only" onClick={closeMobileNav}>
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
              <button className="btn-ghost desktop-only" onClick={toggleSidebar}>
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  {sidebarCollapsed ? (
                    <polyline points="9,18 15,12 9,6"></polyline>
                  ) : (
                    <polyline points="15,18 9,12 15,6"></polyline>
                  )}
                </svg>
              </button>
            </div>

            <div className="sidebar-header-main">
              {!sidebarCollapsed && (
                <>
                  <h2 className="sidebar-title">Dashboard</h2>
                </>
              )}
            </div>
          </div>

          <div className="create-board-section">
            <button 
              className="create-board-button"  
              onClick={handleCreate}
              disabled={showCreateBoard}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              {!sidebarCollapsed && (
                <span>{showCreateBoard ? 'Creating...' : 'Create Board'}</span>
              )}
            </button>
          </div>
          <div className='divider' />
          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${pathname === item.href ? 'active' : ''}`}
                onClick={closeMobileNav}
              >
                {item.icon}
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            ))}
          </nav>
          <div className="sidebar-footer">
            <button className="btn-ghost theme-toggle" onClick={toggleTheme}>
              <svg className="icon theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {currentTheme === 'dark' ? (
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                ) : (
                  <>
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                  </>
                )}
              </svg>
              {!sidebarCollapsed && <span>{currentTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>}
            </button>

<div className="user-profile" ref={profileRef}>
  <button className="user-profile-button" onClick={toggleDropdown}>
    <img
      src={user.user_metadata?.avatar_url}
      alt="Profile"
      className="user-avatar"
    />
    {!sidebarCollapsed && (
      <>
        <div className="user-info">
          <div className="user-name">{user.user_metadata?.full_name}</div>  
          <div className="user-email">{user?.email}</div>
        </div>
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6,9 12,15 18,9"></polyline>
        </svg>
      </>
    )}
  </button>


  {dropdownOpen && (
    <div className={`dropdown ${sidebarCollapsed ? 'collapsed-dropdown' : ''}`}>
      <button className="dropdown-item" onClick={() => handleLogout()}>
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16,17 21,12 16,7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
        Sign out
      </button>
    </div>
  )}
</div>

          </div>
        </div>
      </aside>

      <main className={`main-content ${sidebarCollapsed ? 'collapsed' : ''} ${mobileNavOpen ? 'mobile-pushed' : ''}`}>
        {children}
      </main>
    </div>
  );
}