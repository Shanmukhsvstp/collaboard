import React, { useState } from 'react'
import "./ResetPassword.css";
import { supabase } from '../lib/supabaseClient';

export default function ResetPassword() {

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });


  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback`,
    });

    if (error) {
      setMessage({ text: error.message, type: 'error' });
    } else {
      setMessage({
        text: 'Password reset link has been sent to your email!',
        type: 'success'
      });
      setEmail('');
    }

    setLoading(false);
  };


    return (

    <div className="reset-password-container">
      <h2 className="reset-title">Reset Password</h2>
      <p className="reset-subtitle">
        Enter your email address and we'll send you a link to reset your password
      </p>

      <form onSubmit={handleResetPassword} className="reset-form">
        <div className="input-group">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="reset-input"
          />
        </div>

        <button
          type="submit"
          className="reset-button"
          disabled={loading}
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}
    </div>
    )
}
