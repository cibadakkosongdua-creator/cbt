-- ============================================================
-- Smart CBT — Optional Security Hardening SQL (Fase 2)
-- PENTING: JANGAN jalankan sebelum menguji & menyesuaikan client
-- Login.jsx / ExamRoom.jsx untuk memakai RPC berikut!
-- ============================================================

-- 1. RPC Login Siswa yang aman (tidak perlu expose kolom password ke browser)
CREATE OR REPLACE FUNCTION student_login(
  p_nisn TEXT,
  p_password TEXT
) RETURNS JSONB AS $$
DECLARE
  v_student RECORD;
BEGIN
  SELECT id, name, kelas, nisn, tempat_lahir, tanggal_lahir,
         photo_url, active_border, xp, level, unlocked_items, password
  INTO v_student
  FROM students
  WHERE id = p_nisn;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'NISN tidak terdaftar!');
  END IF;

  IF v_student.password <> p_password THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Password salah!');
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'student', jsonb_build_object(
      'id', v_student.id,
      'name', v_student.name,
      'kelas', v_student.kelas,
      'nisn', v_student.nisn,
      'tempat_lahir', v_student.tempat_lahir,
      'tanggal_lahir', v_student.tanggal_lahir,
      'photo_url', v_student.photo_url,
      'active_border', COALESCE(v_student.active_border, 'none'),
      'xp', COALESCE(v_student.xp, 0),
      'level', COALESCE(v_student.level, 1),
      'unlocked_items', COALESCE(v_student.unlocked_items, '["avatar_1","avatar_2","avatar_3","avatar_4","border_none"]'::jsonb)
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. RPC Ambil Soal Ujian TANPA kunci jawaban (answer) & TANPA flag isTrue pada BS
CREATE OR REPLACE FUNCTION get_exam_questions(
  p_mapel TEXT
) RETURNS TABLE (
  id UUID,
  type TEXT,
  subtes TEXT,
  question JSONB,
  options JSONB,
  image TEXT,
  stimulus JSONB,
  difficulty TEXT,
  pairs JSONB,
  statements JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    q.id,
    q.type,
    q.subtes,
    q.question,
    q.options,
    q.image,
    q.stimulus,
    q.difficulty,
    q.pairs,
    CASE
      WHEN jsonb_typeof(q.statements) = 'array' THEN
        (SELECT jsonb_agg(jsonb_build_object('text', elem->>'text'))
         FROM jsonb_array_elements(q.statements) AS elem)
      ELSE NULL
    END AS statements
  FROM questions q
  WHERE LOWER(q.subtes) = LOWER(p_mapel);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Setelah frontend beralih ke RPC student_login & get_exam_questions:
-- DROP POLICY IF EXISTS "Siswa read access" ON students;
-- DROP POLICY IF EXISTS "Siswa update profile" ON students;
-- DROP POLICY IF EXISTS "Siswa read access" ON questions;
-- DROP POLICY IF EXISTS "Siswa admin check" ON admins;
-- DROP POLICY IF EXISTS "Siswa write access" ON results;
-- GRANT EXECUTE ON FUNCTION student_login(TEXT, TEXT) TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION get_exam_questions(TEXT) TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION submit_exam(TEXT, TEXT, TEXT, JSONB, JSONB, INTEGER, INTEGER) TO anon, authenticated;
