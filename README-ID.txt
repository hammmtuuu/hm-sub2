HM SUB 2 V2.0 — STAGING BUILD
============================

PENTING
- Ini paket STAGING untuk dites di branch v2-staging.
- Jangan merge ke main / jangan pindahkan GitHub Pages sebelum tes.
- PWA ini belum otomatis terhubung ke AI sampai backend Worker disiapkan.
- Data aplikasi disimpan di localStorage browser perangkat. Ekspor backup rutin.
- Kunci API tidak boleh ditaruh di index.html atau app.js.

ISI
- index.html, styles.css, app.js: PWA
- manifest.webmanifest, sw.js, icon*: instalasi dan offline cache
- worker/: Cloudflare Worker AI gateway (Gemini API)

UPLOAD KE GITHUB
1. Buka repository hm-sub2, pilih branch v2-staging.
2. Add file > Upload files.
3. Upload semua isi folder paket ini ke root repository, bukan folder pembungkus hm-sub2-v2.
4. Pastikan index.html, app.js, styles.css, manifest.webmanifest, sw.js ada di root.
5. Upload folder worker beserta isinya.
6. Commit changes ke v2-staging.
7. Jangan ubah GitHub Pages; Pages tetap di main untuk saat ini.

TES STAGING TANPA MENGGANGGU MAIN
GitHub Pages biasanya hanya menerbitkan branch/folder yang dipilih. Untuk preview staging, cara paling aman adalah gunakan GitHub Actions/preview terpisah atau uji lokal dengan server statis. Jangan ubah Pages yang sedang live sebelum rencana preview disiapkan.

BACKEND AI (OPSIONAL, SETELAH PWA DITES)
Persyaratan: Node.js dan Wrangler CLI.
1. Masuk folder worker.
2. Jalankan: npm install -g wrangler
3. Login: wrangler login
4. Tambahkan secret: wrangler secret put GEMINI_API_KEY
5. Deploy: wrangler deploy
6. Salin URL Worker yang muncul, tambahkan /analyze ke URL itu.
7. Masukkan URL tersebut di tab Data > Backend AI dalam aplikasi.
Catatan: cek ketentuan dan kuota gratis Gemini API terbaru sebelum digunakan. Kuota gratis tidak dijamin permanen; pantau billing/usage di akun provider. Jangan aktifkan billing tanpa sengaja.

FITUR
- Dashboard race 30 Mei 2027
- Running log dan kerangka 21 minggu
- Gym tracker
- Food diary dan form nutrisi
- Scan foto semi-otomatis (memerlukan Worker + Gemini API key)
- Recovery check-in
- Export/import JSON

BATASAN / KESELAMATAN
- Kalori dari foto hanyalah estimasi. Porsi, minyak, saus, dan bahan tersembunyi sulit dipastikan dari foto.
- AI tidak menggantikan ahli gizi atau tenaga medis.
- Program latihan adalah kerangka, bukan preskripsi individual. Kurangi atau hentikan latihan bila nyeri mengubah cara berlari atau muncul gejala tidak biasa.
- Versi ini tidak menghapus legacy keys hm_done, hm_race, hm_week; namun belum mengimpor otomatis checklist lama ke struktur V2.
- Gunakan Export JSON sebelum update besar atau pindah perangkat.
