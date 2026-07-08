export default function HomePage() {
  return (
    <main style={{ minHeight: '100vh', padding: 32, background: '#08111f', color: '#e5eefb', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <p style={{ margin: 0, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase', color: '#7dd3fc' }}>
          Rekber Admin
        </p>
        <h1 style={{ margin: '12px 0 16px', fontSize: 42, lineHeight: 1.1 }}>Panel admin rekber game</h1>
        <p style={{ maxWidth: 720, margin: '0 0 24px', fontSize: 16, lineHeight: 1.7, color: '#94a3b8' }}>
          Buka dashboard operasional untuk memproses deposit, memantau room, dan menangani penarikan dana.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a href="/users/rekber-game" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: '0 18px', borderRadius: 10, background: '#38bdf8', color: '#08111f', textDecoration: 'none', fontWeight: 700 }}>
            Buka dashboard
          </a>
          <a href="/api/admin/deposits" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, padding: '0 18px', borderRadius: 10, border: '1px solid #22314a', color: '#e5eefb', textDecoration: 'none', fontWeight: 600 }}>
            Lihat data deposit
          </a>
        </div>
      </div>
    </main>
  );
}
