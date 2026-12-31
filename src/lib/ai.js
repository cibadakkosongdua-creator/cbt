const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.0-flash-lite"];

export const callGemini = async (prompt) => {
  if (!API_KEY || !String(API_KEY).trim()) {
    throw new Error("VITE_GEMINI_API_KEY belum diatur di file .env / Vercel.");
  }

  let lastError = null;

  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(API_KEY.trim())}`;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
          },
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg = data?.error?.message || `HTTP ${response.status}`;
        lastError = new Error(`[${model}] ${msg}`);
        // Coba model berikutnya jika model tidak ditemukan / sudah pensiun
        if (response.status === 404 || response.status === 429) continue;
        throw lastError;
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        lastError = new Error(`[${model}] Respons AI kosong.`);
        continue;
      }

      return text;
    } catch (err) {
      lastError = err;
      console.error(`[AI] Error calling ${model}:`, err);
    }
  }

  throw lastError || new Error("Gagal menghubungi layanan AI Gemini.");
};
