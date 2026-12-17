/* =====================================================================
   KONFIGURASI SUPABASE
   ---------------------------------------------------------------------
   LANGKAH PENGATURAN (hanya sekali):
   1. Buat proyek baru di https://supabase.com
   2. Buka menu Project Settings > API, lalu salin:
        - Project URL          -> isi ke SUPABASE_URL
        - anon / public key    -> isi ke SUPABASE_ANON_KEY
   3. Buka menu SQL Editor, jalankan seluruh isi file supabase_schema.sql
      (membuat tabel "messages", mengaktifkan RLS, dan policy insert).

   PENTING:
   - Gunakan HANYA anon/public key di file ini.
   - JANGAN pernah menuliskan service_role key di frontend, karena key
     tersebut dapat membaca dan menghapus seluruh data pesan.
   - anon key aman dipublikasikan selama Row Level Security aktif dan
     policy hanya mengizinkan INSERT (sesuai supabase_schema.sql).
   ===================================================================== */

window.SUPABASE_URL = "https://wxffozshuddpdslyjjtg.supabase.co/rest/v1/";
window.SUPABASE_ANON_KEY = "sb_publishable_4DPhprBNc1l36AjmSDQ5cg_1-SlVLgz";

/* Klien dibuat otomatis. Bila kredensial belum diisi, formulir kontak
   akan menampilkan notifikasi bahwa konfigurasi belum lengkap. */
(function () {
  var url = window.SUPABASE_URL;
  var key = window.SUPABASE_ANON_KEY;
  var sudahDikonfigurasi =
    typeof url === "string" &&
    typeof key === "string" &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) &&
    !/GANTI-DENGAN/i.test(url) &&
    !/GANTI-DENGAN/i.test(key) &&
    key.length > 40;

  if (!sudahDikonfigurasi || !window.supabase || typeof window.supabase.createClient !== "function") {
    window.supabaseClient = null;
    return;
  }

  window.supabaseClient = window.supabase.createClient(url, key, {
    auth: { persistSession: false },
  });
})();
