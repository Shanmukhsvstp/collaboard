"use client";
import { useState, useEffect } from 'react';
import { supabase } from '@/app/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import "./account.css";
import { SyncLoader } from 'react-spinners';

export default function Account() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    bio: ''
  });
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url);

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
    const fetchUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        console.log('Fetched user:', user);

        if (!user) {
          router.push('/login');
          return;
        }

        setUser(user);
        setFormData({
          firstName: user.user_metadata?.full_name?.split(' ')[0] || '',
          lastName: user.user_metadata?.full_name?.split(' ')[1] || '',
          email: user.email || '',
          bio: user.user_metadata?.bio || 'It\'s empty here!"'
        });

        if (user.user_metadata?.avatar_url) {
          setAvatarUrl(user.user_metadata.avatar_url);
          console.log('Avatar URL:', user.user_metadata.avatar_url);
        }

      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Update user metadata in Supabase
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: `${formData.firstName} ${formData.lastName}`,
          bio: formData.bio
        }
      });

      if (error) throw error;

      // Update email if changed
      if (formData.email !== user.email) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: formData.email
        });

        if (emailError) throw emailError;
      }

      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error.message);
      alert('Error updating profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };
    useEffect(()=>{ 
 document.title = "My Account | Collaboard"; 
  }, []);
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);

    try {
      // Upload file to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      console.log("error uploading file:", uploadError);

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update user metadata with new avatar URL
      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      });

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      setUser(prev => ({
        ...prev,
        user_metadata: { ...prev.user_metadata, avatar_url: publicUrl }
      }));

    } catch (error) {
      console.error('Error uploading avatar:', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <SyncLoader color={color} />
        </div>
      </div>
    );
  }

  return (

    <div className="main-content">
        <div className="page">
          <div className="page-header">
            <h1 className="page-title">My Account</h1>
            <p className="page-subtitle">Manage your account settings and preferences.</p>
          </div>

          <div className="account-grid">
            <div>
              <div className="card">
                <h3 className="card-header">Profile Information</h3>
                <form onSubmit={handleSubmit}>
                  <div className="avatar-section">
                    <img
                      src={avatarUrl}
                      alt="Profile"
                      width={80}
                      height={80}
                      className="user-avatar-acc"
                    />
                    <div>
                      <label className="file-upload-btn">
                        Change Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <p className="file-hint">JPG, GIF or PNG. 1MB max.</p>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Bio</label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows="4"
                    />
                  </div>

                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div> 
        </div>
  );
}