import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
  // Verifikasi header Vercel Cron atau Authorization secret
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers?.authorization;
  const isVercelCron = req.headers?.["x-vercel-cron"] === "1";

  if (cronSecret) {
    if (authHeader !== `Bearer ${cronSecret}` && !isVercelCron) {
      return res.status(401).json({ error: "Unauthorized" });
    }
  } else if (process.env.NODE_ENV === "production" && !isVercelCron) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: "Missing Supabase environment variables" });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    const nowMs = Date.now();

    // 1. Cek apakah jadwal ujian (settings.end_at) sudah melewati waktu sekarang
    const { data: settings, error: settingsError } = await supabase
      .from("settings")
      .select("end_at, is_active")
      .eq("id", 1)
      .maybeSingle();

    if (settingsError) throw settingsError;

    const endMs = settings?.end_at ? Date.parse(settings.end_at) : NaN;
    const examScheduleExpired = !Number.isNaN(endMs) && nowMs > endMs;

    let sessionIdsToClose = [];

    if (examScheduleExpired) {
      // Semua sesi aktif harus ditutup jika jadwal ujian berakhir
      const { data: allActive, error: activeError } = await supabase
        .from("sessions")
        .select("id")
        .eq("force_submit", false);
      if (activeError) throw activeError;
      sessionIdsToClose = (allActive || []).map((s) => s.id);

      // Nonaktifkan ujian di settings
      if (settings?.is_active) {
        await supabase.from("settings").update({ is_active: false }).eq("id", 1);
      }
    } else {
      // Tutup sesi yang waktunya habis (time_left <= 0)
      const { data: expiredSessions, error: sessionError } = await supabase
        .from("sessions")
        .select("id")
        .lte("time_left", 0)
        .eq("force_submit", false);
      if (sessionError) throw sessionError;
      sessionIdsToClose = (expiredSessions || []).map((s) => s.id);
    }

    if (sessionIdsToClose.length > 0) {
      const { error: updateError } = await supabase
        .from("sessions")
        .update({ force_submit: true })
        .in("id", sessionIdsToClose);
      if (updateError) throw updateError;
    }

    return res.status(200).json({
      success: true,
      scheduleExpired: examScheduleExpired,
      processed: sessionIdsToClose.length,
    });
  } catch (error) {
    console.error("[auto-close-exams] Error:", error);
    return res.status(500).json({ error: error.message });
  }
}
