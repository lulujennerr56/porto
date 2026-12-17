-- =====================================================================
-- SUPABASE SCHEMA — PORTFOLIO LU'LU UL WAFIROH
-- Tabel penampung pesan pengunjung dari formulir kontak.
--
-- CARA PAKAI:
-- 1. Buka dashboard Supabase > SQL Editor > New query.
-- 2. Tempel seluruh isi file ini, lalu klik "Run".
--
-- KEAMANAN:
-- - Row Level Security (RLS) AKTIF.
-- - Pengunjung (role anon) HANYA dapat INSERT (mengirim pesan).
-- - Tidak ada policy SELECT untuk anon, sehingga pengunjung tidak dapat
--   membaca pesan pengunjung lain.
-- - Hanya pemilik akun (email terdaftar) yang dapat membaca pesan.
-- =====================================================================

-- ---------------------------- 1. TABEL -------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT messages_name_length
        CHECK (char_length(trim(name)) BETWEEN 2 AND 100),
    CONSTRAINT messages_email_format
        CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT messages_message_length
        CHECK (char_length(trim(message)) BETWEEN 5 AND 1000)
);

-- Mempercepat penelusuran daftar pesan terbaru oleh pemilik
CREATE INDEX IF NOT EXISTS messages_created_at_idx
    ON public.messages (created_at DESC);

-- ------------------------- 2. ROW LEVEL SECURITY ---------------------
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Bersihkan policy lama (bila file ini dijalankan ulang)
DROP POLICY IF EXISTS "Allow public read messages" ON public.messages;
DROP POLICY IF EXISTS "Allow public insert messages" ON public.messages;
DROP POLICY IF EXISTS "anon dapat mengirim pesan" ON public.messages;
DROP POLICY IF EXISTS "pemilik dapat membaca pesan" ON public.messages;

-- Pengunjung (anon) hanya boleh MENGIRIM pesan
CREATE POLICY "anon dapat mengirim pesan"
    ON public.messages
    FOR INSERT
    TO anon
    WITH CHECK (true);

-- Pemilik (authenticated dengan email tertentu) boleh MEMBACA pesan.
-- GANTI alamat email di bawah dengan email akun Supabase Anda.
CREATE POLICY "pemilik dapat membaca pesan"
    ON public.messages
    FOR SELECT
    TO authenticated
    USING (auth.jwt() ->> 'email' = 'luluulwafiroh@gmail.com');

-- Catatan: tidak ada policy UPDATE/DELETE untuk anon, sehingga pesan yang
-- sudah masuk tidak dapat diubah atau dihapus oleh pengunjung.

-- ------------------------ 3. HAK AKSES TABEL -------------------------
GRANT INSERT ON TABLE public.messages TO anon;
GRANT SELECT ON TABLE public.messages TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.messages_id_seq TO anon;

-- =====================================================================
-- KONTEN AWAL (OPSIONAL)
-- Jalankan hanya bila Anda ingin mengisi data contoh untuk pengujian.
-- Hapus tanda komentar (--) untuk mengaktifkan.
-- =====================================================================
-- INSERT INTO public.messages (name, email, message) VALUES
-- ('Contoh Pengunjung', 'contoh@email.com', 'Ini contoh pesan untuk menguji tampilan data di dashboard Supabase.');
