"use client";
import React, { useEffect, useState } from "react";
import "./signup.css";
import Link from "next/link";
import { supabase } from "../lib/supabaseClient";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { avatar } from "@heroui/theme";

export default function Signup() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [color, setColor] = useState('');

  const mainUrl = "https://Collaboard.vercel.app";

  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        router.push("/dashboard");
      }
    };
    checkUser();
  }, [router]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          username: username,
          avatar_url: "https://gzxiytulkihgdxietlfj.supabase.co/storage/v1/object/public/fixed//default_pfp.jpg",
          board_count: 0,
        },
        emailRedirectTo: `${mainUrl}/auth/callback`,
      },
    });

    if (error) {
      setMessage(`Signup failed: ${error.message}`);
    } else {
      setMessage("Signup successful! Check your email for verification.");
    }

    setLoading(false);
  };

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
    useEffect(()=>{ 
 document.title = "Signup | Collaboard"; 
  }, []);
  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${mainUrl}/auth/googleauth`,
      },
    });

    if (error) console.error("Google sign-in error:", error);
  };

  return (
    <div className="container">
      <div className="wrapper">
        <div className="auth-card animate-fade">
          <h2 className="title">Create an Account</h2>
          <p className="subtitle">Join Collaboard today</p>

          <form onSubmit={handleSignup} className="auth-form">
            <input
              type="text"
              placeholder="Full Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              type="text"
              placeholder="Username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <input
              type="email"
              placeholder="Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="toggle-icon"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <div className="password-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <span
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="toggle-icon"
              >
                {showConfirmPassword ? (
                  <FaEyeSlash height={24} width={24} />
                ) : (
                  <FaEye height={24} width={24} />
                )}
              </span>
            </div>

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? "Signing up..." : "Sign Up"}
            </button>
          </form>

          {message && (
            <p style={{ marginTop: "1rem", color: "red" }}>{message}</p>
          )}

          <div className="divider">or</div>

          <button className="google-btn" onClick={signInWithGoogle}>
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
            />
            Continue with Google
          </button>

          <div className="switch-page">
            Already have an account? <Link href="/login">Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}


