import React, { useMemo } from "react";
import { playSound } from "../../lib/soundUtils";

const stripTags = (val) => {
  const raw = typeof val === "object" && val !== null ? (val.text || "") : String(val || "");
  return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
};

const AnswerArea = ({ question, answers, setAnswers, fontSize = "text-base", warmPaper = false }) => {
  const currentQ = question;

  // Deterministic shuffle of JODOH right-side options per question id
  const shuffledRight = useMemo(() => {
    if (!currentQ || currentQ.type !== "JODOH" || !Array.isArray(currentQ.pairs)) return [];
    const items = currentQ.pairs.map((p, origIdx) => ({
      origIdx,
      text: stripTags(p.right),
    }));
    // Simple deterministic seed from question id so order stays stable across renders
    let seed = 0;
    const idStr = String(currentQ.id || "");
    for (let i = 0; i < idStr.length; i++) seed = (seed * 31 + idStr.charCodeAt(i)) >>> 0;
    for (let i = items.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }, [currentQ?.id, currentQ?.type, currentQ?.pairs]);

  if (!currentQ) return null;

  if (currentQ.type === "PG") {
    return (
      <div className="space-y-2.5">
        {currentQ.options?.map((opt, idx) => {
          const originalIdx = typeof opt === 'object' && opt !== null ? opt.originalIdx : idx;
          const selected = answers[currentQ.id] === originalIdx;
          const label = String.fromCharCode(65 + idx);

          return (
            <button
              key={idx}
              onClick={() => setAnswers({ ...answers, [currentQ.id]: originalIdx })}
              className={`flex min-h-[60px] w-full items-start gap-4 rounded-2xl border-2 p-4 text-left transition-all active:scale-[0.99] ${
                selected
                  ? "border-indigo-600 bg-indigo-50/70 shadow-sm"
                  : warmPaper
                    ? "border-amber-200/80 bg-[#fffdf5] hover:border-amber-400 hover:bg-amber-50/60"
                    : "border-slate-100 bg-white hover:border-indigo-200 hover:bg-slate-50/50"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-black transition-colors mt-0.5 ${
                  selected
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {label}
              </div>
              <div
                className={`html-content flex-1 min-w-0 break-words font-bold leading-relaxed ${fontSize} ${
                  selected ? "text-indigo-900" : "text-slate-600"
                }`}
                dangerouslySetInnerHTML={{ __html: typeof opt === 'object' && opt !== null ? (opt.text || "") : String(opt || "") }}
              />
            </button>
          );
        })}
      </div>
    );
  }

  if (currentQ.type === "PGK") {
    const selectedOptions = Array.isArray(answers[currentQ.id])
      ? answers[currentQ.id]
      : [];

    const toggleOption = (originalIdx) => {
      if (selectedOptions.includes(originalIdx)) {
        setAnswers({
          ...answers,
          [currentQ.id]: selectedOptions.filter((o) => o !== originalIdx),
        });
      } else {
        setAnswers({
          ...answers,
          [currentQ.id]: [...selectedOptions, originalIdx],
        });
      }
    };

    return (
      <div className="space-y-2.5">
        {currentQ.options?.map((opt, idx) => {
          const originalIdx = typeof opt === 'object' && opt !== null ? opt.originalIdx : idx;
          const selected = selectedOptions.includes(originalIdx);
          const label = String.fromCharCode(65 + idx);

          return (
            <button
              key={idx}
              onClick={() => toggleOption(originalIdx)}
              className={`flex min-h-[60px] w-full items-start gap-4 rounded-2xl border-2 p-4 text-left transition-all active:scale-[0.99] ${
                selected
                  ? "border-indigo-600 bg-indigo-50/70 shadow-sm"
                  : warmPaper
                    ? "border-amber-200/80 bg-[#fffdf5] hover:border-amber-400 hover:bg-amber-50/60"
                    : "border-slate-100 bg-white hover:border-indigo-200 hover:bg-slate-50/50"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-black transition-colors mt-0.5 ${
                  selected
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {selected ? <i className="fas fa-check" /> : label}
              </div>
              <div
                className={`html-content flex-1 min-w-0 break-words font-bold leading-relaxed ${fontSize} ${
                  selected ? "text-indigo-900" : "text-slate-600"
                }`}
                dangerouslySetInnerHTML={{ __html: typeof opt === 'object' && opt !== null ? (opt.text || "") : String(opt || "") }}
              />
            </button>
          );
        })}
      </div>
    );
  }

  /* â”€â”€ ISIAN â€” Free text â”€â”€ */
  if (currentQ.type === "ISIAN") {
    return (
      <textarea
        className={`w-full rounded-2xl border-2 border-slate-200 bg-white p-4 font-medium text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition resize-none ${fontSize}`}
        rows={4}
        placeholder="Ketik jawaban di sini..."
        value={answers[currentQ.id] || ""}
        onChange={(e) => setAnswers({ ...answers, [currentQ.id]: e.target.value })}
      />
    );
  }

  /* â”€â”€ JODOH â€” Interactive Matching (Dropdown per item) â”€â”€ */
  if (currentQ.type === "JODOH") {
    const userMap = answers[currentQ.id] && typeof answers[currentQ.id] === "object"
      ? answers[currentQ.id]
      : {};

    return (
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Pasangkan setiap pernyataan di kiri dengan jawaban yang tepat di kanan:
        </p>
        {currentQ.pairs?.map((pair, idx) => {
          const picked = userMap[idx];
          const hasSelection = picked !== undefined && picked !== null && picked !== "";
          return (
            <div
              key={idx}
              className={`flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border-2 p-4 transition-all ${
                hasSelection
                  ? "border-indigo-300 bg-indigo-50/50 shadow-sm"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex flex-1 items-center gap-3 min-w-0">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition ${
                    hasSelection ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {idx + 1}
                </div>
                <div
                  className={`flex-1 html-content font-medium text-slate-800 min-w-0 break-words ${fontSize}`}
                  dangerouslySetInnerHTML={{ __html: typeof pair.left === "object" && pair.left !== null ? (pair.left.text || "") : String(pair.left || "") }}
                />
              </div>

              <i className="hidden sm:inline fas fa-arrow-right text-xs text-slate-300 shrink-0" />

              <select
                value={hasSelection ? String(picked) : ""}
                onChange={(e) => {
                  playSound("pop");
                  const val = e.target.value;
                  const next = { ...userMap };
                  if (val === "") {
                    delete next[idx];
                  } else {
                    next[idx] = Number(val);
                  }
                  setAnswers({ ...answers, [currentQ.id]: next });
                }}
                className="w-full sm:w-56 rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition"
              >
                <option value="">-- Pilih pasangan --</option>
                {shuffledRight.map((item) => (
                  <option key={item.origIdx} value={String(item.origIdx)}>
                    {item.text || `Pilihan ${item.origIdx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => {
            playSound("click");
            setAnswers({ ...answers, [currentQ.id]: {} });
          }}
          className="text-xs font-semibold text-slate-400 hover:text-red-500 transition flex items-center gap-1"
        >
          <i className="fas fa-rotate-left" />
          Reset semua
        </button>
      </div>
    );
  }

  /* â”€â”€ BS â€” Benar / Salah â”€â”€ */
  if (currentQ.type === "BS") {
    const setBSAnswer = (idx, value) => {
      playSound("pop");
      setAnswers((prev) => ({
        ...prev,
        [currentQ.id]: { ...(prev[currentQ.id] || {}), [idx]: value },
      }));
    };

    return (
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="md:hidden border-b border-slate-100 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-400">
          <i className="fas fa-hand-pointer mr-1" />
          Geser tabel ke samping jika diperlukan
        </div>
        <div className="min-w-[500px]">
          {/* Header */}
          <div className="grid grid-cols-[1fr_96px_96px] border-b border-slate-100 bg-slate-50">
            <div className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">Pernyataan</div>
            <div className="px-2 py-3 text-center text-xs font-bold uppercase tracking-wider text-emerald-600">Benar</div>
            <div className="px-2 py-3 text-center text-xs font-bold uppercase tracking-wider text-red-500">Salah</div>
          </div>

          {currentQ.statements?.map((stmt, idx) => {
            const selected = answers[currentQ.id]?.[idx];
            const isBenar  = selected === true;
            const isSalah  = selected === false;
            const txt      = typeof stmt === "string" ? stmt : (stmt?.text ?? "");
            return (
              <div
                key={idx}
                className={`grid grid-cols-[1fr_96px_96px] border-b border-slate-100 last:border-0 transition-colors ${
                  isBenar ? "bg-emerald-50/60" : isSalah ? "bg-red-50/60" : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3 px-4 py-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                    {idx + 1}
                  </span>
                  <div
                    className={`html-content flex-1 font-medium leading-relaxed text-slate-900 ${fontSize}`}
                    dangerouslySetInnerHTML={{ __html: txt }}
                  />
                </div>
                {/* Benar */}
                <div className="flex items-center justify-center px-2 py-4">
                  <button
                    type="button"
                    onClick={() => setBSAnswer(idx, true)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-all ${
                      isBenar
                        ? "border-emerald-500 bg-gradient-to-br from-emerald-400 to-emerald-500 shadow-md shadow-emerald-200"
                        : "border-slate-200 bg-white hover:border-emerald-300"
                    }`}
                    title="Benar"
                  >
                    {isBenar && <i className="fas fa-check text-xs text-white" />}
                  </button>
                </div>
                {/* Salah */}
                <div className="flex items-center justify-center px-2 py-4">
                  <button
                    type="button"
                    onClick={() => setBSAnswer(idx, false)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-all ${
                      isSalah
                        ? "border-red-500 bg-gradient-to-br from-red-400 to-rose-500 shadow-md shadow-red-200"
                        : "border-slate-200 bg-white hover:border-red-300"
                    }`}
                    title="Salah"
                  >
                    {isSalah && <i className="fas fa-xmark text-xs text-white" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};

export default AnswerArea;
