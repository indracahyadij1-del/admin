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

// ============ REUSABLE COMPONENTS ============

function StatusBadge({ status }) {
  const styles = {
    APPROVED: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    SUCCESS: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    SELESAI: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    COMPLETED: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    RELEASED: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    PENDING: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    MENUNGGU_DANA: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    MENUNGGU_KONFIRMASI: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    REJECTED: 'bg-red-500/20 text-red-400 border-red-500/30',
    CANCELLED: 'bg-red-500/20 text-red-400 border-red-500/30',
    LOCKED: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };

  const labels = {
    MENUNGGU_DANA: 'Menunggu Dana',
    MENUNGGU_KONFIRMASI: 'Menunggu Konfirmasi',
    SELESAI: 'Selesai',
    COMPLETED: 'Completed',
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    LOCKED: 'Locked (Dana Masuk)',
    RELEASED: 'Released (Dana ke Seller)',
    CANCELLED: 'Cancelled',
  };

  const style = styles[status?.toUpperCase()] || 'bg-slate-500/20 text-slate-400 border-slate-500/30';

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${style}`}>
      {labels[status] || status}
    </span>
  );
}

function Button({ variant = 'default', disabled = false, onClick, children, className = '' }) {
  const variants = {
    primary: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    danger: 'bg-red-600 hover:bg-red-500 text-white',
    info: 'bg-blue-600 hover:bg-blue-500 text-white',
    default: 'bg-slate-600 hover:bg-slate-500 text-white',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        px-3 py-1.5 rounded-lg text-xs font-medium
        transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${className}
      `}
    >
      {children}
    </button>
  );
}

function Toast({ notification, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [onClose]);

  const { table, new: data } = notification;
  const isRoom = table === 'transaksi_rekber';
  const isDeposit = table === 'transaksi_deposit';
  const isWithdrawal = table === 'transaksi_penarikan';

  const configs = {
    transaksi_rekber: { icon: '🏠', title: 'Room Baru!', bg: 'from-blue-600 to-blue-700', border: 'border-blue-500' },
    transaksi_deposit: { icon: '💰', title: 'Deposit Baru!', bg: 'from-emerald-600 to-emerald-700', border: 'border-emerald-500' },
    transaksi_penarikan: { icon: '🏧', title: 'Penarikan Baru!', bg: 'from-purple-600 to-purple-700', border: 'border-purple-500' },
  };

  const config = configs[table] || { icon: '🔔', title: 'Notifikasi', bg: 'from-slate-600 to-slate-700', border: 'border-slate-500' };
  const user = data?.nama_user || data?.nama_seller || '-';
  const amount = data?.jumlah_deposit || data?.jumlah_penarikan || data?.nominal_transaksi;

  return (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl bg-gradient-to-br ${config.bg} border ${config.border} shadow-2xl max-w-sm animate-slide-in`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{config.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white">{config.title}</p>
          <p className="text-sm text-white/80 truncate">{user}</p>
          {amount > 0 && <p className="text-lg font-bold text-white mt-1">{money(amount)}</p>}
          <p className="text-xs text-white/60 mt-2">{formatDate(data?.created_at)}</p>
        </div>
        <button onClick={onClose} className="text-white/60 hover:text-white text-xl leading-none">×</button>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    amber: 'from-amber-500 to-amber-600 text-amber-400',
    purple: 'from-purple-500 to-purple-600 text-purple-400',
    cyan: 'from-cyan-500 to-blue-500 text-cyan-400',
    slate: 'from-slate-500 to-slate-600 text-slate-400',
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-4 hover:border-slate-600 transition-colors">
      <div className={`flex items-center gap-2 text-sm font-medium ${colors[color].split(' ')[2]}`}>
        <span className="text-lg">{icon}</span>
        {label}
      </div>
      <div className={`text-3xl font-bold mt-2 bg-gradient-to-r ${colors[color]} bg-clip-text text-transparent`}>
        {value}
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============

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

  const pendingDep = deposits.filter(d => d.status?.toUpperCase() === 'PENDING').length;
  const pendingWd = withdrawals.filter(w => w.status?.toUpperCase() === 'PENDING').length;
  const activeRooms = rooms.filter(r => !['SELESAI', 'COMPLETED', 'RELEASED', 'CANCELLED', 'REJECTED'].includes(r.status_transaksi?.toUpperCase())).length;
  const totalUsers = users.length;

  const q = query.toLowerCase();
  const fDep = q ? deposits.filter(d => d.nama_user?.toLowerCase().includes(q) || String(d.id).includes(q)) : deposits;
  const fWd = q ? withdrawals.filter(w => w.nama_user?.toLowerCase().includes(q) || String(w.id).includes(q)) : withdrawals;
  const fRoom = q ? rooms.filter(r => (r.nama_seller || '').toLowerCase().includes(q) || (r.nama_buyer || '').toLowerCase().includes(q) || (r.id_room || '').toLowerCase().includes(q) || String(r.id).includes(q)) : rooms;

  const tabs = [
    { id: 'rooms', label: 'Room', icon: '🏠', count: activeRooms },
    { id: 'deposits', label: 'Deposit', icon: '💰', count: pendingDep },
    { id: 'withdrawals', label: 'WD', icon: '🏧', count: pendingWd },
    { id: 'users', label: 'User', icon: '👥', count: totalUsers },
  ];

  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-slate-700 border-t-cyan-500 rounded-full animate-spin mx-auto"></div>
        <p className="text-slate-400 mt-4">Memuat dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Toasts */}
      {toasts.map(t => (
        <Toast key={t.id} notification={t} onClose={() => setToasts(p => p.filter(x => x.id !== t.id))} />
      ))}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl sm:text-2xl font-bold text-white">Rekber-Game Admin</h1>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 rounded-full text-xs">
                  <span className={`w-2 h-2 rounded-full ${live ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
                  <span className={live ? 'text-emerald-400' : 'text-red-400'}>
                    {live ? 'Live' : 'Connecting...'}
                  </span>
                </div>
              </div>
              <p className="text-slate-500 text-sm mt-1">Dashboard real-time monitoring</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  className="w-48 sm:w-64 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    ×
                  </button>
                )}
              </div>
              <Button onClick={fetchData}>
                🔄 Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Message Alert */}
      {message && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-4">
          <div className={`p-4 rounded-lg border ${
            message.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-400'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          }`}>
            {message.text}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon="💰" label="Deposit Pending" value={pendingDep} color="amber" />
          <StatCard icon="🏧" label="WD Pending" value={pendingWd} color="purple" />
          <StatCard icon="🏠" label="Room Aktif" value={activeRooms} color="cyan" />
          <StatCard icon="👥" label="Total User" value={totalUsers} color="slate" />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-slate-800 mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap
                border-b-2 transition-all
                ${activeTab === tab.id
                  ? 'text-cyan-400 border-cyan-400'
                  : 'text-slate-400 border-transparent hover:text-slate-300'
                }
              `}
            >
              <span>{tab.icon}</span>
              {tab.label}
              {tab.count > 0 && activeTab !== tab.id && (
                <span className={`px-2 py-0.5 rounded-full text-xs ${
                  tab.id === 'rooms' ? 'bg-red-500' : 'bg-amber-500'
                } text-white`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ROOMS TABLE */}
        {activeTab === 'rooms' && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-800/80">
                    <th className="px-4 py-3 text-left">ID</th>
                    <th className="px-4 py-3 text-left">Room</th>
                    <th className="px-4 py-3 text-left">Key</th>
                    <th className="px-4 py-3 text-left">Seller</th>
                    <th className="px-4 py-3 text-left">Buyer</th>
                    <th className="px-4 py-3 text-left">Nominal</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left hidden lg:table-cell">Keterangan</th>
                    <th className="px-4 py-3 text-left">Waktu</th>
                    <th className="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {fRoom.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="px-4 py-12 text-center text-slate-500">Tidak ada room</td>
                    </tr>
                  ) : fRoom.map(r => (
                    <tr key={r.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">#{r.id}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-sm bg-slate-700 px-2 py-1 rounded">{r.id_room}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-amber-400">{r.key_room}</td>
                      <td className="px-4 py-3">{r.nama_seller}</td>
                      <td className="px-4 py-3">{r.nama_buyer || <span className="text-slate-500">-</span>}</td>
                      <td className="px-4 py-3 text-emerald-400 font-semibold">{money(r.nominal_transaksi)}</td>
                      <td className="px-4 py-3"><StatusBadge status={r.status_transaksi} /></td>
                      <td className="px-4 py-3 text-sm text-slate-400 hidden lg:table-cell">{r.keterangan || '-'}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{formatDate(r.created_at)}</td>
                      <td className="px-4 py-3">
                        {!['SELESAI', 'COMPLETED', 'RELEASED', 'CANCELLED', 'REJECTED'].includes(r.status_transaksi?.toUpperCase()) && (
                          <div className="flex items-center justify-center gap-2">
                            {r.nama_buyer && r.nama_buyer !== 'BELUM_ADA' && r.status_transaksi === 'MENUNGGU_DANA' && (
                              <Button variant="info" disabled={processing === r.id} onClick={() => handleAction('room', r.id, 'lock')}>
                                🔒 Lock
                              </Button>
                            )}
                            {r.status_transaksi === 'LOCKED' && (
                              <Button variant="primary" disabled={processing === r.id} onClick={() => handleAction('room', r.id, 'release')}>
                                ✅ Release
                              </Button>
                            )}
                            <Button variant="danger" disabled={processing === r.id} onClick={() => handleAction('room', r.id, 'cancel')}>
                              ✕ Cancel
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DEPOSITS TABLE */}
        {activeTab === 'deposits' && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-800/80">
                    <th className="px-4 py-3 text-left font-semibold text-slate-300">ID</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-300">User</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-300">Jumlah</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-300">Bank</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-300">Atas Nama</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-300">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-300">Waktu</th>
                    <th className="px-4 py-3 text-center font-semibold text-slate-300">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {fDep.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <span className="text-4xl">💰</span>
                          <p className="text-slate-500">Tidak ada deposit</p>
                        </div>
                      </td>
                    </tr>
                  ) : fDep.map(d => (
                    <tr key={d.id} className="hover:bg-slate-700/30 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">#{d.id}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-white">{d.nama_user}</div>
                        <div className="text-xs text-slate-500">{d.no_wa || '-'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-emerald-400 font-bold text-lg">{money(d.jumlah_deposit)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-white">{d.nama_bank || '-'}</div>
                        <div className="text-xs text-slate-500">{d.metode_deposit || '-'}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{d.atas_nama || '-'}</td>
                      <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                      <td className="px-4 py-3">
                        <div className="text-sm text-slate-400">{formatDate(d.created_at)}</div>
                      </td>
                      <td className="px-4 py-3">
                        {d.status?.toUpperCase() === 'PENDING' && (
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleAction('deposit', d.id, 'approve')}
                              disabled={processing === d.id}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition-colors"
                            >
                              {processing === d.id ? '...' : '✓ Approve'}
                            </button>
                            <button
                              onClick={() => handleAction('deposit', d.id, 'reject')}
                              disabled={processing === d.id}
                              className="px-3 py-1.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition-colors"
                            >
                              {processing === d.id ? '...' : '✕ Reject'}
                            </button>
                          </div>
                        )}
                        {d.status?.toUpperCase() !== 'PENDING' && (
                          <span className="text-xs text-slate-500">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {fDep.length > 0 && (
              <div className="px-4 py-3 bg-slate-800/50 border-t border-slate-700/50 text-sm text-slate-500">
                Total: {fDep.length} deposit
              </div>
            )}
          </div>
        )}

        {/* WITHDRAWALS TABLE */}
        {activeTab === 'withdrawals' && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-800/80">
                    <th className="px-4 py-3 text-left">ID</th>
                    <th className="px-4 py-3 text-left">User</th>
                    <th className="px-4 py-3 text-left">Jumlah</th>
                    <th className="px-4 py-3 text-left">Bank</th>
                    <th className="px-4 py-3 text-left">Rekening</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Waktu</th>
                    <th className="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {fWd.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-4 py-12 text-center text-slate-500">Tidak ada penarikan</td>
                    </tr>
                  ) : fWd.map(w => (
                    <tr key={w.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">#{w.id}</td>
                      <td className="px-4 py-3">{w.nama_user}</td>
                      <td className="px-4 py-3 text-red-400 font-semibold">{money(w.jumlah_penarikan)}</td>
                      <td className="px-4 py-3">{w.nama_bank}</td>
                      <td className="px-4 py-3 font-mono text-sm">{w.nomor_rekening}</td>
                      <td className="px-4 py-3"><StatusBadge status={w.status} /></td>
                      <td className="px-4 py-3 text-sm text-slate-500">{formatDate(w.created_at)}</td>
                      <td className="px-4 py-3">
                        {w.status?.toUpperCase() === 'PENDING' && (
                          <div className="flex items-center justify-center gap-2">
                            <Button variant="primary" disabled={processing === w.id} onClick={() => handleAction('withdrawal', w.id, 'approve')}>
                              ✓ Approve
                            </Button>
                            <Button variant="danger" disabled={processing === w.id} onClick={() => handleAction('withdrawal', w.id, 'reject')}>
                              ✕ Reject
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS TABLE */}
        {activeTab === 'users' && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-800/80">
                    <th className="px-4 py-3 text-left">ID</th>
                    <th className="px-4 py-3 text-left">Nama User</th>
                    <th className="px-4 py-3 text-left">Saldo</th>
                    <th className="px-4 py-3 text-left">No. WA</th>
                    <th className="px-4 py-3 text-left hidden md:table-cell">Facebook</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">#{u.id}</td>
                      <td className="px-4 py-3 font-medium">{u.nama_user}</td>
                      <td className="px-4 py-3 text-emerald-400 font-semibold">{money(u.saldo_deposit)}</td>
                      <td className="px-4 py-3">{u.no_wa || '-'}</td>
                      <td className="px-4 py-3 hidden md:table-cell">{u.nama_facebook || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
