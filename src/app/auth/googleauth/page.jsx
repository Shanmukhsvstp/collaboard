'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/app/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { SyncLoader } from 'react-spinners'

export default function AuthCallback() {
  const router = useRouter()
  const [color, setColor] = useState('');
      useEffect(()=>{ 
   document.title = "Signing in.. | Collaboard"; 
    }, []);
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
    const handleOAuthRedirect = async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()

      if (error) {
        console.error('OAuth error:', error)
      } else if (session) { 
        router.replace('/dashboard')
      }
      const { data: { user } } = await supabase.auth.getUser();

      if (user && !user.user_metadata?.username) {
        const email = user.email || "";
        const usernamePrefix = email.split("@")[0];  
        const timestamp = Date.now();  
        const username = `${usernamePrefix}_${timestamp}`;

        await supabase.auth.updateUser({
          data: {
            username,
            board_count: 0,
          },
        });
      }

    }

    handleOAuthRedirect()
  }, [router])

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <SyncLoader color={color} className="text-foreground mt-4" />
      </div>
    </div>

  );
}