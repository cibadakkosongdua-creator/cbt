-- ============================================================
-- Smart CBT — Consolidated Fix for submit_exam RPC
-- Jalankan file ini di Supabase SQL Editor
-- ============================================================

-- 1. Pastikan kolom anti_cheat_enabled tersedia di tabel settings
ALTER TABLE settings
ADD COLUMN IF NOT EXISTS anti_cheat_enabled BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE settings
SET anti_cheat_enabled = TRUE
WHERE anti_cheat_enabled IS NULL;

-- 2. Perbaikan fungsi RPC submit_exam (Atomic & Sinkron dengan client)
CREATE OR REPLACE FUNCTION submit_exam(
  p_student_id TEXT,
  p_mapel TEXT,
  p_mode TEXT,
  p_answers JSONB,
  p_doubtful JSONB,
  p_timeLeft INTEGER,
  p_durationLimit INTEGER
) RETURNS JSONB AS $$
DECLARE
  v_score NUMERIC := 0;
  v_correct NUMERIC := 0;
  v_total INTEGER := 0;
  v_earned_xp INTEGER := 50; -- Base XP (SUBMIT_EXAM)
  v_current_xp INTEGER := 0;
  v_remaining_xp INTEGER := 0;
  v_xp_needed INTEGER := 100;
  v_new_level INTEGER := 1;
  v_pass_score INTEGER := 70;
  v_partial_pgk BOOLEAN := FALSE;
  v_is_lulus BOOLEAN := FALSE;
  v_result_id TEXT;
  v_q RECORD;
  v_user_ans JSONB;
  v_q_ids TEXT[] := '{}';
  v_exam_config RECORD;
BEGIN
  -- 1. Ambil config ujian
  SELECT * INTO v_exam_config FROM settings WHERE id = 1;
  v_pass_score := COALESCE(v_exam_config.min_score, 70);
  v_partial_pgk := COALESCE(v_exam_config.partial_scoring_pgk, FALSE);

  -- 2. Hitung Skor (Server-Side)
  FOR v_q IN SELECT * FROM questions WHERE LOWER(subtes) = LOWER(p_mapel) LOOP
    v_total := v_total + 1;
    v_q_ids := array_append(v_q_ids, v_q.id::text);
    v_user_ans := p_answers->(v_q.id::text);

    IF v_user_ans IS NOT NULL AND jsonb_typeof(v_user_ans) <> 'null' THEN
      -- PG Scoring (mendukung index angka 0..4 maupun huruf A..E; skalar atau array)
      IF v_q.type = 'PG' THEN
        DECLARE
          v_answer_text TEXT := TRIM(COALESCE(
            CASE WHEN jsonb_typeof(v_q.answer) = 'array' THEN v_q.answer->>0 ELSE v_q.answer#>>'{}' END,
            ''
          ));
          v_user_text TEXT := TRIM(COALESCE(
            CASE WHEN jsonb_typeof(v_user_ans) = 'array' THEN v_user_ans->>0 ELSE v_user_ans#>>'{}' END,
            ''
          ));
        BEGIN
          IF v_answer_text <> '' AND v_user_text <> '' THEN
            IF v_answer_text ~ '^[A-Ea-e]$' THEN
              IF UPPER(chr(65 + (v_user_text::integer))) = UPPER(v_answer_text) THEN
                v_correct := v_correct + 1;
              END IF;
            ELSE
              IF v_user_text::integer = v_answer_text::integer THEN
                v_correct := v_correct + 1;
              END IF;
            END IF;
          END IF;
        EXCEPTION WHEN OTHERS THEN
          -- Abaikan jika format jawaban tidak valid
          NULL;
        END;

      -- PGK Scoring (tidak sensitif urutan + mendukung partial_scoring_pgk)
      ELSIF v_q.type = 'PGK' THEN
        IF jsonb_typeof(v_user_ans) = 'array' AND jsonb_typeof(v_q.answer) = 'array' THEN
          DECLARE
            v_sorted_user TEXT[];
            v_sorted_corr TEXT[];
            v_corr_count INTEGER := 0;
            v_right_picked INTEGER := 0;
            v_wrong_picked INTEGER := 0;
          BEGIN
            SELECT array_agg(val ORDER BY val) INTO v_sorted_user
            FROM (SELECT DISTINCT TRIM(elem) AS val FROM jsonb_array_elements_text(v_user_ans) AS elem) u;

            SELECT array_agg(val ORDER BY val) INTO v_sorted_corr
            FROM (SELECT DISTINCT TRIM(elem) AS val FROM jsonb_array_elements_text(v_q.answer) AS elem) c;

            v_corr_count := COALESCE(array_length(v_sorted_corr, 1), 0);

            IF v_partial_pgk AND v_corr_count > 0 AND v_sorted_user IS NOT NULL THEN
              SELECT COUNT(*) INTO v_right_picked
              FROM unnest(v_sorted_user) AS u
              WHERE u = ANY(v_sorted_corr);

              SELECT COUNT(*) INTO v_wrong_picked
              FROM unnest(v_sorted_user) AS u
              WHERE NOT (u = ANY(v_sorted_corr));

              v_correct := v_correct + GREATEST(0, (v_right_picked - v_wrong_picked)::numeric / v_corr_count);
            ELSIF v_corr_count > 0 AND v_sorted_user = v_sorted_corr THEN
              v_correct := v_correct + 1;
            END IF;
          END;
        END IF;

      -- ISIAN Scoring (skalar JSONB pakai #>> '{}')
      ELSIF v_q.type = 'ISIAN' THEN
        DECLARE
          v_user_str TEXT := LOWER(TRIM(COALESCE(
            CASE WHEN jsonb_typeof(v_user_ans) = 'array' THEN v_user_ans->>0 ELSE v_user_ans#>>'{}' END,
            ''
          )));
          v_corr_str TEXT := LOWER(TRIM(COALESCE(
            CASE WHEN jsonb_typeof(v_q.answer) = 'array' THEN v_q.answer->>0 ELSE v_q.answer#>>'{}' END,
            ''
          )));
        BEGIN
          IF v_corr_str <> '' AND v_user_str = v_corr_str THEN
            v_correct := v_correct + 1;
          END IF;
        END;

      -- JODOH Scoring (dengan guard NULL / array kosong)
      ELSIF v_q.type = 'JODOH' THEN
        DECLARE
          v_jodoh_correct BOOLEAN := TRUE;
          v_pair_idx INTEGER := 0;
          v_pairs_count INTEGER := 0;
        BEGIN
          IF jsonb_typeof(v_q.pairs) = 'array' THEN
            v_pairs_count := jsonb_array_length(v_q.pairs);
          END IF;

          IF v_pairs_count > 0 THEN
            WHILE v_pair_idx < v_pairs_count LOOP
              IF (v_user_ans->>v_pair_idx::text)::integer IS DISTINCT FROM v_pair_idx THEN
                v_jodoh_correct := FALSE;
                EXIT;
              END IF;
              v_pair_idx := v_pair_idx + 1;
            END LOOP;
            IF v_jodoh_correct THEN
              v_correct := v_correct + 1;
            END IF;
          END IF;
        EXCEPTION WHEN OTHERS THEN
          NULL;
        END;

      -- BS Scoring (Benar/Salah, dengan guard NULL / array kosong)
      ELSIF v_q.type = 'BS' THEN
        DECLARE
          v_bs_correct BOOLEAN := TRUE;
          v_stmt_json JSONB;
          v_stmt_count INTEGER := 0;
          v_idx INTEGER := 0;
        BEGIN
          IF jsonb_typeof(v_q.statements) = 'array' THEN
            v_stmt_count := jsonb_array_length(v_q.statements);
          END IF;

          IF v_stmt_count > 0 THEN
            FOR v_stmt_json IN SELECT jsonb_array_elements(v_q.statements) LOOP
              IF (v_user_ans->>v_idx::text)::boolean IS DISTINCT FROM (v_stmt_json->>'isTrue')::boolean THEN
                v_bs_correct := FALSE;
                EXIT;
              END IF;
              v_idx := v_idx + 1;
            END LOOP;
            IF v_bs_correct THEN
              v_correct := v_correct + 1;
            END IF;
          END IF;
        EXCEPTION WHEN OTHERS THEN
          NULL;
        END;
      END IF;
    END IF;
  END LOOP;

  -- 3. Final Score
  IF v_total > 0 THEN
    v_score := ROUND((v_correct / v_total) * 100);
  END IF;

  -- 4. XP Calculation
  IF v_score >= 100 THEN v_earned_xp := v_earned_xp + 100;
  ELSIF v_score >= 90 THEN v_earned_xp := v_earned_xp + 75;
  END IF;

  IF v_score >= v_pass_score THEN
    v_earned_xp := v_earned_xp + 25;
    v_is_lulus := TRUE;
  ELSE
    v_is_lulus := FALSE;
  END IF;

  -- 5. Update Student XP & Level (rumus progresif sama dengan src/lib/achievements.js)
  SELECT COALESCE(xp, 0) INTO v_current_xp FROM students WHERE id = p_student_id;
  v_current_xp := v_current_xp + v_earned_xp;

  v_remaining_xp := v_current_xp;
  v_new_level := 1;
  v_xp_needed := 100;
  WHILE v_remaining_xp >= v_xp_needed LOOP
    v_remaining_xp := v_remaining_xp - v_xp_needed;
    v_new_level := v_new_level + 1;
    v_xp_needed := v_new_level * 100;
  END LOOP;

  UPDATE students SET xp = v_current_xp, level = v_new_level WHERE id = p_student_id;

  -- 6. Insert Result
  v_result_id := p_student_id || '_' || floor(extract(epoch from now()) * 1000)::bigint::text;
  INSERT INTO results (
    id, student_id, student_name, kelas, exam_name, exam_type, subtes,
    mode, answers, score, correct, total, pass_score, duration,
    duration_limit, submitted_at, doubtful, question_ids
  )
  SELECT
    v_result_id, p_student_id, name, kelas, v_exam_config.title, v_exam_config.exam_type, p_mapel,
    p_mode, p_answers, v_score, ROUND(v_correct, 2), v_total, v_pass_score,
    GREATEST(1, ROUND((p_durationLimit - p_timeLeft)::numeric / 60)),
    GREATEST(1, ROUND(p_durationLimit::numeric / 60)),
    now(), p_doubtful, to_jsonb(v_q_ids)
  FROM students WHERE id = p_student_id;

  -- 7. Bersihkan sesi live monitor
  DELETE FROM sessions WHERE id = p_student_id;

  RETURN jsonb_build_object(
    'id', v_result_id,
    'score', v_score,
    'correct', ROUND(v_correct, 2),
    'total', v_total,
    'earnedXp', v_earned_xp,
    'newXp', v_current_xp,
    'newLevel', v_new_level,
    'isLulus', v_is_lulus
  );
END;
$$ LANGUAGE plpgsql;
