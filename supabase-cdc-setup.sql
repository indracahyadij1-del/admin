-- =============================================
-- CDC Setup untuk Supabase - Tambahan kolom updated_at
-- Jalankan di Supabase SQL Editor
-- =============================================

-- 1. Buat function untuk auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 2. Tambah kolom updated_at ke setiap tabel

-- transaksi_rekber
ALTER TABLE transaksi_rekber ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- posting_dagaan
ALTER TABLE posting_dagaan ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- data_user
ALTER TABLE data_user ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- transaksi_penarikan
ALTER TABLE transaksi_penarikan ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- transaksi_deposit
ALTER TABLE transaksi_deposit ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- users_rekber
ALTER TABLE users_rekber ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Buat trigger untuk setiap tabel

-- Trigger untuk transaksi_rekber
DROP TRIGGER IF EXISTS update_transaksi_rekber_updated_at ON transaksi_rekber;
CREATE TRIGGER update_transaksi_rekber_updated_at
    BEFORE UPDATE ON transaksi_rekber
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger untuk posting_dagaan
DROP TRIGGER IF EXISTS update_posting_dagaan_updated_at ON posting_dagaan;
CREATE TRIGGER update_posting_dagaan_updated_at
    BEFORE UPDATE ON posting_dagaan
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger untuk data_user
DROP TRIGGER IF EXISTS update_data_user_updated_at ON data_user;
CREATE TRIGGER update_data_user_updated_at
    BEFORE UPDATE ON data_user
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger untuk transaksi_penarikan
DROP TRIGGER IF EXISTS update_transaksi_penarikan_updated_at ON transaksi_penarikan;
CREATE TRIGGER update_transaksi_penarikan_updated_at
    BEFORE UPDATE ON transaksi_penarikan
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger untuk transaksi_deposit
DROP TRIGGER IF EXISTS update_transaksi_deposit_updated_at ON transaksi_deposit;
CREATE TRIGGER update_transaksi_deposit_updated_at
    BEFORE UPDATE ON transaksi_deposit
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger untuk users_rekber
DROP TRIGGER IF EXISTS update_users_rekber_updated_at ON users_rekber;
CREATE TRIGGER update_users_rekber_updated_at
    BEFORE UPDATE ON users_rekber
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 4. Set initial updated_at untuk semua existing records
UPDATE transaksi_rekber SET updated_at = NOW() WHERE updated_at IS NULL;
UPDATE posting_dagaan SET updated_at = NOW() WHERE updated_at IS NULL;
UPDATE data_user SET updated_at = NOW() WHERE updated_at IS NULL;
UPDATE transaksi_penarikan SET updated_at = NOW() WHERE updated_at IS NULL;
UPDATE transaksi_deposit SET updated_at = NOW() WHERE updated_at IS NULL;
UPDATE users_rekber SET updated_at = NOW() WHERE updated_at IS NULL;

-- =============================================
-- VERIFIKASI
-- =============================================
-- Cek apakah trigger sudah aktif:
SELECT tgname, tablename FROM pg_trigger
WHERE tgname LIKE 'update_%_updated_at';

-- Cek apakah kolom updated_at ada:
SELECT table_name FROM information_schema.columns
WHERE column_name = 'updated_at' AND table_schema = 'public';
