
"use client";

import { useState } from "react";

const games = [
  {
    id: 1,
    name: "PUBG MOBILE",
    category: "باتل رويال",
    description: "قاتل ونافس وكن آخر الناجين",
    icon: "🎯",
    color: "from-orange-500 to-red-600",
  },
  {
    id: 2,
    name: "FREE FIRE",
    category: "أكشن",
    description: "معارك حماسية وتحديات قوية",
    icon: "🔥",
    color: "from-yellow-500 to-orange-600",
  },
  {
    id: 3,
    name: "LUDO STAR",
    category: "ألعاب جماعية",
    description: "استمتع باللعب مع أصدقائك",
    icon: "🎲",
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: 4,
    name: "CHESS",
    category: "ذكاء وتفكير",
    description: "اختبر مهاراتك في الشطرنج",
    icon: "♟️",
    color: "from-purple-500 to-pink-600",
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("الكل");

  const categories = [
    "الكل",
    "باتل رويال",
    "أكشن",
    "ألعاب جماعية",
    "ذكاء وتفكير",
  ];

  const filteredGames = games.filter((game) => {
    const matchesSearch = game.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === "الكل" ||
      game.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#080b18] text-white"
    >
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080b18]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="#" className="text-2xl font-black tracking-wide">
            <span className="text-blue-400">AZ</span>{" "}
            <span className="text-purple-400">LIVE</span>{" "}
            GAMES
          </a>

          <nav className="hidden gap-8 text-sm text-gray-300 md:flex">
            <a href="#" className="transition hover:text-blue-400">
              الرئيسية
            </a>
            <a href="#games" className="transition hover:text-blue-400">
              الألعاب
            </a>
            <a href="#about" className="transition hover:text-blue-400">
              من نحن
            </a>
          </nav>

          <button className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 text-sm font-bold shadow-lg shadow-blue-500/20 transition hover:scale-105">
            ابدأ اللعب
          </button>
        </div>
      </header>

      <section className="relative overflow-hidden px-6 py-24 md:py-32">
        <div className="absolute -right-32 -top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl text-center">
          <div className="mb-8 inline-flex rounded-full border border-blue-400/30 bg-blue-400/10 px-5 py-2 text-sm text-blue-300">
            ✨ عالم الألعاب والترفيه
          </div>

          <h1 className="text-5xl font-black leading-tight md:text-7xl">
            مرحباً بك في
            <br />
            <span className="bg-gradient-to-l from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AZ LIVE GAMES
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-9 text-gray-400">
            اكتشف عالم الألعاب، تحدَّ أصدقاءك، واستمتع
            بتجربة ألعاب مميزة في مكان واحد.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a
              href="#games"
              className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 font-bold shadow-xl shadow-purple-600/20 transition hover:scale-105"
            >
              استكشف الألعاب
            </a>

            <a
              href="#about"
              className="rounded-xl border border-white/15 bg-white/5 px-8 py-4 font-bold transition hover:bg-white/10"
            >
              اكتشف المنصة
            </a>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="text-3xl font-black text-blue-400">04+</div>
              <p className="mt-2 text-gray-400">ألعاب متنوعة</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="text-3xl font-black text-purple-400">24/7</div>
              <p className="mt-2 text-gray-400">متعة مستمرة</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="text-3xl font-black text-pink-400">AZ</div>
              <p className="mt-2 text-gray-400">عالمك الخاص</p>
            </div>
          </div>
        </div>
      </section>

      <section id="games" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10">
          <span className="text-sm font-bold text-purple-400">
            مكتبة الألعاب
          </span>
          <h2 className="mt-3 text-3xl font-black md:text-4xl">
            اختر لعبتك المفضلة
          </h2>
          <p className="mt-3 text-gray-400">
            اكتشف الألعاب المتاحة داخل منصة AZ LIVE GAMES
          </p>
        </div>

        <div className="mb-8">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث عن لعبة..."
            className="w-full rounded-xl border border-white/10 bg-white/5 px-5 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500 md:max-w-md"
          />
        </div>

        <div className="mb-10 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
                activeCategory === category
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                  : "border border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredGames.map((game) => (
            <article
              key={game.id}
              className="group overflow-hidden rounded-3xl border border-white/10 bg-[#111629] transition duration-300 hover:-translate-y-2 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-900/20"
            >
              <div
                className={`flex h-48 items-center justify-center bg-gradient-to-br ${game.color}`}
              >
                <span className="text-7xl transition duration-300 group-hover:scale-125">
                  {game.icon}
                </span>
              </div>

              <div className="p-6">
                <span className="text-xs font-bold text-purple-400">
                  {game.category}
                </span>

                <h3 className="mt-3 text-xl font-black">
                  {game.name}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-7 text-gray-400">
                  {game.description}
                </p>

                <button
                  onClick={() =>
                    alert(`سيتم إضافة لعبة ${game.name} قريباً!`)
                  }
                  className="mt-6 w-full rounded-xl bg-white/5 py-3 font-bold transition hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600"
                >
                  العب الآن
                </button>
              </div>
            </article>
          ))}
        </div>

        {filteredGames.length === 0 && (
          <p className="py-12 text-center text-gray-400">
            لم يتم العثور على ألعاب مطابقة.
          </p>
        )}
      </section>

      <section
        id="about"
        className="mx-auto max-w-7xl px-6 pb-20"
      >
        <div className="rounded-3xl border border-purple-500/20 bg-gradient-to-l from-blue-900/30 to-purple-900/30 p-10 text-center md:p-16">
          <h2 className="text-3xl font-black md:text-4xl">
            AZ LIVE GAMES
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-gray-400">
            منصتك للألعاب والترفيه والتحديات.
            عالم يجمع المتعة والحماس في تجربة واحدة.
          </p>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center">
        <p className="font-bold">
          <span className="text-blue-400">AZ LIVE</span> GAMES
        </p>
        <p className="mt-3 text-sm text-gray-500">
          جميع الحقوق محفوظة © 2026
        </p>
      </footer>
    </main>
  );
}
