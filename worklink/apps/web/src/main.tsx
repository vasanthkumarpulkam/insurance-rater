import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api' });

function Dashboard() {
  return (
    <div style={{ padding: 16 }}>
      <h1>WorkLink</h1>
      <nav style={{ display: 'flex', gap: 12 }}>
        <Link to="/">Dashboard</Link>
        <Link to="/post">Post Job</Link>
        <Link to="/jobs">Browse Jobs</Link>
      </nav>
      <p>Clean, simple, mobile-first UI.</p>
    </div>
  );
}

function PostJob() {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [category, setCategory] = React.useState('plumbing');
  const [lat, setLat] = React.useState<number | ''>('');
  const [lng, setLng] = React.useState<number | ''>('');

  async function submit() {
    await api.post('/jobs', { title, description, category, photos: [], location: lat && lng ? { lat, lng } : undefined });
    alert('Job posted');
  }

  return (
    <div style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Post a Job</h2>
      <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="plumbing">Plumbing</option>
        <option value="grass_cutting">Grass Cutting</option>
        <option value="flooring">Flooring</option>
      </select>
      <div style={{ display: 'flex', gap: 8 }}>
        <input placeholder="Lat" value={lat} onChange={(e) => setLat(Number(e.target.value) || '')} />
        <input placeholder="Lng" value={lng} onChange={(e) => setLng(Number(e.target.value) || '')} />
      </div>
      <button onClick={submit}>Publish</button>
    </div>
  );
}

function BrowseJobs() {
  const [jobs, setJobs] = React.useState<any[]>([]);
  React.useEffect(() => {
    api.get('/jobs').then((res) => setJobs(res.data));
  }, []);
  return (
    <div style={{ padding: 16 }}>
      <h2>Open Jobs</h2>
      <ul>
        {jobs.map((j) => (
          <li key={j._id}>
            <strong>{j.title}</strong> - {j.category}
          </li>
        ))}
      </ul>
    </div>
  );
}

function App() {
  React.useEffect(() => {
    const socket = io('http://localhost:4000', { auth: { userId: 'demo' } });
    socket.on('connect', () => console.log('connected'));
    socket.on('bid:new', (payload) => console.log('bid:new', payload));
    return () => socket.disconnect();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/post" element={<PostJob />} />
        <Route path="/jobs" element={<BrowseJobs />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')!).render(<App />);

