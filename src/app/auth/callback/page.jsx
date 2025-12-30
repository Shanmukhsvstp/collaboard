"use client";
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SyncLoader } from 'react-spinners'
import { supabase } from '@/app/lib/supabaseClient';

export default function AuthCallback() {
  const router = useRouter()

  const [color, setColor] = useState('');

    useEffect(() => {
    // Detect system dark mode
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
  useEffect(() => {
    const handleCallback = async () => {
      const hash = window.location.hash
      const params = new URLSearchParams(hash.substring(1))

      const access_token = params.get('access_token')
      const refresh_token = params.get('refresh_token')

      if (access_token && refresh_token) {
        const { data, error } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        })

        if (error) {
          console.error('Session set failed:', error)
        } else {
          console.log('Session saved:', data)
          router.replace('/dashboard')
        }
      }
    }

    handleCallback()
  }, [router])
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <SyncLoader color={color} className="text-foreground mt-4" />
      </div>
    </div>

  );
}
