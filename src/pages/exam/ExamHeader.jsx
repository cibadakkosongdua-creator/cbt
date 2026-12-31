import React, { useState } from "react";
import Container from "../../ui/Container";

const ExamHeader = ({
  themeGradient = "from-indigo-600 to-violet-600",
  mapel = "",
  currentIndex,
  totalQuestions,
  fontSize,
  setFontSize,
  isDrawingMode,
  setIsDrawingMode,
  isFullscreen,
  toggleFullscreen,
  mode,
  timeLeft,
  initialDurationSec,
  onShowShortcuts,
  showReadingRuler,
  setShowReadingRuler,
  isDyslexic,
  setIsDyslexic,
  warmPaper = false,
  setWarmPaper,
}) => {
  const [showMobileTools, setShowMobileTools] = useState(false);
  const pct = Math.max(0, (timeLeft / initialDurationSec) * 100);
  const isUrgent   = timeLeft < 300;
  const isWarning  = timeLeft < 600;
  const mapelLower = (mapel || "").toLowerCase();
  const isLit = mapelLower.includes("literasi");
  const isNum = mapelLower.includes("numerasi");

  const fmtTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className={`sticky top-0 z-30 backdrop-blur-sm border-b shadow-[0_1px_8px_rgb(0,0,0,0.04)] transition-colors duration-300 ${
      warmPaper ? "bg-[#fff8e7]/95 border-amber-200/80" : "bg-white/95 border-slate-200/80"
    }`}>
      <Container className="py-0">
        <div className="flex h-14 items-center justify-between gap-3">

          {/* ── Left: Brand + tools ── */}
          <div className="tour-tools flex items-center gap-2">
            {/* Question counter pill */}
            <div className={`flex items-center gap-1.5 rounded-xl bg-gradient-to-r ${themeGradient} px-3 py-1.5 text-xs font-bold text-white shadow-sm`}>
              <i className={`fas ${isLit ? "fa-book-open" : isNum ? "fa-calculator" : "fa-clipboard-list"} text-white/80 text-[10px]`} />
              <span>{currentIndex + 1}</span>
              <span className="text-white/70">/</span>
              <span>{totalQuestions}</span>
            </div>

            {mapel && (
              <span className={`hidden md:inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                isLit
                  ? "bg-sky-50 text-sky-700 border-sky-200"
                  : isNum
                    ? "bg-orange-50 text-orange-700 border-orange-200"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200"
              }`}>
                {isLit ? "Literasi" : isNum ? "Numerasi" : mapel}
              </span>
            )}

            {/* Zoom */}
            <button
              onClick={() =>
                setFontSize(
                  fontSize === "text-base" ? "text-lg" : fontSize === "text-lg" ? "text-xl" : "text-base"
                )
              }
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              title="Ukuran teks"
            >
              <i className="fas fa-magnifying-glass-plus text-sm" />
            </button>

            {/* Reading Ruler */}
            <button
              onClick={() => setShowReadingRuler(!showReadingRuler)}
              className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-xl transition ${
                showReadingRuler ? "bg-indigo-100 text-indigo-600" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              }`}
              title="Garis Bantu Baca"
            >
              <i className="fas fa-grip-lines text-sm" />
            </button>

            {/* Dyslexic Font */}
            <button
              onClick={() => setIsDyslexic(!isDyslexic)}
              className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-xl transition ${
                isDyslexic ? "bg-violet-100 text-violet-600 font-bold" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              }`}
              title="Font Khusus Disleksia"
            >
              <span className="text-[10px] font-black">abc</span>
            </button>

            {/* Warm Paper Mode */}
            {setWarmPaper && (
              <button
                type="button"
                onClick={() => setWarmPaper(!warmPaper)}
                className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-xl transition ${
                  warmPaper ? "bg-amber-200/80 text-amber-800" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                }`}
                title={warmPaper ? "Kembali ke Tema Putih" : "Mode Kertas Hangat (Ramah Mata)"}
                aria-label="Ubah tema kertas hangat"
              >
                <i className={`fas ${warmPaper ? "fa-sun" : "fa-leaf"} text-sm`} />
              </button>
            )}

            {/* Scratchpad */}
            <button
              onClick={() => setIsDrawingMode(!isDrawingMode)}
              className={`hidden sm:flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition ${
                isDrawingMode
                  ? "bg-orange-100 text-orange-700"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              }`}
              title="Coretan"
            >
              <i className="fas fa-pen-nib text-xs" />
              <span>Coretan</span>
            </button>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              title={isFullscreen ? "Keluar Fullscreen" : "Fullscreen"}
            >
              <i className={`fas ${isFullscreen ? "fa-compress" : "fa-expand"} text-sm`} />
            </button>

            {/* Mobile Tools Toggle */}
            <button
              type="button"
              onClick={() => setShowMobileTools((v) => !v)}
              className={`flex sm:hidden h-8 items-center gap-1 rounded-xl px-2.5 text-xs font-semibold transition ${
                showMobileTools ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"
              }`}
              title="Alat Bantu"
              aria-label="Tampilkan alat bantu ujian"
            >
              <i className="fas fa-sliders text-xs" />
              <span>Alat</span>
            </button>

            {/* Shortcuts */}
            {onShowShortcuts && (
              <button
                onClick={onShowShortcuts}
                className="hidden sm:flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
                title="Keyboard Shortcuts (?)"
              >
                <i className="fas fa-keyboard text-sm" />
              </button>
            )}
          </div>

          {/* ── Right: Timer ── */}
          {mode === "latihan" ? (
            <div className="tour-timer flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">
              <i className="fas fa-dumbbell text-xs text-emerald-500" />
              Mode Latihan
            </div>
          ) : (
            <div
              className={`tour-timer flex items-center gap-2 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold tabular-nums transition-colors ${
                isUrgent
                  ? "border-red-200 bg-red-50 text-red-600"
                  : isWarning
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              <i
                className={`fas fa-clock text-xs ${
                  isUrgent ? "text-red-400 animate-pulse" : "text-slate-400"
                }`}
              />
              {fmtTime(timeLeft)}
            </div>
          )}
        </div>
      </Container>

      {/* Mobile collapsible tools bar */}
      {showMobileTools && (
        <div className="sm:hidden border-t border-slate-100 bg-slate-50/90 px-3 py-2 flex items-center justify-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() =>
              setFontSize(
                fontSize === "text-base" ? "text-lg" : fontSize === "text-lg" ? "text-xl" : "text-base"
              )
            }
            className="flex h-8 items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 text-xs font-semibold text-slate-600"
          >
            <i className="fas fa-magnifying-glass-plus text-xs" /> Teks
          </button>
          <button
            type="button"
            onClick={() => setShowReadingRuler(!showReadingRuler)}
            className={`flex h-8 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold ${
              showReadingRuler ? "bg-indigo-100 border-indigo-300 text-indigo-700" : "bg-white border-slate-200 text-slate-600"
            }`}
          >
            <i className="fas fa-grip-lines text-xs" /> Garis
          </button>
          <button
            type="button"
            onClick={() => setIsDyslexic(!isDyslexic)}
            className={`flex h-8 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold ${
              isDyslexic ? "bg-violet-100 border-violet-300 text-violet-700" : "bg-white border-slate-200 text-slate-600"
            }`}
          >
            <span className="font-black">abc</span>
          </button>
          {setWarmPaper && (
            <button
              type="button"
              onClick={() => setWarmPaper(!warmPaper)}
              className={`flex h-8 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold ${
                warmPaper ? "bg-amber-200 border-amber-300 text-amber-900" : "bg-white border-slate-200 text-slate-600"
              }`}
            >
              <i className={`fas ${warmPaper ? "fa-sun" : "fa-leaf"} text-xs`} /> Hangat
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsDrawingMode(!isDrawingMode)}
            className={`flex h-8 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold ${
              isDrawingMode ? "bg-orange-100 border-orange-300 text-orange-700" : "bg-white border-slate-200 text-slate-600"
            }`}
          >
            <i className="fas fa-pen-nib text-xs" /> Coretan
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex h-8 items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 text-xs font-semibold text-slate-600"
            aria-label="Fullscreen"
          >
            <i className={`fas ${isFullscreen ? "fa-compress" : "fa-expand"} text-xs`} />
          </button>
        </div>
      )}

      {/* Timer progress bar */}
      {mode !== "latihan" && (
        <div className="h-1 w-full bg-slate-100">
          <div
            className={`h-full transition-all duration-1000 ${
              pct > 25 ? "bg-gradient-to-r from-indigo-500 to-violet-500"
                : pct > 10 ? "bg-amber-400"
                : "bg-red-500"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default ExamHeader;
