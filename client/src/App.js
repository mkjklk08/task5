/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { Shuffle, Play, Heart, Table, LayoutGrid, ChevronUp } from 'lucide-react';

function App() {
  const [params, setParams] = useState({ seed: '58933423', locale: 'ru_RU', likes: 7.8, page: 1 });
  const [songs, setSongs] = useState([]);
  const [view, setView] = useState('table');
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef(null);

  const fetchData = useCallback(
    async (isAppend = false) => {
      try {
        setLoading(true);
        const res = await axios.get('https://task5-7fh6.onrender.com/api/songs', { params });
        setSongs(prev => (isAppend ? [...prev, ...res.data] : res.data));
      } catch (e) {
        console.error('Ошибка сети');
      } finally {
        setLoading(false);
      }
    },
    [params]
  );

  useEffect(() => {
    fetchData(view === 'gallery' && params.page > 1);
  }, [params, view, fetchData]);

  const onUpdate = (key, val) => {
    const isPageChange = key === 'page';
    const isParamChange = key === 'seed' || key === 'locale' || key === 'likes';

    setParams(p => ({
      ...p,
      [key]: val,
      page: isPageChange ? val : 1,
    }));

    if (isParamChange && !isPageChange) {
      setSongs([]);
      setOpenId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Бесконечный скролл для галереи
  useEffect(() => {
    if (view !== 'gallery') return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !loading) {
            onUpdate('page', params.page + 1);
          }
        });
      },
      { root: null, rootMargin: '200px', threshold: 0 }
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [view, loading, params.page]);

  const playSong = (notes) => {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.connect(g); g.connect(audioCtx.destination);
      osc.frequency.value = freq;
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + i + 0.8);
      osc.start(audioCtx.currentTime + i * 0.5);
      osc.stop(audioCtx.currentTime + i * 0.5 + 0.4);
    });
  };

  return (
    <div style={{ background: '#fff', color: '#000', minHeight: '100vh', fontFamily: 'Arial' }}>
      {/* TOOLBAR  */}
      <div style={{ display: 'flex', gap: '20px', padding: '15px 40px', borderBottom: '1px solid #ddd', alignItems: 'center', background: '#fcfcfc' }}>
        <select value={params.locale} onChange={e => onUpdate('locale', e.target.value)}>
          <option value="ru_RU">Russian (RU)</option>
          <option value="en_US">English (US)</option>
        </select>
        
        <div style={{ display: 'flex', border: '1px solid #ccc', borderRadius: '4px' }}>
          <input value={params.seed} onChange={e => onUpdate('seed', e.target.value)} style={{ border: 'none', padding: '5px', width: '80px' }} />
          <button onClick={() => onUpdate('seed', Math.floor(Math.random()*99999).toString())} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Shuffle size={14}/></button>
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '13px' }}>Likes: <b>{params.likes}</b></span>
          <input type="range" min="0" max="10" step="0.1" value={params.likes} onChange={e => onUpdate('likes', e.target.value)} style={{ flex: 1 }} />
        </div>

        <div style={{ display: 'flex', border: '1px solid #ccc', borderRadius: '4px' }}>
          <button onClick={() => setView('table')} style={{ background: view==='table'?'#0056b3':'#fff', color: view==='table'?'#fff':'#000', border: 'none', padding: '8px' }}><Table size={18}/></button>
          <button onClick={() => setView('gallery')} style={{ background: view==='gallery'?'#0056b3':'#fff', color: view==='gallery'?'#fff':'#000', border: 'none', padding: '8px' }}><LayoutGrid size={18}/></button>
        </div>
      </div>

      <div style={{ padding: '20px 40px' }}>
        {view === 'table' ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ borderBottom: '2px solid #eee', color: '#888', fontSize: '12px' }}>
              <tr><th style={{padding: '10px'}}>#</th><th>Song</th><th>Artist</th><th>Album</th><th>Genre</th><th>Likes</th></tr>
            </thead>
            <tbody>
              {songs.map(s => (
                <React.Fragment key={s.id}>
                  <tr onClick={() => setOpenId(openId === s.id ? null : s.id)} style={{ borderBottom: '1px solid #eee', cursor: 'pointer' }}>
                    <td style={{ padding: '15px' }}>{openId === s.id ? <ChevronUp size={14}/> : s.id}</td>
                    <td style={{ fontWeight: 'bold' }}>{s.title}</td>
                    <td>{s.artist}</td><td>{s.album}</td><td>{s.genre}</td>
                    <td style={{ color: '#0056b3' }}><Heart size={14} fill="#0056b3"/> {s.likes}</td>
                  </tr>
                  {openId === s.id && (
                    <tr style={{ background: '#f4f8ff' }}>
                      <td colSpan="6" style={{ padding: '30px' }}>
                        <div style={{ display: 'flex', gap: '40px' }}>
                          <div
                            style={{
                              width: '150px',
                              height: '150px',
                              backgroundImage: s.color,
                              backgroundSize: 'cover',
                              border: '1px solid #ccc',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              textAlign: 'center',
                              padding: '10px',
                              color: '#111',
                              fontSize: '12px',
                            }}
                          >
                            <span style={{ marginBottom: '6px' }}>{s.title}</span>
                            <span style={{ fontWeight: 'normal' }}>{s.artist}</span>
                          </div>
                          <div>
                            <h2 style={{ margin: 0 }}>{s.title} <button onClick={() => playSong(s.notes)} style={{ background: '#0056b3', color: '#fff', border: 'none', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer' }}><Play size={18} fill="white"/></button></h2>
                            <p style={{ color: '#666' }}>{s.artist} — {s.album}</p>
                            <p style={{ fontStyle: 'italic', maxWidth: '400px', whiteSpace: 'pre-wrap' }}>{s.lyrics}</p>
                            <p style={{ marginTop: '10px', fontSize: '13px', color: '#555' }}>{s.review}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
            {songs.map(s => (
              <div key={s.id} style={{ border: '1px solid #eee', padding: '15px', borderRadius: '8px' }}>
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '1/1',
                    backgroundImage: s.color,
                    backgroundSize: 'cover',
                    borderRadius: '6px',
                    marginBottom: '10px',
                  }}
                />
                <b style={{ display: 'block' }}>{s.title}</b><p style={{ fontSize: '14px', color: '#666' }}>{s.artist}</p>
                <div style={{ color: '#0056b3' }}><Heart size={14} fill="#0056b3"/> {s.likes}</div>
              </div>
            ))}
            <div ref={sentinelRef} style={{ height: '1px' }} />
          </div>
        )}
      </div>

      {view === 'table' && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <button onClick={() => onUpdate('page', Math.max(1, params.page - 1))}>Previous</button>
          <span style={{ margin: '0 20px' }}>Страница <b>{params.page}</b></span>
          <button onClick={() => onUpdate('page', params.page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

export default App;