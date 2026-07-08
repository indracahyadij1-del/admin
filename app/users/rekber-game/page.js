'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gojsozmyuqghxzpqtnxn.supabase.co';
const supabaseAnonKey = 'sb_publishable_eUbQJy2HpEt3Ft3_cyJj7Q_-VND1TiZ';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

function money(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function badgeStatus(status) {
  const s = status?.toUpperCase() || '';
  if (s === 'APPROVED' || s === 'SUCCESS' || s === 'SELESAI' || s === 'COMPLETED' || s === 'RELEASED') {
    return { bg: '#064e3b', color: '#34d399', border: '#065f46' };
  }
  if (s === 'PENDING' || s === 'MENUNGGU_DANA' || s === 'MENUNGGU_KONFIRMASI') {
    return { bg: '#78350f', color: '#fbbf24', border: '#92400e' };
  }
  if (s === 'REJECTED' || s === 'CANCELLED') {
    return { bg: '#7f1d1d', color: '#f87171', border: '#991b1b' };
  }
  if (s === 'LOCKED') {
    return { bg: '#1e3a5f', color: '#60a5fa', border: '#1e40af' };
  }
  return { bg: '#334155', color: '#94a3b8', border: '#475569' };
}

function getStatusLabel(status) {
  const labels = {
    'MENUNGGU_DANA': 'Menunggu Dana',
    'MENUNGGU_KONFIRMASI': 'Menunggu Konfirmasi',
    'SELESAI': 'Selesai',
    'COMPLETED': 'Completed',
    'PENDING': 'Pending',
    'APPROVED': 'Approved',
    'REJECTED': 'Rejected',
    'LOCKED': 'Locked (Dana Masuk)',
    'RELEASED': 'Released (Dana ke Seller)',
    'CANCELLED': 'Cancelled',
  };
  return labels[status] || status;
}

const S = {
  container: { minHeight: '100vh', background: '#020617', color: '#f1f5f9', fontFamily: 'system-ui, sans-serif' },
  header: { position: 'sticky', top: 0, zIndex: 40, background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(8px)', borderBottom: '1px solid #1e293b', padding: '16px 24px' },
  headerInner: { maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' },
  dot: (c) => ({ width: '8px', height: '8px', borderRadius: '50%', background: c ? '#22c55e' : '#ef4444', animation: c ? 'pulse 2s infinite' : 'none' }),
  grid: { maxWidth: '1400px', margin: '24px auto', padding: '0 24px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' },
  card: { background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '16px' },
  cardLabel: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' },
  cardValue: { fontSize: '32px', fontWeight: '700', marginTop: '8px' },
  tab: (a) => ({ padding: '12px 20px', fontWeight: '500', cursor: 'pointer', borderBottom: '2px solid', borderColor: a ? '#06b6d4' : 'transparent', color: a ? '#22d3ee' : '#94a3b8', background: 'none', fontSize: '14px' }),
  tableWrapper: { background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', overflow: 'hidden' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', color: '#94a3b8', background: 'rgba(30, 41, 59, 0.5)' },
  td: { padding: '12px 16px', borderTop: '1px solid #1e293b' },
  toast: (isRoom) => ({
    position: 'fixed', top: '16px', right: '16px', zIndex: 50,
    background: isRoom ? 'rgba(30, 58, 138, 0.95)' : 'rgba(88, 28, 135, 0.95)',
    border: `1px solid ${isRoom ? '#3b82f6' : '#a855f7'}`,
    borderRadius: '12px', padding: '16px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    maxWidth: '320px', animation: 'slideIn 0.3s ease-out'
  }),
  btn: (v, d) => ({
    padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '500', cursor: d ? 'not-allowed' : 'pointer',
    background: v === 'primary' ? '#059669' : v === 'danger' ? '#dc2626' : v === 'info' ? '#2563eb' : '#475569',
    color: '#fff', opacity: d ? 0.5 : 1, border: 'none', transition: 'all 0.2s'
  }),
  search: { padding: '8px 16px', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '14px', outline: 'none', width: '200px' },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' },
  spinner: { width: '48px', height: '48px', border: '3px solid #1e293b', borderTopColor: '#06b6d4', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  liveBadge: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: '#0f172a', border: '1px solid #1e293b', borderRadius: '9999px', fontSize: '12px' },
  green: '#22c55e',
  red: '#ef4444',
  blue: '#3b82f6',
  amber: '#f59e0b',
  purple: '#a855f7',
};

function Toast({ n, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [onClose]);

  const isDeposit = n.table === 'transaksi_deposit';
  const isWithdrawal = n.table === 'transaksi_penarikan';
  const isRoom = n.table === 'transaksi_rekber';

  let icon = '🔔';
  let title = 'Notifikasi';
  let user = n.new?.nama_user || n.new?.nama_seller || '-';
  let amount = n.new?.jumlah_deposit || n.new?.jumlah_penarikan || n.new?.nominal_transaksi;

  if (isDeposit) { icon = '💰'; title = 'Deposit Baru!'; }
  if (isWithdrawal) { icon = '🏧'; title = 'Penarikan Baru!'; }
  if (isRoom) { icon = '🏠'; title = 'Room Baru!'; }

  return (
    <div style={S.toast(isRoom)}>
      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ fontSize: '24px' }}>{icon}</div>
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: '600', color: '#fff', margin: 0 }}>{title}</p>
          <p style={{ fontSize: '14px', color: '#cbd5e1', marginTop: '4px' }}>{user}</p>
          {amount > 0 && <p style={{ fontSize: '18px', fontWeight: '700', color: '#fff', marginTop: '4px' }}>{money(amount)}</p>}
          <p style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>{formatDate(n.new?.created_at)}</p>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer', lineHeight: 1 }}>×</button>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('rooms');
  const [toasts, setToasts] = useState([]);
  const [message, setMessage] = useState(null);
  const [processing, setProcessing] = useState(null);
  const [live, setLive] = useState(false);
  const [query, setQuery] = useState('');

  const beep = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = 'sine';
      g.gain.value = 0.1;
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  }, []);

  const addToast = useCallback((t) => {
    setToasts(prev => [...prev, { ...t, id: Date.now() }]);
    beep();
    if ('Notification' in window && Notification.permission === 'granted') {
      const isRoom = t.table === 'transaksi_rekber';
      new Notification(isRoom ? '🏠 Room Baru!' : t.table === 'transaksi_deposit' ? '💰 Deposit Baru!' : '🏧 Penarikan Baru!', {
        body: t.new?.nama_user || t.new?.nama_seller || 'Transaksi baru'
      });
    }
  }, [beep]);

  const fetchData = useCallback(async () => {
    try {
      const [d, w, r, u] = await Promise.all([
        fetch('/api/admin/deposits').then(r => r.json()),
        fetch('/api/admin/withdrawals').then(r => r.json()),
        fetch('/api/admin/rooms').then(r => r.json()),
        fetch('/api/admin/users').then(r => r.json()),
      ]);
      if (d.ok) setDeposits(d.data || []);
      if (w.ok) setWithdrawals(w.data || []);
      if (r.ok) setRooms(r.data || []);
      if (u.ok) setUsers(u.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();

    // Realtime subscriptions
    const depCh = supabase.channel('d')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transaksi_deposit' }, (p) => {
        if (p.eventType === 'INSERT') { setDeposits(prev => [p.new, ...prev]); addToast({ table: 'transaksi_deposit', new: p.new }); }
        if (p.eventType === 'UPDATE') setDeposits(prev => prev.map(x => x.id === p.new.id ? p.new : x));
      })
      .subscribe(s => { if (s === 'SUBSCRIBED') setLive(true); });

    const wdCh = supabase.channel('w')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transaksi_penarikan' }, (p) => {
        if (p.eventType === 'INSERT') { setWithdrawals(prev => [p.new, ...prev]); addToast({ table: 'transaksi_penarikan', new: p.new }); }
        if (p.eventType === 'UPDATE') setWithdrawals(prev => prev.map(x => x.id === p.new.id ? p.new : x));
      })
      .subscribe();

    const roomCh = supabase.channel('r')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transaksi_rekber' }, (p) => {
        if (p.eventType === 'INSERT') { setRooms(prev => [p.new, ...prev]); addToast({ table: 'transaksi_rekber', new: p.new }); }
        if (p.eventType === 'UPDATE') setRooms(prev => prev.map(x => x.id === p.new.id ? p.new : x));
      })
      .subscribe();

    return () => { supabase.removeChannel(depCh); supabase.removeChannel(wdCh); supabase.removeChannel(roomCh); };
  }, [fetchData, addToast]);

  const handleAction = async (type, id, action) => {
    setProcessing(id);
    setMessage(null);
    try {
      const ep = type === 'room' ? '/api/admin/rooms' : type === 'deposit' ? '/api/admin/deposits' : '/api/admin/withdrawals';
      const r = await fetch(ep, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }) });
      const d = await r.json();
      if (d.ok) { setMessage({ type: 'success', text: `Berhasil ${action}!` }); fetchData(); }
      else setMessage({ type: 'error', text: d.error });
    } catch (e) { setMessage({ type: 'error', text: 'Terjadi kesalahan' }); }
    setProcessing(null);
  };

  // Stats
  const pendingDep = deposits.filter(d => d.status?.toUpperCase() === 'PENDING').length;
  const pendingWd = withdrawals.filter(w => w.status?.toUpperCase() === 'PENDING').length;
  const activeRooms = rooms.filter(r => !['SELESAI', 'COMPLETED', 'RELEASED', 'CANCELLED', 'REJECTED'].includes(r.status_transaksi?.toUpperCase())).length;
  const totalUsers = users.length;

  // Filtered
  const q = query.toLowerCase();
  const fDep = q ? deposits.filter(d => d.nama_user?.toLowerCase().includes(q) || String(d.id).includes(q)) : deposits;
  const fWd = q ? withdrawals.filter(w => w.nama_user?.toLowerCase().includes(q) || String(w.id).includes(q)) : withdrawals;
  const fRoom = q ? rooms.filter(r => (r.nama_seller || '').toLowerCase().includes(q) || (r.nama_buyer || '').toLowerCase().includes(q) || (r.id_room || '').toLowerCase().includes(q) || String(r.id).includes(q)) : rooms;

  const Badge = (s) => { const b = badgeStatus(s); return <span style={{ padding: '4px 10px', borderRadius: '9999px', fontSize: '12px', fontWeight: '500', background: b.bg, color: b.color, border: `1px solid ${b.border}` }}>{getStatusLabel(s)}</span>; };
  const Btn = (v, onClick, disabled, label) => <button onClick={onClick} disabled={disabled} style={S.btn(v, disabled)}>{label}</button>;

  if (loading) return (
    <main style={S.container}>
      <div style={S.center}><div style={S.spinner}></div><p style={{ color: '#94a3b8', marginTop: '16px' }}>Memuat dashboard...</p></div>
    </main>
  );

  return (
    <div style={S.container}>
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } } * { box-sizing: border-box; } body { margin: 0; }`}</style>

      {toasts.map(t => <Toast key={t.id} n={t} onClose={() => setToasts(p => p.filter(x => x.id !== t.id))} />)}

      {/* Header */}
      <header style={S.header}>
        <div style={S.headerInner}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>Rekber-Game Admin</h1>
              <div style={S.liveBadge}>
                <div style={S.dot(live)}></div>
                <span style={{ color: live ? '#22c55e' : '#ef4444' }}>{live ? 'Live' : 'Connecting...'}</span>
              </div>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>Dashboard real-time monitoring</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <input type="text" placeholder="Cari..." value={query} onChange={e => setQuery(e.target.value)} style={S.search} />
            <button onClick={fetchData} style={{ ...S.btn('primary'), padding: '8px 16px' }}>🔄 Refresh</button>
          </div>
        </div>
      </header>

      {/* Message */}
      {message && (
        <div style={{ maxWidth: '1400px', margin: '16px auto', padding: '0 24px' }}>
          <div style={{ padding: '12px 16px', borderRadius: '8px', background: message.type === 'error' ? 'rgba(127,29,29,0.5)' : 'rgba(6,78,59,0.5)', border: `1px solid ${message.type === 'error' ? '#7f1d1d' : '#065f46'}`, color: message.type === 'error' ? '#fca5a5' : '#a7f3d0', fontSize: '14px' }}>
            {message.text}
          </div>
        </div>
      )}

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px' }}>
        {/* Stats */}
        <div style={S.grid}>
          <div style={S.card}><div style={{ ...S.cardLabel, color: '#fbbf24' }}>💰 Deposit</div><div style={{ ...S.cardValue, color: '#fbbf24' }}>{pendingDep}</div></div>
          <div style={S.card}><div style={{ ...S.cardLabel, color: '#a855f7' }}>🏧 WD</div><div style={{ ...S.cardValue, color: '#a855f7' }}>{pendingWd}</div></div>
          <div style={S.card}><div style={{ ...S.cardLabel, color: '#22d3ee' }}>🏠 Room Aktif</div><div style={{ ...S.cardValue, color: '#22d3ee' }}>{activeRooms}</div></div>
          <div style={S.card}><div style={{ ...S.cardLabel, color: '#94a3b8' }}>👥 User</div><div style={{ ...S.cardValue, color: '#94a3b8' }}>{totalUsers}</div></div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid #1e293b', marginBottom: '24px' }}>
          <button onClick={() => setActiveTab('rooms')} style={S.tab(activeTab === 'rooms')}>🏠 Room {activeRooms > 0 && <span style={{ marginLeft: '6px', background: '#dc2626', color: '#fff', fontSize: '11px', padding: '2px 6px', borderRadius: '9999px' }}>{activeRooms}</span>}</button>
          <button onClick={() => setActiveTab('deposits')} style={S.tab(activeTab === 'deposits')}>💰 Deposit</button>
          <button onClick={() => setActiveTab('withdrawals')} style={S.tab(activeTab === 'withdrawals')}>🏧 WD</button>
          <button onClick={() => setActiveTab('users')} style={S.tab(activeTab === 'users')}>👥 User</button>
        </div>

        {/* ROOMS TABLE */}
        {activeTab === 'rooms' && (
          <div style={S.tableWrapper}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>
                <th style={S.th}>ID</th>
                <th style={S.th}>Room</th>
                <th style={S.th}>Key</th>
                <th style={S.th}>Seller</th>
                <th style={S.th}>Buyer</th>
                <th style={S.th}>Nominal</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Keterangan</th>
                <th style={S.th}>Waktu</th>
                <th style={{ ...S.th, textAlign: 'center' }}>Aksi</th>
              </tr></thead>
              <tbody>
                {fRoom.length === 0 ? <tr><td colSpan="10" style={{ ...S.td, textAlign: 'center', color: '#64748b', padding: '48px' }}>Tidak ada room</td></tr>
                  : fRoom.map(r => (
                    <tr key={r.id}>
                      <td style={{ ...S.td, fontFamily: 'monospace', fontSize: '12px', color: '#64748b' }}>#{r.id}</td>
                      <td style={S.td}><span style={{ fontFamily: 'monospace', background: '#1e293b', padding: '2px 8px', borderRadius: '4px', fontSize: '13px' }}>{r.id_room}</span></td>
                      <td style={{ ...S.td, fontFamily: 'monospace', color: S.amber }}>{r.key_room}</td>
                      <td style={S.td}>{r.nama_seller}</td>
                      <td style={S.td}>{r.nama_buyer || <span style={{ color: '#64748b' }}>-</span>}</td>
                      <td style={{ ...S.td, color: S.green, fontWeight: '600' }}>{money(r.nominal_transaksi)}</td>
                      <td style={S.td}><Badge s={r.status_transaksi} /></td>
                      <td style={{ ...S.td, fontSize: '12px', color: '#94a3b8' }}>{r.keterangan || '-'}</td>
                      <td style={{ ...S.td, fontSize: '12px', color: '#64748b' }}>{formatDate(r.created_at)}</td>
                      <td style={{ ...S.td, textAlign: 'center' }}>
                        {!['SELESAI', 'COMPLETED', 'RELEASED', 'CANCELLED', 'REJECTED'].includes(r.status_transaksi?.toUpperCase()) && (
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            {r.nama_buyer && r.nama_buyer !== 'BELUM_ADA' && r.status_transaksi === 'MENUNGGU_DANA' && (
                              <Btn v="info" label="🔒 Lock" onClick={() => handleAction('room', r.id, 'lock')} disabled={processing === r.id} />
                            )}
                            {r.status_transaksi === 'LOCKED' && (
                              <Btn v="primary" label="✅ Release" onClick={() => handleAction('room', r.id, 'release')} disabled={processing === r.id} />
                            )}
                            <Btn v="danger" label="✕ Cancel" onClick={() => handleAction('room', r.id, 'cancel')} disabled={processing === r.id} />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* DEPOSITS TABLE */}
        {activeTab === 'deposits' && (
          <div style={S.tableWrapper}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>
                <th style={S.th}>ID</th>
                <th style={S.th}>User</th>
                <th style={S.th}>Jumlah</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Waktu</th>
                <th style={{ ...S.th, textAlign: 'center' }}>Aksi</th>
              </tr></thead>
              <tbody>
                {fDep.length === 0 ? <tr><td colSpan="6" style={{ ...S.td, textAlign: 'center', color: '#64748b', padding: '48px' }}>Tidak ada deposit</td></tr>
                  : fDep.map(d => (
                    <tr key={d.id}>
                      <td style={{ ...S.td, fontFamily: 'monospace', fontSize: '12px', color: '#64748b' }}>#{d.id}</td>
                      <td style={S.td}>{d.nama_user}</td>
                      <td style={{ ...S.td, color: S.green, fontWeight: '600' }}>{money(d.jumlah_deposit)}</td>
                      <td style={S.td}><Badge s={d.status} /></td>
                      <td style={{ ...S.td, fontSize: '12px', color: '#64748b' }}>{formatDate(d.created_at)}</td>
                      <td style={{ ...S.td, textAlign: 'center' }}>
                        {d.status?.toUpperCase() === 'PENDING' && (
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            <Btn v="primary" label="✓" onClick={() => handleAction('deposit', d.id, 'approve')} disabled={processing === d.id} />
                            <Btn v="danger" label="✕" onClick={() => handleAction('deposit', d.id, 'reject')} disabled={processing === d.id} />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* WITHDRAWALS TABLE */}
        {activeTab === 'withdrawals' && (
          <div style={S.tableWrapper}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>
                <th style={S.th}>ID</th>
                <th style={S.th}>User</th>
                <th style={S.th}>Jumlah</th>
                <th style={S.th}>Bank</th>
                <th style={S.th}>Rekening</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Waktu</th>
                <th style={{ ...S.th, textAlign: 'center' }}>Aksi</th>
              </tr></thead>
              <tbody>
                {fWd.length === 0 ? <tr><td colSpan="8" style={{ ...S.td, textAlign: 'center', color: '#64748b', padding: '48px' }}>Tidak ada penarikan</td></tr>
                  : fWd.map(w => (
                    <tr key={w.id}>
                      <td style={{ ...S.td, fontFamily: 'monospace', fontSize: '12px', color: '#64748b' }}>#{w.id}</td>
                      <td style={S.td}>{w.nama_user}</td>
                      <td style={{ ...S.td, color: S.red, fontWeight: '600' }}>{money(w.jumlah_penarikan)}</td>
                      <td style={S.td}>{w.nama_bank}</td>
                      <td style={{ ...S.td, fontFamily: 'monospace', fontSize: '12px' }}>{w.nomor_rekening}</td>
                      <td style={S.td}><Badge s={w.status} /></td>
                      <td style={{ ...S.td, fontSize: '12px', color: '#64748b' }}>{formatDate(w.created_at)}</td>
                      <td style={{ ...S.td, textAlign: 'center' }}>
                        {w.status?.toUpperCase() === 'PENDING' && (
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            <Btn v="primary" label="✓" onClick={() => handleAction('withdrawal', w.id, 'approve')} disabled={processing === w.id} />
                            <Btn v="danger" label="✕" onClick={() => handleAction('withdrawal', w.id, 'reject')} disabled={processing === w.id} />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* USERS TABLE */}
        {activeTab === 'users' && (
          <div style={S.tableWrapper}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>
                <th style={S.th}>ID</th>
                <th style={S.th}>Nama User</th>
                <th style={S.th}>Saldo</th>
                <th style={S.th}>No. WA</th>
                <th style={S.th}>Facebook</th>
              </tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{ ...S.td, fontFamily: 'monospace', fontSize: '12px', color: '#64748b' }}>#{u.id}</td>
                    <td style={S.td}>{u.nama_user}</td>
                    <td style={{ ...S.td, color: S.green, fontWeight: '600' }}>{money(u.saldo_deposit)}</td>
                    <td style={S.td}>{u.no_wa || '-'}</td>
                    <td style={S.td}>{u.nama_facebook || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}