// HM Sub 2 AI gateway — Cloudflare Worker
// Configure GEMINI_API_KEY as a Worker secret. Never place provider keys in the PWA.
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return reply({ error: "Method not allowed" }, 405, cors);
    if (!env.GEMINI_API_KEY) return reply({ error: "AI belum dikonfigurasi di backend." }, 503, cors);
    try {
      const body = await request.json();
      if (!body.image || !body.mimeType || !/^image\//.test(body.mimeType)) return reply({ error: "Foto tidak valid." }, 400, cors);
      // Basic request-size guard. Client should resize/compress large images.
      if (body.image.length > 5_000_000) return reply({ error: "Foto terlalu besar. Coba foto dengan resolusi lebih kecil." }, 413, cors);
      const prompt = `Identifikasi makanan pada foto. Balas HANYA JSON valid berbahasa Indonesia dengan struktur:
{"name":"nama makanan","portion":"perkiraan porsi dan asumsi","calories":0,"protein_g":0,"carbs_g":0,"fat_g":0,"confidence":"rendah|sedang|tinggi","notes":"ketidakpastian yang terlihat"}
Berikan estimasi konservatif. Jangan mengklaim berat atau bahan tersembunyi secara pasti. Bila tidak yakin, confidence rendah dan jelaskan asumsi. Angka nutrisi adalah perkiraan, bukan diagnosis.`;
      const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + env.GEMINI_API_KEY;
      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: body.mimeType, data: body.image } }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 }
        })
      });
      if (!upstream.ok) return reply({ error: "Penyedia AI gagal merespons.", providerStatus: upstream.status }, 502, cors);
      const raw = await upstream.json();
      const text = raw?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
      const result = JSON.parse(text);
      return reply(result, 200, cors);
    } catch (e) {
      return reply({ error: "Gagal menganalisis foto.", detail: String(e.message || e) }, 500, cors);
    }
  }
};
function reply(data, status, cors) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
