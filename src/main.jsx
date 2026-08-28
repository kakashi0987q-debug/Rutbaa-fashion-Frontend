import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || (import.meta.env.DEV ? 'http://localhost:3000' : 'https://rutbaa-fashion-backend.vercel.app');
const request = async (path, options = {}) => {
  const token = localStorage.getItem('rutbaa_token');
  const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || 'Something went wrong.');
  return body;
};

function Header({ user, onLogout }) {
  return <header><a className="brand" href="#top">RUTBAA <span>FASHION</span></a><nav><a href="#collections">Collections</a><a href="#reviews">Reviews</a><a href="#visit">Visit us</a></nav>{user ? <button className="quiet" onClick={onLogout}>Sign out</button> : <a className="button small" href="#account">Sign in</a>}</header>;
}

function Account({ onAuth }) {
  const [mode, setMode] = useState('login'); const [form, setForm] = useState({ name: '', email: '', password: '' }); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); setBusy(true); setMessage(''); try { const result = await request(`/api/auth/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', body: JSON.stringify(form) }); localStorage.setItem('rutbaa_token', result.token); onAuth(result.user); } catch (error) { setMessage(error.message); } finally { setBusy(false); } };
  return <section id="account" className="account"><div><p className="eyebrow">Customer account</p><h2>Share your experience.</h2><p>Create an account or sign in to leave a verified review. Your password is never stored in the browser.</p></div><form onSubmit={submit}><div className="tabs"><button type="button" className={mode === 'login' ? 'selected' : ''} onClick={() => setMode('login')}>Sign in</button><button type="button" className={mode === 'register' ? 'selected' : ''} onClick={() => setMode('register')}>Create account</button></div>{mode === 'register' && <label>Name<input required minLength="2" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></label>}<label>Email<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></label><label>Password<input required type="password" minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/></label>{message && <p className="error">{message}</p>}<button className="button" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button></form></section>;
}

function Reviews({ user }) {
  const [reviews, setReviews] = useState([]); const [loading, setLoading] = useState(true); const [text, setText] = useState(''); const [rating, setRating] = useState(5); const [message, setMessage] = useState('');
  const load = async () => { try { const data = await request('/api/reviews'); setReviews(data.reviews); } catch { setMessage('Reviews are unavailable right now.'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const submit = async e => { e.preventDefault(); try { await request('/api/reviews', { method: 'POST', body: JSON.stringify({ text, rating }) }); setText(''); setMessage('Thank you — your review has been posted.'); load(); } catch (err) { setMessage(err.message); } };
  return <section id="reviews" className="reviews"><div className="center"><p className="eyebrow">From our customers</p><h2>Real words, real experiences.</h2></div>{loading ? <p className="empty">Loading reviews…</p> : reviews.length ? <div className="review-grid">{reviews.map(r => <article className="review" key={r._id}><div className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div><p>“{r.text}”</p><strong>{r.user?.name || 'Customer'}</strong>{r.reply?.text && <aside><b>Rutbaa Fashion replied</b><p>{r.reply.text}</p></aside>}</article>)}</div> : <p className="empty">No reviews yet. Be the first to share your experience.</p>}{user ? <form className="review-form" onSubmit={submit}><h3>Leave a review</h3><label>Rating<select value={rating} onChange={e => setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}</select></label><label>Your review<textarea required minLength="10" maxLength="1000" value={text} onChange={e => setText(e.target.value)} /></label><button className="button">Post review</button></form> : <p className="empty">Sign in below to leave a review.</p>}{message && <p className="notice">{message}</p>}</section>;
}

function App() {
  const [user, setUser] = useState(null); const [products, setProducts] = useState([]);
  useEffect(() => { request('/api/auth/me').then(x => setUser(x.user)).catch(() => localStorage.removeItem('rutbaa_token')); request('/api/products').then(x => setProducts(x.products)).catch(() => {}); }, []);
  const logout = () => { localStorage.removeItem('rutbaa_token'); setUser(null); };
  return <><Header user={user} onLogout={logout}/><main id="top"><section className="hero"><p className="eyebrow">Kurukshetra · Sector 7 Market</p><h1>Everyday pieces with <i>extra presence.</i></h1><p>Fresh kurtis, suits, nightwear and western wear selected for the way you actually live.</p><div><a className="button" href="https://wa.me/918950620873" target="_blank" rel="noreferrer">Chat on WhatsApp</a><a className="text-link" href="#visit">Find the store →</a></div></section><section id="collections"><div className="center"><p className="eyebrow">In store now</p><h2>Our latest arrivals.</h2></div>{products.length ? <div className="product-grid">{products.map(p => <article className="product" key={p._id}>{p.imageUrl && <img src={p.imageUrl} alt={p.name}/>}<h3>{p.name}</h3><p>{p.category}{p.price ? ` · ₹${p.price}` : ''}</p><a href={`https://wa.me/918950620873?text=${encodeURIComponent(`Hi, I am interested in ${p.name}`)}`} target="_blank" rel="noreferrer">Ask on WhatsApp</a></article>)}</div> : <p className="empty">New arrivals will appear here as they are added in store.</p>}</section><Reviews user={user}/>{!user && <Account onAuth={setUser}/>}<section id="visit" className="visit"><p className="eyebrow">Come say hello</p><h2>Rutbaa Fashion</h2><p>Sector 7 Market, Kurukshetra, Haryana</p><a className="button" href="https://wa.me/918950620873" target="_blank" rel="noreferrer">+91 89506 20873</a></section></main><footer>© {new Date().getFullYear()} Rutbaa Fashion</footer></>;
}
createRoot(document.getElementById('root')).render(<App/>);
