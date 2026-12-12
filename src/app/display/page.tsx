"use client";

import React, { useState, useEffect } from "react";

export default function DisplayPage() {
  const [roomCode] = useState("5511");
  const [activeGame, setActiveGame] = useState("تحدي الاختيارات");
  const [question, setQuestion] = useState("بانتظار بدء السؤال من لوحة التحكم...");
  const [options, setOptions] = useState<string[]>([
    "الخيار الأول",
    "الخيار الثاني",
    "الخيار الثالث",
  ]);
  const [timer, setTimer] = useState<number>(30);
  const [leaderboard, setLeaderboard] = useState<{ name: string; points: number }[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
const [wheelRotation, setWheelRotation] = useState<number>(0);
const [isSpinning, setIsSpinning] = useState<boolean>(false);
const [quickMode, setQuickMode] = useState("");
const handleSpinWheel = () => {
  if (isSpinning) return;
  setIsSpinning(true);
  const extraSpin = 1800 + Math.floor(Math.random() * 360);
  setWheelRotation((prev) => prev + extraSpin);
  setTimeout(() => {
    setIsSpinning(false);
  }, 4200);
};
  useEffect(() => {
    const syncState = () => {
      const raw = localStorage.getItem("az_live_games_state");
      if (!raw) return;
      try {
        const data = JSON.parse(raw);
        if (typeof data.gameTime === "number") setTimer(data.gameTime);
        if (typeof data.question === "string") setQuestion(data.question);
        if (Array.isArray(data.choices)) setOptions(data.choices);
        if (typeof data.activeGame === "string") setActiveGame(data.activeGame);
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        if (typeof data.quickMode === "string") setQuickMode(data.quickMode);
      } catch {}
    };

    syncState();
    window.addEventListener("storage", syncState);
    window.addEventListener("az-live-games-sync", syncState);
    return () => {
      window.removeEventListener("storage", syncState);
      window.removeEventListener("az-live-games-sync", syncState);
    };
  }, []);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#070612] text-white p-6 flex flex-col justify-between"
    >
      <header className="flex items-center justify-between border-b border-purple-500/30 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-purple-400">AZ LIVE GAMES</h1>
          <p className="text-sm text-blue-300">اللعبة الحالية: {activeGame}</p>
        </div>
        <div className="bg-purple-950/70 border border-blue-500/40 px-4 py-2 rounded-xl text-center">
          <span className="text-xs text-blue-300 block">رمز الدخول</span>
          <span className="text-2xl font-extrabold text-white">{roomCode}</span>
        </div>
      </header>

      <section className="my-auto text-center space-y-4">
        <div className="inline-block bg-blue-950/60 border border-purple-500/40 px-5 py-1.5 rounded-full text-sm text-purple-300">
          الوقت المتبقي: {timer} ثانية
        </div>
        {activeGame === "تحدي الاختيارات" && (
          <h2 className="text-3xl font-bold text-white">{question}</h2>
        )}
        {activeGame === "خمّن الرقم" && (
  <p className="text-base text-blue-300">اكتبوا توقعاتكم للرقم السري في الشات قبل انتهاء الوقت!</p>
)}
{activeGame === "عجلة الحظ" && (
  <p className="text-base text-purple-300">العجلة قيد الدوران... استعدوا للتحدي القادم!</p>
)}
      </section>
{activeGame === "تحدي الاختيارات" && (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
        {options.map((opt, index) => (
          <div
            key={index}
            className="bg-[#120e29] border border-blue-500/40 rounded-2xl p-4 text-center text-lg font-semibold text-blue-100"
          >
            {opt}
          </div>
        ))}
      </div>
)}
    {activeGame === "عجلة الحظ" && (
  <section className="w-full min-h-[82vh] flex flex-col items-center justify-start pt-4 bg-gradient-to-b from-[#1e143d]/90 via-[#120d29]/95 to-[#080514] px-4 pb-10 text-center">
    <div className="inline-block rounded-full border border-fuchsia-400/50 bg-fuchsia-950/70 px-6 py-2 text-base md:text-lg font-extrabold text-fuchsia-200 mb-5 shadow-md">
      🎡 عجلة الحظ المباشرة — اضغط على العجلة للدوران
    </div>

    <div className="flex flex-col items-center justify-center">
      <div
        onClick={handleSpinWheel}
        title="اضغط هنا للف العجلة"
        className="relative mx-auto flex items-center justify-center w-80 h-80 sm:w-[430px] sm:h-[430px] md:w-[510px] md:h-[510px] cursor-pointer select-none"
      >
        {/* المؤشر العلوي */}
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 text-5xl md:text-6xl text-amber-300 drop-shadow-[0_2px_16px_rgba(251,191,36,0.95)]">
          ▼
        </div>

        {/* العجلة الدوارة */}
        <div
          className="w-full h-full rounded-full border-[6px] border-amber-300/90 shadow-[0_0_75px_rgba(217,70,239,0.5)] flex items-center justify-center overflow-hidden"
          style={{
            background:
              "conic-gradient(#7c3aed 0deg 60deg, #db2777 60deg 120deg, #2563eb 120deg 180deg, #059669 180deg 240deg, #d97706 240deg 300deg, #9333ea 300deg 360deg)",
transform: "rotate(" + wheelRotation + "deg)",      
            transition: "transform 4s cubic-bezier(0.15, 0.85, 0.25, 1)",
          }}
        >
          <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-[#120d29] border-[3px] border-amber-300 flex flex-col items-center justify-center text-amber-200 shadow-2xl">
            <span className="text-lg md:text-xl font-extrabold">AZ</span>
            <span className="text-[11px] font-bold text-amber-300/90">
              {isSpinning ? "تدور..." : "اضغط"}
            </span>
          </div>
        </div>
      </div>
    </div>

    {/* الخيارات في الأسفل أبعد وأكبر وبشكل أوضح للمشاهد */}
    <div className="mt-14 md:mt-16 w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-5 text-white">
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl bg-violet-700/70 border-2 border-violet-300/50 py-5 px-6 text-2xl md:text-3xl font-extrabold shadow-xl">
          100 نقطة
        </div>
        <div className="rounded-2xl bg-pink-700/70 border-2 border-pink-300/50 py-5 px-6 text-2xl md:text-3xl font-extrabold shadow-xl">
          جائزة كبرى
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-2xl bg-blue-700/70 border-2 border-blue-300/50 py-5 px-6 text-2xl md:text-3xl font-extrabold shadow-xl">
          سؤال إضافي
        </div>
        <div className="rounded-2xl bg-emerald-700/70 border-2 border-emerald-300/50 py-5 px-6 text-2xl md:text-3xl font-extrabold shadow-xl">
          50 نقطة
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-2xl bg-amber-700/70 border-2 border-amber-300/50 py-5 px-6 text-2xl md:text-3xl font-extrabold shadow-xl">
          مضاعف النقاط
        </div>
        <div className="rounded-2xl bg-purple-700/70 border-2 border-purple-300/50 py-5 px-6 text-2xl md:text-3xl font-extrabold shadow-xl">
          حظ أوفر
        </div>
      </div>
    </div>
  </section>
)}
{activeGame === "أسرع إجابة" && (
  <section className="w-full min-h-[82vh] flex flex-col items-center justify-between pt-4 pb-8 px-4 md:px-8 bg-gradient-to-b from-[#1e143d]/95 via-[#120d29]/98 to-[#080514] text-center text-white">
    {/* العنوان العلوي الكبير */}
    <div className="w-full max-w-6xl flex flex-col items-center gap-4">
      <div className="inline-block rounded-full border-2 border-amber-400/70 bg-amber-950/70 px-8 py-3 text-xl md:text-3xl font-extrabold text-amber-200 shadow-lg">
        أسرع إجابة — أسرع تعليق في الكومنت يكسب النقطة
      </div>

      {/* شريط الأنماط الأربعة بخط كبير وواضح */}
      <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
        <div className={quickMode === "ألغاز" ? "rounded-2xl bg-violet-700/80 border-2 border-amber-300 ring-4 ring-amber-300/60 scale-105 py-4 px-5 text-xl md:text-2xl font-bold text-center transition-all" : "rounded-2xl bg-violet-700/80 border-2 border-violet-300/60 opacity-85 py-4 px-5 text-xl md:text-2xl font-bold text-center transition-all"}>ألغاز</div>
</div><div className={quickMode === "سؤال سريع" ? "rounded-2xl bg-fuchsia-700/80 border-2 border-amber-300 ring-4 ring-amber-300/60 scale-105 py-4 px-5 text-xl md:text-2xl font-bold text-center transition-all" : "rounded-2xl bg-fuchsia-700/80 border-2 border-fuchsia-300/60 opacity-85 py-4 px-5 text-xl md:text-2xl font-bold text-center transition-all"}>سؤال سريع</div>
<div className={quickMode === "صور مشاهير" ? "rounded-2xl bg-blue-700/80 border-2 border-amber-300 ring-4 ring-amber-300/60 scale-105 py-4 px-5 text-xl md:text-2xl font-bold text-center transition-all" : "rounded-2xl bg-blue-700/80 border-2 border-blue-300/60 opacity-85 py-4 px-5 text-xl md:text-2xl font-bold text-center transition-all"}>صور مشاهير</div>
  
      </div>
  

    {/* الصندوق المركزي الضخم للتحدي والرقم/الإجابة */}
    <div className="w-full max-w-6xl my-6 rounded-3xl border-2 border-purple-400/50 bg-[#171033]/95 p-8 md:p-12 shadow-2xl">
      <div className="text-lg md:text-2xl text-purple-200 font-extrabold mb-4">
        التحدي المباشر على الشاشة
      </div>
      <div className="rounded-3xl bg-[#0b071b] border border-purple-300/30 py-8 px-6 md:py-12 md:px-10">
        <div className="text-3xl sm:text-4xl md:text-6xl font-black text-white leading-snug">
          اكتب أسرع إجابة أو الرقم المطلوب في الكومنت
        </div>
      </div>
    </div>

    {/* الهيكل السفلي: أوضاع اللعب + أسرع إجابة/رقم في الشات */}
    <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-5 text-right">
      <div className="rounded-3xl bg-purple-900/50 border-2 border-purple-300/40 p-6 md:p-7 shadow-xl">
        <div className="text-base md:text-lg text-purple-200 font-bold mb-2">
          أوضاع اللعب المدعومة
        </div>
        <div className="text-2xl md:text-3xl font-black text-white leading-relaxed">
          فرد
          (اللوبي) - فريق واحد - فريقان - 4 فرق
        </div>
      </div>

      <div className="rounded-3xl bg-emerald-950/60 border-2 border-emerald-300/50 p-6 md:p-7 shadow-xl">
        <div className="text-base md:text-lg text-emerald-200 font-bold mb-2">
          أسرع إجابة / رقم في الشات
        </div>
        <div className="text-2xl md:text-3xl font-black text-emerald-300 leading-relaxed">
          {winner ? "الفائز: " + winner : "بانتظار أسرع إجابة من الكومنت"}
        </div>
      </div>
    </div>
  </section>
)}
      <footer className="flex flex-col md:flex-row items-center justify-between gap-4 border-t border-purple-500/30 pt-4">
        <div className="text-sm text-purple-200">
          {winner ? "الفائز: " + winner : "بانتظار إعلان الفائز..."}
        </div>
        <div className="flex flex-wrap gap-2">
          {leaderboard.map((item, idx) => (
            <span
              key={idx}
              className="bg-purple-900/60 border border-blue-500/30 px-3 py-1 rounded-lg text-xs text-blue-100"
            >
              {idx + 1}. {item.name}: {item.points} نقطة
            </span>
          ))}
        </div>
      </footer>
    </main>
  );
}