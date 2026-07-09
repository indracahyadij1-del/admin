# CDC untuk Supabase Free Tier

## ⚠️ Limitasi Free Tier

Supabase Free Plan **TIDAK mendukung** logical replication, sehingga Debezium CDC tidak bisa digunakan langsung. 

Solusi ini menggunakan **Polling-based CDC** - cara yang работает dengan free tier.

## Arsitektur

```
┌─────────────┐     Poll every 5s      ┌─────────────┐
│   Supabase  │ ◄─────────────────────►│  Supabase   │
│  Database   │      REST API           │   Poller    │
└─────────────┘                        └──────┬──────┘
                                               │
                                               │ Produce
                                               ▼
                                        ┌─────────────┐
                                        │    Kafka    │
                                        │   (KRaft)   │
                                        └─────────────┘
                                               │
                                        ┌──────┴──────┐
                                        │  Kafka UI   │
                                        │  :8080      │
                                        └─────────────┘
```

## Setup

### 1. Jalankan Docker

```bash
docker-compose up -d
```

### 2. Tunggu Kafka Ready (~30 detik)

```bash
docker-compose logs -f kafka
```

### 3. Cek Status

```bash
# Semua service
docker-compose ps

# Kafka UI - http://localhost:8080
```

## Konfigurasi Tabel untuk CDC

Pastikan tabel memiliki kolom `updated_at` dengan trigger. Jalankan di **Supabase SQL Editor**:

```sql
-- 1. Tambah kolom updated_at ke tabel kamu
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Buat trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 3. Set initial value untuk data yang sudah ada
UPDATE users SET updated_at = NOW() WHERE updated_at IS NULL;
```

## Konfigurasi

Edit file `.env`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
KAFKA_BROKER=localhost:9092
POLL_INTERVAL_MS=5000
TABLES_TO_WATCH=users,posts,comments
```

## Topic Structure

Format: `supabase.public.<table_name>`

Contoh:
- `supabase.public.users`
- `supabase.public.posts`

## Message Format

```json
{
  "operation": "UPSERT",
  "data": {
    "id": 1,
    "email": "user@example.com",
    "updated_at": "2024-01-15T10:30:00Z"
  },
  "timestamp": "2024-01-15T10:30:05.000Z",
  "source": "supabase-poller"
}
```

## Troubleshooting

### Kafka tidak mau start

```bash
# Hapus volume dan coba lagi
docker-compose down -v
docker-compose up -d
```

### Poller error "permission denied"

Pastikan `SUPABASE_SERVICE_ROLE_KEY` benar dan memiliki akses.

### Poller tidak kirim messages

Pastikan tabel punya kolom `updated_at`.

## Akses UI

| Service | URL |
|---------|-----|
| Kafka UI | http://localhost:8080 |

## Cleanup

```bash
docker-compose down -v
```
