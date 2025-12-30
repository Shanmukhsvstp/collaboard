'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabaseClient'
import { SyncLoader } from 'react-spinners'


export default function Home() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [theme, setTheme] = useState('light');
  const [color, setColor] = useState('');

  const router = useRouter()
 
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
    const checkUser = async () => {
      const {
        data: { user },
        error
      } = await supabase.auth.getUser()

      if (user) {
        setUser(user)
        router.push('/dashboard')
      }else {
        router.push('/login')
      }

      setLoading(false)
    }

    checkUser()
  }, [])

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <SyncLoader color={color} className="text-foreground mt-4" />
      </div>
    </div>

  );
}
