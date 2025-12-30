"use client";
import React, { useEffect, useState } from 'react'
import './login.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation'
import { supabase } from '../lib/supabaseClient';
import Head from 'next/head';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import ResetPassword from './ResetPassword'; 
import { FaTimes } from 'react-icons/fa';  // Add this import

export default function Login() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [forgotPassword, setForgotPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)
const [checkingUser, setCheckingUser] = useState(true);
  const [isClosing, setIsClosing] = useState(false);

useEffect(() => {
  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      router.push('/dashboard')
    } else {
      setCheckingUser(false)
    }
  }
  checkUser()
}, [router])


  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(`Login failed: ${error.message}`)
    } else {
      router.push('/dashboard')
    }

    setLoading(false)
  }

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
  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/auth/googleauth`,
      },
    })

    if (error) console.error('Google sign-in error:', error)
  }
  const handleCloseModal = () => {
    setIsClosing(true);
    setTimeout(() => {
      setForgotPassword(false);
      setIsClosing(false);
    }, 300); 
  };

    useEffect(()=>{ 
 document.title = "Login | Collaboard"; 
  }, []);
  return (
    
  <div className="container">
    
<Head>
  <title>Collaboard - Login</title>
</Head>
    <div className="login-card">
      <h2 className="title">Welcome Back</h2>
      <p className="subtitle">Please log in to your account</p>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
 
          <div className="password-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span
              className="toggle-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash height={24} width={24} /> : <FaEye height={24} width={24} />}
            </span>
          </div>

          <div style={{ cursor: 'pointer' }} className="forgot-password">
            <a onClick={() => setForgotPassword(true)}>Forgot password?</a>
          </div>

          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {message && <p style={{ marginTop: '1rem', color: 'red' }}>{message}</p>}


      <div className="divider">or</div>

      <button className="google-btn" onClick={signInWithGoogle}>
        <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" />
        Continue with Google
      </button>

      <div className="theme-toggle">

      <div className="switch-page">
        New to Collaboard? <Link prefetch={false} href="/signup">Sign Up</Link>
      </div>
 
      </div>
    </div>

  {forgotPassword && (
    <div 
      className={`modal-overlay ${!isClosing ? 'active' : ''}`} 
      onClick={handleCloseModal}
    >
      <div 
        className={`modal-content ${!isClosing ? 'active' : ''}`} 
        onClick={e => e.stopPropagation()}
      >
        <button 
          className="modal-close"
          onClick={handleCloseModal}
          aria-label="Close"
        >
          <FaTimes size={24} />
        </button>
        <ResetPassword />
      </div>
    </div>
  )}
  </div>
  
  )
}
