import React, { useState, useEffect } from "react";
import RichTextEditor from "../../ui/RichTextEditor";
import { renderMath } from "../../lib/utils";

const quillModules = {
  toolbar: [
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["image", "formula"],
    ["clean"],
  ],
  clipboard: {
    matchVisual: false,
  },
};

const quillOptionsModules = {
  toolbar: [["bold", "italic", "strike"], ["formula"]],
};

const TYPE_OPTIONS = [
  { value: "PG", label: "Pilihan Ganda", hint: "Pilih satu jawaban yang paling benar." },
  { value: "PGK", label: "PG Kompleks", hint: "Centang semua jawaban yang benar (bisa lebih dari satu)." },
  { value: "ISIAN", label: "Isian Singkat", hint: "Tulis satu kata/angka kunci yang singkat dan jelas." },
  { value: "JODOH", label: "Menjodohkan", hint: "Tulis pasangan Kiri & Kanan secara sejajar benar — sistem akan mengacaknya otomatis untuk siswa." },
  { value: "BS", label: "Benar / Salah", hint: "Tambahkan pernyataan lalu klik tombol untuk menentukan Benar atau Salah." },
];

const QuestionForm = ({
  form,
  setForm,
  handleSubmit,
  loading,
  editingId,
  resetForm,
  setShowForm,
  kategoriUI,
  setKategoriUI,
  MAPEL_LIST,
  getSubtesLabel,
}) => {
  const [showStimulus, setShowStimulus] = useState(Boolean(form.stimulus));
  const [showImage, setShowImage] = useState(Boolean(form.image));
  const [showExplanation, setShowExplanation] = useState(Boolean(form.explanation));
  const [showLatex, setShowLatex] = useState(false);

  // Sync optional collapsible sections when editing an existing question
  useEffect(() => {
    if (form.stimulus) setShowStimulus(true);
    if (form.image) setShowImage(true);
    if (form.explanation) setShowExplanation(true);
  }, [editingId, form.stimulus, form.image, form.explanation]);

  const activeType = TYPE_OPTIONS.find((t) => t.value === form.type) || TYPE_OPTIONS[0];

  const handleClose = () => {
    setShowForm(false);
    resetForm();
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <i className={`fas ${editingId ? "fa-pen" : "fa-plus"} text-sm`} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? "Edit Soal" : "Buat Soal Baru"}
            </h3>
            <p className="text-xs text-slate-500">
              Ikuti 3 langkah di bawah agar soal rapi dan siap diujikan
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <i className="fas fa-times" /> Tutup
        </button>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6 p-6">
        {/* ═══ LANGKAH 1: PENGATURAN SOAL ═══ */}
        <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-[11px] font-black text-white">
              1
            </span>
            <h4 className="text-sm font-bold text-slate-800">Pengaturan Soal</h4>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Kategori
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/70 p-1">
                {[
                  { id: "TKA", label: "TKA", icon: "fa-brain" },
                  { id: "MAPEL", label: "Mapel", icon: "fa-book" },
                ].map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => {
                      setKategoriUI(k.id);
                      setForm({ ...form, subtes: k.id === "TKA" ? "literasi" : "IPAS" });
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                      kategoriUI === k.id
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    <i className={`fas ${k.icon} text-[10px]`} />
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                {kategoriUI === "TKA" ? "Subtes TKA" : "Mata Pelajaran"}
              </label>
              {kategoriUI === "TKA" ? (
                <select
                  value={form.subtes}
                  onChange={(e) => setForm({ ...form, subtes: e.target.value })}
                  className="input font-semibold"
                >
                  <option value="literasi">🔵 Literasi</option>
                  <option value="numerasi">🟠 Numerasi</option>
                </select>
              ) : (
                <select
                  value={form.subtes}
                  onChange={(e) => setForm({ ...form, subtes: e.target.value })}
                  className="input font-semibold"
                >
                  {MAPEL_LIST.map((m) => (
                    <option key={m} value={m}>
                      {getSubtesLabel(m)}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Tingkat Kesulitan
              </label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="input font-semibold"
              >
                <option value="easy">🟢 Mudah</option>
                <option value="medium">🟡 Sedang</option>
                <option value="hard">🔴 Sulit</option>
              </select>
            </div>
          </div>

          {/* Tipe Soal */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tipe Soal *
            </label>
            <div className="flex flex-wrap gap-2">
              {TYPE_OPTIONS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setForm({ ...form, type: t.value })}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                    form.type === t.value
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ LANGKAH 2: ISI SOAL ═══ */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-[11px] font-black text-white">
                2
              </span>
              <h4 className="text-sm font-bold text-slate-800">Isi Soal</h4>
            </div>

            {/* Optional field toggles */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowStimulus((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  showStimulus
                    ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-700"
                }`}
              >
                <i className="fas fa-book-open mr-1" />
                {showStimulus ? "Sembunyikan Bacaan" : "+ Teks Bacaan"}
              </button>
              <button
                type="button"
                onClick={() => setShowImage((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  showImage
                    ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-700"
                }`}
              >
                <i className="fas fa-image mr-1" />
                {showImage ? "Sembunyikan Gambar" : "+ Gambar"}
              </button>
              <button
                type="button"
                onClick={() => setShowLatex((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  showLatex
                    ? "border-amber-300 bg-amber-50 text-amber-700"
                    : "border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-700"
                }`}
                title="Tampilkan tombol rumus matematika"
              >
                <i className="fas fa-square-root-variable mr-1" />
                Rumus
              </button>
            </div>
          </div>

          {/* Stimulus (Collapsible) */}
          {showStimulus && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Teks Bacaan / Stimulus (Opsional)
              </label>
              <div className="rounded-xl border border-slate-200 bg-white focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
                <RichTextEditor
                  modules={quillModules}
                  value={form.stimulus}
                  onChange={(val) => setForm({ ...form, stimulus: val })}
                  placeholder="Tuliskan wacana, cerita, atau teks pendukung..."
                  className="w-full border-none text-slate-900"
                  showLatexToolbar={showLatex}
                />
              </div>
            </div>
          )}

          {/* Gambar (Collapsible) */}
          {showImage && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                URL Gambar (Opsional)
              </label>
              <input
                type="url"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://contoh.com/gambar-soal.png"
                className="input text-sm"
              />
              {form.image && (
                <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <img
                    src={form.image}
                    alt="Preview gambar soal"
                    className="mx-auto max-h-40 w-auto rounded-lg object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      if (e.currentTarget.nextSibling) {
                        e.currentTarget.nextSibling.style.display = "flex";
                      }
                    }}
                  />
                  <div
                    className="hidden items-center justify-center gap-2 py-3 text-xs text-red-500"
                    style={{ display: "none" }}
                  >
                    <i className="fas fa-exclamation-triangle" />
                    Gambar tidak bisa dimuat. Periksa URL.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pertanyaan Utama */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pertanyaan / Soal *
            </label>
            <div className="rounded-xl border border-slate-200 bg-white focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
              <RichTextEditor
                modules={quillModules}
                value={form.question}
                onChange={(val) => setForm({ ...form, question: val })}
                placeholder="Tuliskan pertanyaan di sini..."
                className="w-full border-none text-slate-900"
                showLatexToolbar={showLatex}
              />
            </div>
          </div>
        </section>

        {/* ═══ LANGKAH 3: PILIHAN & KUNCI JAWABAN ═══ */}
        <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-[11px] font-black text-white">
                3
              </span>
              <h4 className="text-sm font-bold text-slate-800">
                Jawaban &amp; Kunci — {activeType.label}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setShowExplanation((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                showExplanation
                  ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-500 hover:text-slate-700"
              }`}
            >
              <i className="fas fa-lightbulb mr-1" />
              {showExplanation ? "Sembunyikan Pembahasan" : "+ Pembahasan"}
            </button>
          </div>

          {/* Petunjuk singkat per tipe soal */}
          <div className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-700">
            <i className="fas fa-circle-info mt-0.5 shrink-0 text-indigo-500" />
            <span>{activeType.hint}</span>
          </div>

          {/* PG / PGK */}
          {(form.type === "PG" || form.type === "PGK") && (
            <div className="space-y-3">
              {form.options.map((opt, idx) => {
                const isSelected =
                  form.type === "PG"
                    ? form.answer === idx
                    : form.answerMultiple.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                      isSelected
                        ? "border-emerald-300 bg-emerald-50/60"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <label className="mt-2 flex cursor-pointer items-center gap-2 shrink-0">
                      <input
                        type={form.type === "PG" ? "radio" : "checkbox"}
                        name="answer"
                        checked={isSelected}
                        onChange={() => {
                          if (form.type === "PG") {
                            setForm({ ...form, answer: idx });
                          } else {
                            const newMult = form.answerMultiple.includes(idx)
                              ? form.answerMultiple.filter((i) => i !== idx)
                              : [...form.answerMultiple, idx];
                            setForm({ ...form, answerMultiple: newMult });
                          }
                        }}
                        className="h-4 w-4 cursor-pointer accent-emerald-600"
                      />
                      <span
                        className={`w-6 text-sm font-black ${
                          isSelected ? "text-emerald-700" : "text-indigo-600"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}.
                      </span>
                    </label>
                    <div className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white compact-quill focus-within:border-indigo-400">
                      <RichTextEditor
                        modules={quillOptionsModules}
                        value={opt}
                        onChange={(val) => {
                          const newOpts = [...form.options];
                          newOpts[idx] = val;
                          setForm({ ...form, options: newOpts });
                        }}
                        placeholder={`Tulis pilihan ${String.fromCharCode(65 + idx)}...`}
                        className="w-full text-slate-900"
                        showLatexToolbar={showLatex}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ISIAN */}
          {form.type === "ISIAN" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Kunci Jawaban *
              </label>
              <input
                type="text"
                value={form.answerIsian}
                onChange={(e) => setForm({ ...form, answerIsian: e.target.value })}
                placeholder="Contoh: jakarta"
                className="input"
              />
            </div>
          )}

          {/* JODOH */}
          {form.type === "JODOH" && (
            <div className="space-y-3">
              {form.pairs.map((pair, idx) => (
                <div key={idx} className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-semibold text-slate-500">
                      Kiri {idx + 1}
                    </label>
                    <input
                      type="text"
                      value={pair.left}
                      onChange={(e) => {
                        const newPairs = form.pairs.map((p, i) =>
                          i === idx ? { ...p, left: e.target.value } : p
                        );
                        setForm({ ...form, pairs: newPairs });
                      }}
                      placeholder="Misal: Ibu Kota Indonesia"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400"
                    />
                  </div>
                  <i className="fas fa-arrow-right mb-3 text-xs text-slate-300 shrink-0" />
                  <div className="flex-1">
                    <label className="mb-1 block text-xs font-semibold text-slate-500">
                      Pasangan Benar {idx + 1}
                    </label>
                    <input
                      type="text"
                      value={pair.right}
                      onChange={(e) => {
                        const newPairs = form.pairs.map((p, i) =>
                          i === idx ? { ...p, right: e.target.value } : p
                        );
                        setForm({ ...form, pairs: newPairs });
                      }}
                      placeholder="Misal: Jakarta"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={form.pairs.length <= 1}
                    onClick={() =>
                      setForm({
                        ...form,
                        pairs: form.pairs.filter((_, i) => i !== idx),
                      })
                    }
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                    title="Hapus pasangan"
                    aria-label="Hapus pasangan"
                  >
                    <i className="fas fa-trash text-xs" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    pairs: [...form.pairs, { left: "", right: "" }],
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
              >
                <i className="fas fa-plus" /> Tambah Pasangan
              </button>
            </div>
          )}

          {/* BS */}
          {form.type === "BS" && (
            <div className="space-y-3">
              {form.statements.map((stmt, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-500">
                      Pernyataan {idx + 1}
                    </label>
                    <textarea
                      value={stmt.text}
                      onChange={(e) => {
                        const newStmts = form.statements.map((s, i) =>
                          i === idx ? { ...s, text: e.target.value } : s
                        );
                        setForm({ ...form, statements: newStmts });
                      }}
                      placeholder="Contoh: Ibu kota Indonesia adalah Jakarta"
                      rows="2"
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const newStmts = form.statements.map((s, i) =>
                          i === idx ? { ...s, isTrue: !s.isTrue } : s
                        );
                        setForm({ ...form, statements: newStmts });
                      }}
                      className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                        stmt.isTrue
                          ? "bg-emerald-500 text-white hover:bg-emerald-600"
                          : "bg-red-500 text-white hover:bg-red-600"
                      }`}
                    >
                      {stmt.isTrue ? "✓ BENAR" : "✗ SALAH"}
                    </button>
                    <button
                      type="button"
                      disabled={form.statements.length <= 1}
                      onClick={() =>
                        setForm({
                          ...form,
                          statements: form.statements.filter((_, i) => i !== idx),
                        })
                      }
                      className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <i className="fas fa-trash text-[10px]" /> Hapus
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    statements: [...form.statements, { text: "", isTrue: true }],
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
              >
                <i className="fas fa-plus" /> Tambah Pernyataan
              </button>
            </div>
          )}

          {/* Pembahasan (Collapsible) */}
          {showExplanation && (
            <div className="border-t border-slate-200 pt-4">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Pembahasan Singkat (Opsional)
              </label>
              <textarea
                value={form.explanation || ""}
                onChange={(e) => setForm({ ...form, explanation: e.target.value })}
                placeholder="Jelaskan secara singkat mengapa jawaban tersebut benar..."
                rows="3"
                className="w-full resize-none rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          )}
        </section>

        {/* ── Live Preview ── */}
        {(form.question || form.stimulus) && (
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-sky-50 p-4 sm:p-5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <i className="fas fa-eye text-[10px]" /> Preview Tampilan Siswa
            </div>
            {form.stimulus && (
              <div
                className="html-content mb-3 rounded-xl border border-indigo-100 bg-white/80 p-3 text-sm leading-relaxed text-slate-700"
                dangerouslySetInnerHTML={{ __html: form.stimulus || "" }}
                ref={(el) => el && renderMath(el)}
              />
            )}
            {form.image && (
              <img
                src={form.image}
                alt="Preview gambar"
                className="mx-auto my-3 max-h-40 w-auto rounded-lg object-contain"
              />
            )}
            <div
              className="html-content text-base font-semibold leading-relaxed text-slate-900"
              dangerouslySetInnerHTML={{ __html: form.question || "" }}
              ref={(el) => el && renderMath(el)}
            />

            {(form.type === "PG" || form.type === "PGK") && form.options && (
              <div className="mt-3 space-y-1.5">
                {form.options.map((opt, idx) => {
                  const isKey =
                    form.type === "PG"
                      ? form.answer === idx
                      : form.answerMultiple.includes(idx);
                  return (
                    <div
                      key={idx}
                      className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-sm ${
                        isKey ? "bg-emerald-100/70 font-semibold text-emerald-900" : "text-slate-700"
                      }`}
                    >
                      <span className={`font-bold ${isKey ? "text-emerald-700" : "text-indigo-600"}`}>
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <div
                        className="html-content flex-1"
                        dangerouslySetInnerHTML={{
                          __html: typeof opt === "object" ? opt.text || "" : String(opt || ""),
                        }}
                        ref={(el) => el && renderMath(el)}
                      />
                      {isKey && <i className="fas fa-check text-xs text-emerald-600 mt-1" />}
                    </div>
                  );
                })}
              </div>
            )}

            {form.type === "ISIAN" && (
              <div className="mt-3 text-sm text-slate-700">
                <span className="font-semibold text-emerald-700">Kunci Jawaban:</span>{" "}
                {form.answerIsian || "-"}
              </div>
            )}

            {form.type === "JODOH" && form.pairs && (
              <div className="mt-3 space-y-1.5">
                {form.pairs.map((pair, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm text-slate-700">
                    <span className="font-bold text-indigo-600">{idx + 1}.</span>
                    <span>{typeof pair.left === "object" ? pair.left.text || "" : String(pair.left || "")}</span>
                    <span className="text-slate-400">↔</span>
                    <span className="font-medium text-emerald-700">
                      {typeof pair.right === "object" ? pair.right.text || "" : String(pair.right || "")}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {form.type === "BS" && form.statements && (
              <div className="mt-3 space-y-1.5">
                {form.statements.map((stmt, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="font-bold text-indigo-600">{idx + 1}.</span>
                    <span className="flex-1">
                      {typeof stmt === "object" ? stmt.text || "" : String(stmt || "")}
                    </span>
                    <span className={`text-xs font-bold ${stmt.isTrue ? "text-emerald-600" : "text-red-600"}`}>
                      {stmt.isTrue ? "Benar" : "Salah"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Action Buttons ── */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row">
          <button
            type="button"
            onClick={handleClose}
            className="btn btn-outline px-5 py-3 text-sm"
          >
            Batal
          </button>
          {!editingId && (
            <button
              type="button"
              disabled={loading}
              onClick={(e) => handleSubmit(e, true)}
              className="btn flex-1 border border-indigo-200 bg-indigo-50 py-3 text-sm text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <i className="fas fa-plus-circle" />
              Simpan &amp; Buat Lagi
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary flex-1 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            <i
              className={`fas ${loading ? "fa-spinner fa-spin" : editingId ? "fa-sync" : "fa-save"}`}
            />
            {loading
              ? "Menyimpan..."
              : editingId
                ? "Perbarui Soal"
                : "Simpan Soal"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuestionForm;
