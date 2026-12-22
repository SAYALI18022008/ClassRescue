import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ArrowUpRight, BookOpen, BrainCircuit, Check, ChevronRight, Clock3, Code2, GraduationCap, LayoutDashboard, LogIn, LogOut, Menu, MessageSquareText, Monitor, Plus, RotateCcw, Send, ShieldCheck, Sparkles, Users, X, Zap } from 'lucide-react';
import './style.css';

const API = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')}/api`;
const examples = ['Patil sir is on leave after 11', 'Lab 2 PCs are down today', 'Joshi sir is unavailable after 11'];
const slots = ['10:00–11:00', '11:00–12:00', '12:00–1:00'];

function App() {
  const [screen, setScreen] = useState(localStorage.getItem('cr_token') ? 'app' : 'welcome');
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('cr_user') || 'null'));
  const [state, setState] = useState(null);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const [working, setWorking] = useState(false);
  const [toast, setToast] = useState('');

  const token = () => localStorage.getItem('cr_token');
  const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` });
  async function loadState() {
    try { const r = await fetch(`${API}/state`, { headers: headers() }); if (r.ok) setState(await r.json()); else if (r.status === 401) logout(); }
    catch { setToast('API is offline. Start the server and refresh.'); }
  }
  useEffect(() => { if (screen === 'app') loadState(); }, [screen]);

  async function authenticate(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const r = await fetch(`${API}/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await r.json(); if (!r.ok) throw new Error(data.message || 'Something went wrong.');
      localStorage.setItem('cr_token', data.token); localStorage.setItem('cr_user', JSON.stringify(data.user)); setUser(data.user); setScreen('app');
    } catch (err) { setError(err.message === 'Failed to fetch' ? 'Cannot reach the API. Start the ClassRescue server and check that it is running on port 5000.' : err.message); }
    finally { setBusy(false); }
  }
  function logout() { localStorage.removeItem('cr_token'); localStorage.removeItem('cr_user'); setUser(null); setScreen('welcome'); setState(null); }
  async function submitDisruption(text = message) {
    if (!text.trim()) return; setMessage(text); setWorking(true); setResult(null);
    try { const r = await fetch(`${API}/disrupt`, { method: 'POST', headers: headers(), body: JSON.stringify({ message: text }) }); const data = await r.json(); if (!r.ok) throw new Error(data.message); setResult(data); setState(data.state || state); }
    catch (e) { setToast(e.message || 'Could not process disruption.'); }
    finally { setWorking(false); }
  }
  async function action(name) {
    try { const r = await fetch(`${API}/${name}`, { method: 'POST', headers: headers() }); const data = await r.json(); setState(data); setResult(null); setToast(name === 'undo' ? 'Last change undone' : 'Demo timetable reset'); }
    catch { setToast('Action failed. Check the API connection.'); }
  }
  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(''), 3000); return () => clearTimeout(id); } }, [toast]);

  if (screen === 'welcome') return <Welcome onStart={(m) => { setMode(m); setScreen('auth'); }} />;
  if (screen === 'auth') return <Auth mode={mode} setMode={setMode} form={form} setForm={setForm} busy={busy} error={error} onSubmit={authenticate} onBack={() => setScreen('welcome')} />;
  return <Dashboard user={user} state={state} result={result} message={message} setMessage={setMessage} working={working} submit={submitDisruption} examples={examples} action={action} logout={logout} toast={toast} />;
}

function Welcome({ onStart }) {
  return <main className="welcome">
    <div className="campus-art"><div className="sun"></div><div className="building building-a"><span>COMPUTER ENGINEERING</span><i></i><i></i><i></i></div><div className="building building-b"><i></i><i></i><i></i></div><div className="tree tree-one"></div><div className="tree tree-two"></div><div className="floating-note note-one"><Code2 size={18}/> {'{ }'} <small>Build. Learn. Repeat.</small></div><div className="floating-note note-two"><BookOpen size={19}/> <small>SY · CSE</small></div><div className="path"></div></div>
    <nav className="welcome-nav"><Logo/><div className="nav-right"><span className="nav-caption">MADE FOR THE CAMPUS THAT NEVER STOPS</span><button className="nav-login" onClick={() => onStart('login')}>Log in <ArrowUpRight size={16}/></button></div></nav>
    <section className="hero"><div className="eyebrow"><span className="pulse"></span> YOUR CAMPUS, BACK ON TRACK</div><h1>When plans change,<br/><em>class goes on.</em></h1><p className="hero-copy">A smarter way to handle timetable chaos. ClassRescue helps your college find a fix, avoid clashes and keep every student in the loop.</p><div className="hero-actions"><button className="primary-btn" onClick={() => onStart('register')}>Get started <ArrowRight size={18}/></button><button className="text-btn" onClick={() => onStart('login')}>I already have an account <ChevronRight size={16}/></button></div><div className="hero-proof"><div className="avatar-stack"><b>S</b><b>R</b><b>A</b><b>+</b></div><span>For the people keeping campus moving.</span></div></section>
    <div className="hero-sticker"><GraduationCap size={19}/><span>THE CSE WAY</span><strong>Think · Solve · Rescue</strong></div>
    <div className="bottom-strip"><span><Code2 size={15}/> BUILT FOR COLLEGE LIFE</span><span>LESS CHAOS. MORE CLASS.</span><span>01 / 03</span></div>
  </main>;
}

function Logo() { return <div className="logo"><div className="logo-mark"><BookOpen size={20}/><span className="logo-dot"/></div><span>class<span>rescue</span><small>SMART CAMPUS OPS</small></span></div>; }

function Auth({ mode, setMode, form, setForm, busy, error, onSubmit, onBack }) {
  return <main className="auth-page"><div className="auth-left"><button className="back-link" onClick={onBack}>← Back to campus</button><Logo/><div className="auth-illustration"><div className="board"><span>Today's plan</span><b>Think. Code.<br/>Collaborate.</b><div className="board-lines"></div></div><div className="desk"><div className="laptop"><div><Code2 size={28}/><span>console.log("hello campus");</span></div></div><div className="book book-a"></div><div className="book book-b"></div></div><div className="plant"></div></div><p className="auth-side-note">A little less timetable chaos.<br/>A lot more time to learn.</p></div><div className="auth-right"><div className="auth-card"><div className="auth-kicker"><Sparkles size={15}/> YOUR CAMPUS WORKSPACE</div><h2>{mode === 'login' ? 'Welcome back.' : 'Join the class.'}</h2><p>{mode === 'login' ? 'Your campus is one sign-in away.' : 'Create your account and get your campus in sync.'}</p><form onSubmit={onSubmit}>{mode === 'register' && <label>Full name<input required placeholder="e.g. Aarya Sharma" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}<label>College email<input required type="email" placeholder="you@college.edu" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input required minLength="8" type="password" placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error && <div className="form-error">{error}</div>}<button className="primary-btn auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17}/></button></form><div className="switch-auth">{mode === 'login' ? "New around here?" : 'Already have an account?'} <button onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create an account':'Sign in'}</button></div><div className="secure-note"><ShieldCheck size={15}/> Your password is securely hashed.</div></div><span className="auth-footer">CLASSRESCUE · CAMPUS OPERATIONS, REIMAGINED</span></div></main>;
}

function Dashboard({ user, state, result, message, setMessage, working, submit, examples, action, logout, toast }) {
  const [tab, setTab] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  return <div className="app-shell"><aside className={`sidebar ${mobileOpen?'open':''}`}><Logo/><div className="side-label">WORKSPACE</div><button className={`side-item active`}><LayoutDashboard size={17}/> Overview</button><button className="side-item" onClick={()=>document.getElementById('timetable')?.scrollIntoView({behavior:'smooth'})}><Clock3 size={17}/> Timetable</button><button className="side-item" onClick={()=>document.getElementById('assistant')?.scrollIntoView({behavior:'smooth'})}><BrainCircuit size={17}/> Rescue assistant</button><button className="side-item" onClick={()=>document.getElementById('activity')?.scrollIntoView({behavior:'smooth'})}><MessageSquareText size={17}/> Activity & notices</button><div className="side-campus"><div className="campus-icon"><GraduationCap size={21}/></div><b>Campus mode</b><span>SY · Computer Engineering</span><div className="campus-status"><i/> Demo workspace active</div></div><div className="side-bottom"><div className="user-mini"><div className="user-avatar">{user?.name?.[0] || 'S'}</div><div><b>{user?.name || 'Student'}</b><span>{user?.email || 'Campus member'}</span></div></div><button className="logout-btn" onClick={logout}><LogOut size={16}/></button></div></aside>
  <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}><Menu/></button><div><span className="breadcrumb">CAMPUS /</span> Overview</div><div className="top-actions"><span className="live-pill"><i/> LIVE WORKSPACE</span><button className="icon-btn" title="Undo last change" onClick={()=>action('undo')}><RotateCcw size={17}/></button><button className="reset-btn" onClick={()=>action('reset')}>Reset demo</button></div></header>
  <div className="content"><section className="welcome-row"><div><div className="date-line">MONDAY · YOUR CAMPUS CONTROL ROOM</div><h1>Hey, {user?.name?.split(' ')[0] || 'there'} <span className="wave">✳</span></h1><p>Here's what's happening across your classrooms today.</p></div><div className="weather-card"><div className="weather-icon">☀</div><div><b>Campus is in session</b><span>Keep the day moving.</span></div></div></section>
  <section className="stats-grid"><Stat icon={<Users/>} label="Classes today" value="06" foot="Across 2 divisions" color="gold"/><Stat icon={<Monitor/>} label="Rooms in use" value="05" foot="Labs & classrooms" color="green"/><Stat icon={<ShieldCheck/>} label="Clash status" value="Clear" foot="No active overlaps" color="navy"/></section>
  <div className="dashboard-grid"><section className="panel timetable-panel" id="timetable"><div className="panel-head"><div><div className="section-kicker">THE DAILY LINE-UP</div><h2>Class timetable</h2></div><span className="day-chip">TODAY <span>⌄</span></span></div><div className="table-wrap">{state ? <table><thead><tr><th>CLASS</th>{slots.map(s=><th key={s}>{s}</th>)}</tr></thead><tbody>{['SY-A','SY-B'].map(cls=><tr key={cls}><td><b className="class-tag">{cls}</b><small>CSE · SEM III</small></td>{[0,1,2].map(slot=>{const item=state.timetable.find(x=>x.cls===cls&&x.slot===slot);return <td key={slot}>{item?<div className={`class-cell ${item.status==='changed'?'changed':''}`}><b>{item.subject}</b><span>{item.teacher} · {item.room}</span>{item.status==='changed'&&<i>UPDATED</i>}</div>:<div className="empty-cell">Free slot</div>}</td>})}</tr>)}</tbody></table>:<div className="loading">Loading your timetable…</div>}</div><div className="table-legend"><span><i className="legend-normal"/> Scheduled</span><span><i className="legend-change"/> Changed just now</span><span><i className="legend-free"/> Free slot</span></div></section>
  <section className="panel assistant-panel" id="assistant"><div className="assistant-top"><div className="ai-orb"><BrainCircuit size={22}/></div><div><div className="section-kicker">YOUR TIMETABLE CO-PILOT</div><h2>Rescue assistant</h2></div><span className="beta-chip">BETA</span></div><p className="assistant-copy">Something changed? Tell me what happened. I'll check the timetable and look for a clash-free fix.</p><div className="prompt-box"><textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="e.g. Patil sir is on leave after 11…" rows="3"/><div className="prompt-foot"><span><Sparkles size={13}/> Natural language input</span><button onClick={()=>submit()} disabled={working||!message.trim()}>{working?'Checking…':<><Send size={15}/> Find a fix</>}</button></div></div><div className="try-label">TRY AN EXAMPLE</div><div className="examples">{examples.map(x=><button key={x} onClick={()=>{setMessage(x);submit(x);}}>{x}<ArrowUpRight size={13}/></button>)}</div>{working&&<div className="thinking"><span></span><span></span><span></span> Checking teacher and room availability…</div>}{result&&<div className={`result-card ${result.fix?'result-success':'result-warn'}`}><div className="result-title">{result.fix?<><Check size={16}/> A fix has been applied</>:<><Sparkles size={16}/> {result.understood?'Disruption understood':'Need a little more detail'}</>}</div><p>{result.explanation || result.clarification || result.message}</p>{result.fix&&<div className="fix-line"><b>{result.fix.cls}</b> · {result.fix.subject}<br/><span>{result.fix.oldTeacher} → <strong>{result.fix.teacher}</strong> &nbsp; · &nbsp; {result.fix.oldRoom} → <strong>{result.fix.room}</strong></span></div>}</div>}</section></div>
  <section className="panel activity-panel" id="activity"><div className="panel-head"><div><div className="section-kicker">CAMPUS PULSE</div><h2>Recent activity & notices</h2></div><span className="activity-count">{state?.changes?.length || 0} updates</span></div><div className="activity-list">{state?.changes?.length ? state.changes.slice(0,5).map((c,i)=><div className="activity-item" key={c.id}><div className="activity-symbol"><Zap size={15}/></div><div><b>{c.text}</b><span>Timetable update · {c.time}</span></div><span className="done-label">UPDATED</span></div>) : <div className="empty-activity"><div className="empty-icon"><BookOpen size={20}/></div><div><b>It's a calm campus day.</b><span>No timetable changes yet. If something comes up, your rescue assistant is ready.</span></div></div>}</div>{state?.notices?.length>0&&<div className="notice-list"><div className="section-kicker">STUDENT NOTICES READY</div>{state.notices.slice(0,3).map((n,i)=><div key={i} className="notice"><MessageSquareText size={15}/>{n}<button onClick={()=>navigator.clipboard?.writeText(n)} title="Copy notice">Copy</button></div>)}</div>}</section>
  <footer className="app-footer"><span>✳ CLASSRESCUE</span><span>Built for the curious minds of computer engineering.</span><span>THINK · SOLVE · RESCUE</span></footer></div></main>{toast&&<div className="toast"><Check size={16}/>{toast}</div>}</div>;
}
function Stat({icon,label,value,foot,color}){return <div className="stat-card"><div className={`stat-icon ${color}`}>{icon}</div><div className="stat-label">{label}</div><strong>{value}</strong><span>{foot}</span></div>}

createRoot(document.getElementById('root')).render(<App/>);