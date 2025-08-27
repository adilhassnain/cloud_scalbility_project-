'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Profile = { id: string; email: string; role: 'admin' | 'user' };
type Item = { id: string; user_id: string; content?: string | null; video_url?: string | null; created_at: string };

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setError('Please login first.');

      // ✅ get role from view
      const { data: pRows, error: pErr } = await supabase
        .from('profiles_view')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (pErr) { setError(pErr.message); return; }
      setProfile(pRows as any);

      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      // ✅ fetch items conditionally based on role
      const queryParam = pRows?.role === 'admin'
        ? '' // admin → fetch all
        : `?user_id=${user.id}`; // user → only fetch their items

      const res = await fetch(`/api/items${queryParam}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const json = await res.json();
      setItems(json.items ?? []);
    };
    run();
  }, []);

  const addTextItem = async () => {
  setError(null);

  // get the logged-in user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return setError("You must be logged in");

  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  const res = await fetch('/api/items', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ 
      content, 
      user_id: user.id   // ✅ important!
    })
  });
  console.log(user + "asdsadadas")

  const json = await res.json();
  if (res.ok) {
    setItems([json.item, ...items]);
    setContent('');
  } else {
    setError(json.error || 'Failed to add');
  }
};


const uploadVideo = async (file: File) => {
  
  
  setError(null);
  // get the logged-in user
  const { data: { user } } = await supabase.auth.getUser();
  console.log(user)
  if (!user) return setError("You must be logged in");

  // upload video file to Supabase Storage
  const { data, error: uploadError } = await supabase.storage
    .from("videos")
    .upload(`${user.id}/${Date.now()}-${file.name}`, file);

  if (uploadError) {
    setError(uploadError.message);
    return;
  }

  // get the public URL
  const { data: publicUrlData } = supabase.storage
    .from("videos")
    .getPublicUrl(data.path);

  const videoUrl = publicUrlData.publicUrl;

  // insert record into items
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  const res = await fetch('/api/items', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ 
      video_url: videoUrl, 
      user_id: user.id   // ✅ important!
    })
  });

  const json = await res.json();
  if (res.ok) {
    setItems([json.item, ...items]);
  } else {
    setError(json.error || 'Failed to upload video');
  }
};


  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <button onClick={signOut} className="btn">Sign out</button>
      </div>

      {profile && (
        <div className="card">
          <p><span className="opacity-70">Email:</span> {profile.email}</p>
          <p><span className="opacity-70">Role:</span> {profile.role}</p>
          {profile.role === 'admin' && <p className="text-xs opacity-70 mt-2">Admin can see all items.</p>}
        </div>
      )}

      <div className="card space-y-3">
        <h3 className="font-semibold">Add Text Item</h3>
        <div className="flex gap-2">
          <input placeholder="Type something..." value={content} onChange={e=>setContent(e.target.value)} className="flex-1" />
          <button onClick={addTextItem} className="btn" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
        </div>
      </div>

      <div className="card space-y-3">
        <h3 className="font-semibold">Upload Video</h3>
        <div className="flex gap-2 items-center">
          <input type="file" accept="video/*" onChange={e => setFile(e.target.files?.[0] ?? null)} />
         <button 
  onClick={() => file && uploadVideo(file)} 
  className="btn" 
  disabled={loading}
>
  {loading ? 'Uploading...' : 'Upload'}
</button>

        </div>
        <p className="text-xs opacity-70">Uploaded videos are stored in Supabase Storage bucket <code>videos</code> and saved to the DB.</p>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold">Items</h3>
        <ul className="space-y-2">
          {items.map(it => (
            <li key={it.id} className="card">
              <p className="font-mono text-sm opacity-70">{new Date(it.created_at).toLocaleString()}</p>
              {it.video_url ? (
                <video controls className="w-full mt-2 rounded-lg" src={it.video_url} />
              ) : (
                <p className="mt-1">{it.content}</p>
              )}
            </li>
          ))}
        </ul>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  )
}


