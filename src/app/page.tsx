"use client";

import React, { useEffect, useState } from "react";

type GameItem = {
  id: string;
  name: string;
  code: string;
  tag: string;
  description: string;
  modesTitle: string;
  modes: string[];
  autoSystemLabel: string;
  accentHex?: string;
  accentSoft?: string;
};

type LuxuryThemeKey =
  | "royalGold"
  | "platinumSilver"
  | "imperialRuby"
  | "emeraldJade";

type PlaySystemMode = "solo" | "twoTeams" | "fourTeams";

type MatchSetupConfig = {
  playSystem: PlaySystemMode;
  teamRightName: string;
  teamLeftName: string;
  fourTeamsNames: [string, string, string, string];
  scores: {
    solo: number;
    right: number;
    left: number;
    four: [number, number, number, number];
  };
};

type ReligiousQuestionItem = {
  id: number;
  level: "easy" | "hard";
  q: string;
  a: string;
  opts: string[];
};

type CelebRoundItem = {
  id: string;
  name: string;
  domain: string;
  clue: string;
  imageUrl: string;
};

const STORAGE_KEY = "az_live_games_state";

const CARD_COLOR_PALETTE: Array<{ hex: string; soft: string }> = [
  { hex: "#f59e0b", soft: "rgba(245, 158, 11, 0.16)" },
  { hex: "#06b6d4", soft: "rgba(6, 182, 212, 0.16)" },
  { hex: "#ec4899", soft: "rgba(236, 72, 153, 0.16)" },
  { hex: "#10b981", soft: "rgba(16, 185, 129, 0.16)" },
  { hex: "#a855f7", soft: "rgba(168, 85, 247, 0.16)" },
  { hex: "#ef4444", soft: "rgba(239, 68, 68, 0.16)" },
  { hex: "#3b82f6", soft: "rgba(59, 130, 246, 0.16)" },
  { hex: "#84cc16", soft: "rgba(132, 204, 22, 0.16)" },
  { hex: "#f97316", soft: "rgba(249, 115, 22, 0.16)" },
  { hex: "#14b8a6", soft: "rgba(20, 184, 166, 0.16)" },
  { hex: "#e11d48", soft: "rgba(225, 29, 72, 0.16)" },
  { hex: "#eab308", soft: "rgba(234, 179, 8, 0.16)" },
];

const DEFAULT_MATCH_CONFIG: MatchSetupConfig = {
  playSystem: "twoTeams",
  teamRightName: "فريق اليمين",
  teamLeftName: "فريق اليسار",
  fourTeamsNames: [
    "الفريق الأول",
    "الفريق الثاني",
    "الفريق الثالث",
    "الفريق الرابع",
  ],
  scores: {
    solo: 0,
    right: 0,
    left: 0,
    four: [0, 0, 0, 0],
  },
};

const LUXURY_THEMES: Record<
  LuxuryThemeKey,
  {
    label: string;
    primary: string;
    primaryLight: string;
    glow: string;
  }
> = {
  royalGold: {
    label: "ذهب ملكي",
    primary: "#d4af37",
    primaryLight: "#f7e29c",
    glow: "rgba(212, 175, 55, 0.42)",
  },
  platinumSilver: {
    label: "بلاتين وكروم",
    primary: "#e2e8f0",
    primaryLight: "#ffffff",
    glow: "rgba(226, 232, 240, 0.34)",
  },
  imperialRuby: {
    label: "ياقوت ملكي",
    primary: "#e11d48",
    primaryLight: "#fda4af",
    glow: "rgba(225, 29, 72, 0.38)",
  },
  emeraldJade: {
    label: "زمردي فيروزي",
    primary: "#10b981",
    primaryLight: "#6ee7b7",
    glow: "rgba(16, 185, 129, 0.38)",
  },
};

const RAW_GAMES: GameItem[] = [
  {
    id: "wheel",
    name: "عجلة الحظ",
    code: "01",
    tag: "سحب ملكي • 100 جولة",
    description: "اختيار عشوائي فوري للفائزين والتحديات من جمهور البث المباشر.",
    modesTitle: "عجلة الحظ — نوع السحب",
    modes: ["فائز واحد", "3 فائزين", "عجلة التحديات", "مضاعفة النقاط"],
    autoSystemLabel: "نظام خيارات السحب والتأكيد التلقائي",
  },
  {
    id: "choices",
    name: "تحدي الاختيارات",
    code: "02",
    tag: "تصويت حي • 100 جولة",
    description: "مواجهة تصويت سريعة بين خيارات متعددة بنتائج لحظية على الشاشة.",
    modesTitle: "تحدي الاختيارات — نظام التصويت",
    modes: ["خياران (A / B)", "4 خيارات", "تصويت الجمهور", "إقصاء الأقل"],
    autoSystemLabel: "نظام 4 خيارات وتصحيح تلقائي فوري",
  },
  {
    id: "guess-number",
    name: "خمن الرقم",
    code: "03",
    tag: "تحدي الذكاء • 100 جولة",
    description: "سباق كشف الرقم السري بتفاعل مباشر ومستمر من تعليقات البث.",
    modesTitle: "خمن الرقم — نطاق التخمين",
    modes: ["من 1 إلى 100", "من 1 إلى 500", "من 1 إلى 1000", "الرقم الذهبي"],
    autoSystemLabel: "نظام 4 أرقام وخوارزمية مطابقة الرقم التلقائية",
  },
  {
    id: "fastest-answer",
    name: "أسرع إجابة",
    code: "04",
    tag: "الوضع الرئيسي • 100 جولة",
    description: "منافسة النخبة في سرعة البديهة مع أنماط الفرق واللوبي والصور.",
    modesTitle: "أسرع إجابة — نمط المنافسة",
    modes: [
      "فريقان",
      "فريق واحد",
      "فردي (اللوبي)",
      "أسرع رقم",
      "صور مشاهير",
      "سؤال سريع",
      "ألغاز",
    ],
    autoSystemLabel: "نظام 4 خيارات وحساب السرعة التلقائي",
  },
  {
    id: "complete-proverb",
    name: "أكمل المثل",
    code: "05",
    tag: "ثقافة وأمثال • 100 جولة",
    description: "اعرض بداية المثل أو بيت الشعر وأول متابع يكمله في الشات يفوز.",
    modesTitle: "أكمل المثل — التصنيف",
    modes: ["أمثال شعبية", "أبيات شعر", "حكم ومقولات", "كلمة ناقصة"],
    autoSystemLabel: "نظام خيارات إكمال المثل وتطابق الكلمات التلقائي",
  },
  {
    id: "flags-challenge",
    name: "تحدي الأعلام",
    code: "06",
    tag: "أعلام عربية وعالمية • 100 جولة",
    description: "أكثر من 120 علماً ودولة وعاصمة لتحدي متابعي البث.",
    modesTitle: "تحدي الأعلام — نوع الجولة",
    modes: ["أعلام الدول", "عواصم العالم", "معالم شهيرة", "تحدي القارات"],
    autoSystemLabel: "نظام 4 خيارات للدول والعواصم مع كشف تلقائي",
  },
  {
    id: "elimination-roulette",
    name: "روليت الإقصاء",
    code: "07",
    tag: "البقاء للأقوى • 100 جولة",
    description: "جولات إقصاء متتالية بين المشاركين حتى يتبقى بطل واحد في النهاية.",
    modesTitle: "روليت الإقصاء — نظام الجولة",
    modes: ["إقصاء لاعب واحد", "إقصاء 3 لاعبين", "نصف النهائي", "الجولة الحاسمة"],
    autoSystemLabel: "نظام خيارات الإقصاء والحسم التلقائي",
  },
  {
    id: "luck-box",
    name: "صندوق الحظ",
    code: "08",
    tag: "مفاجآت وجوائز • 100 جولة",
    description: "صناديق ذهبية مرقّمة يختار الفائز رقمها لكشف الجائزة أو التحدي.",
    modesTitle: "صندوق الحظ — عدد الصناديق",
    modes: ["6 صناديق", "9 صناديق", "12 صندوق ذهبي", "صندوق الخطر"],
    autoSystemLabel: "نظام 4 صناديق وفتح الجائزة التلقائي",
  },
  {
    id: "word-war",
    name: "حرب الكلمات",
    code: "09",
    tag: "سرعة وتركيز • 100 جولة",
    description: "تحدي كتابة الكلمات المتسلسلة من الشات قبل انتهاء المؤقت.",
    modesTitle: "حرب الكلمات — قاعدة اللعب",
    modes: ["الحرف الأخير", "نفس الحرف الأول", "مدن ودول", "أسماء وصفات"],
    autoSystemLabel: "نظام 4 كلمات وتقييم الحروف التلقائي",
  },
  {
    id: "question",
    name: "سؤال",
    code: "10",
    tag: "100 سؤال متنوع",
    description: "بنك ضخم من الأسئلة العامة والتاريخية والعلمية والرياضية.",
    modesTitle: "سؤال — مستوى ونوع السؤال",
    modes: ["معلومات عامة", "تدرج الصعوبة", "سؤال الحسم", "أسئلة دينية وتاريخية"],
    autoSystemLabel: "نظام 4 خيارات وتصحيح تلقائي فوري",
  },
  {
    id: "code-breaker",
    name: "فك التشفير",
    code: "11",
    tag: "رموز وألغاز • 100 جولة",
    description: "حل الكلمات أو الأرقام المشفرة بأسرع وقت ممكن في الشات.",
    modesTitle: "فك التشفير — نوع الشفرة",
    modes: ["أرقام وحروف", "حروف مبعثرة", "رموز سرية", "كلمة من تلميح"],
    autoSystemLabel: "نظام 4 حلول مشفرة وتطابق تلقائي",
  },
  {
    id: "guess-image",
    name: "تخمين الصورة",
    code: "12",
    tag: "+100 مشاهير عرب وأجانب",
    description:
      "خمّن المشاهير العرب والأجانب والصور والتلميحات مع عرض الإجابة وصورتها.",
    modesTitle: "تخمين الصورة — نمط العرض",
    modes: ["مشاهير عرب وأجانب", "تقريب تدريجي", "أشياء يومية", "شعارات ومباني"],
    autoSystemLabel: "نظام 4 أسماء مشاهير وكشف الصورة التلقائي",
  },
  {
    id: "true-or-false",
    name: "صح أو خطأ",
    code: "13",
    tag: "100 حقائق",
    description: "اختبر سرعة قرار المتابعين بين صحيح أو خاطئ في ثوانٍ معدودة.",
    modesTitle: "صح أو خطأ — نمط التحدي",
    modes: ["سريع 10 ثوانٍ", "سلسلة 5 أسئلة", "حقائق وخرافات", "فرق متنافسة"],
    autoSystemLabel: "نظام خياري (صح / خطأ) وحساب فوري",
  },
  {
    id: "letters-race",
    name: "سباق الحروف",
    code: "14",
    tag: "سرعة الكتابة • 100 جولة",
    description: "أول من يكتب أكبر عدد أو أسرع كلمة تبدأ بالحرف المطلوب يفوز.",
    modesTitle: "سباق الحروف — طريقة الفوز",
    modes: ["أسرع كلمة صحيحة", "أطول كلمة", "حرف عشوائي", "جولة الفرق"],
    autoSystemLabel: "نظام 4 كلمات تبدأ بالحرف وتحقق تلقائي",
  },
  {
    id: "who-said-it",
    name: "من القائل",
    code: "15",
    tag: "أدب وتاريخ • 100 جولة",
    description: "اعرض مقولة شهيرة أو بيت شعر وتحدّى المتابعين بمعرفة صاحبها.",
    modesTitle: "من القائل — المجال",
    modes: ["شخصيات تاريخية", "شعراء وأدباء", "مقولات خالدة", "خيارات متعددة"],
    autoSystemLabel: "نظام 4 شخصيات تاريخية وأدبية",
  },
  {
    id: "riddle-of-day",
    name: "لغز اليوم",
    code: "16",
    tag: "100 لغز ذكاء",
    description: "مكتبة كبيرة من الألغاز الذكية والمنطقية والحسابية والخادعة.",
    modesTitle: "لغز اليوم — درجة الصعوبة",
    modes: ["لغز ذكاء", "لغز حسابي", "لغز خادع", "تلميح إضافي"],
    autoSystemLabel: "نظام 4 حلول للألغاز وتصحيح تلقائي",
  },
  {
    id: "cursed-box",
    name: "الصندوق الملعون",
    code: "17",
    tag: "مخاطرة وتشويق • 100 جولة",
    description: "اختر صندوقاً بحذر: إما مكافأة مضاعفة أو خصم وإقصاء مفاجئ.",
    modesTitle: "الصندوق الملعون — مستوى الخطورة",
    modes: ["خطورة متوسطة", "مغامرة كبرى", "تبديل النقاط", "نجاة أو خروج"],
    autoSystemLabel: "نظام 4 صناديق مخاطرة وتطبيق تلقائي",
  },
  {
    id: "teams-battle",
    name: "معركة الفرق",
    code: "18",
    tag: "مواجهة مباشرة • 100 جولة",
    description: "صراع مباشر بين فريقين أو أكثر لجمع النقاط وحسم السيطرة.",
    modesTitle: "معركة الفرق — تقسيم الفرق",
    modes: ["الأحمر ضد الأزرق", "3 فرق", "4 فرق", "كابتن كل فريق"],
    autoSystemLabel: "نظام 4 خيارات وحساب مباشر للفرق",
  },
  {
    id: "forbidden-word",
    name: "الكلمة الممنوعة",
    code: "19",
    tag: "حذر وتركيز • 100 جولة",
    description: "تحدّى المشاركين على الوصف أو الإجابة دون استخدام الكلمات المحظورة.",
    modesTitle: "الكلمة الممنوعة — القاعدة",
    modes: ["كلمة واحدة ممنوعة", "3 كلمات ممنوعة", "وصف بدون أسماء", "إقصاء فوري للخطأ"],
    autoSystemLabel: "نظام 4 اختيارات وتنبيه الكلمة المحظورة",
  },
  {
    id: "order-events",
    name: "رتب الأحداث",
    code: "20",
    tag: "ترتيب وتسلسل • 100 جولة",
    description: "رتّب العناصر أو الأحداث أو الأرقام بالترتيب الصحيح بأسرع وقت.",
    modesTitle: "رتب الأحداث — نوع الترتيب",
    modes: ["من الأقدم للأحدث", "من الأصغر للأكبر", "ترتيب خطوات", "ترتيب عشوائي"],
    autoSystemLabel: "نظام 4 ترتيبات ومطابقة التسلسل تلقائياً",
  },
  {
    id: "speed-10s",
    name: "تحدي السرعة 10 ثوانٍ",
    code: "21",
    tag: "أدرينالين • 100 جولة",
    description: "جولات خاطفة بوقت 10 ثوانٍ فقط لاختبار سرعة رد الفعل والكتابة.",
    modesTitle: "تحدي السرعة 10 ثوانٍ — النمط",
    modes: ["سؤال خاطف", "رقم سريع", "كلمة فورية", "مواجهة ثنائية"],
    autoSystemLabel: "نظام 4 أرقام سريعة وتصحيح فوري",
  },
  {
    id: "fastest-reflex",
    name: "أسرع رد فعل",
    code: "22",
    tag: "سرعة استجابة • 100 جولة",
    description: "من يلتقط الإشارة أو الكلمة المفتاحية أولاً في الشات يحصد النقطة.",
    modesTitle: "أسرع رد فعل — نوع الإشارة",
    modes: ["كلمة في الشات", "رمز خاص", "تغيير مفاجئ", "إقصاء الأبطأ"],
    autoSystemLabel: "نظام 4 إشارات واستجابة تلقائية",
  },
  {
    id: "number-vault",
    name: "خزنة الأرقام",
    code: "23",
    tag: "تخمين وتلميح • 100 جولة",
    description: "كسر الرقم السري للخزنة عبر تلميحات (أعلى / أقل) من تعليقات البث.",
    modesTitle: "خزنة الأرقام — عدد الخانات",
    modes: ["خزنة رقمين", "خزنة 3 أرقام", "خزنة 4 أرقام", "محاولات محدودة"],
    autoSystemLabel: "نظام 4 رموز للخزنة وكشف فوري للرقم السري",
  },
  {
    id: "royal-dice",
    name: "النرد الملكي",
    code: "24",
    tag: "حظ وأرقام • 100 جولة",
    description: "رمية نرد حاسمة تحدد النقاط، التقدم، أو نوع التحدي التالي.",
    modesTitle: "النرد الملكي — نظام الرمية",
    modes: ["نرد واحد", "نردان", "مضاعف الأرقام", "تحدي الرقم الأعلى"],
    autoSystemLabel: "نظام 4 نتائج للنرد وحساب النقاط تلقائياً",
  },
  {
    id: "four-choices-quiz",
    name: "سؤال الخيارات الأربع",
    code: "25",
    tag: "100 سؤال اختيارات",
    description: "أسئلة بخيارات (A - B - C - D) وتصويت سريع من المتابعين.",
    modesTitle: "سؤال الخيارات الأربع — الأسلوب",
    modes: ["كلاسيكي A-B-C-D", "نقاط مضاعفة", "جولة إنقاذ", "تحدي الفرق"],
    autoSystemLabel: "نظام 4 خيارات وتصحيح تلقائي فوري",
  },
  {
    id: "capitals-challenge",
    name: "تحدي العواصم",
    code: "26",
    tag: "100 عاصمة ودولة",
    description: "اذكر عاصمة الدولة المطلوبة أو الدولة التابعة للعاصمة المعروضة.",
    modesTitle: "تحدي العواصم — الاتجاه",
    modes: ["من الدولة للعاصمة", "من العاصمة للدولة", "عواصم عربية", "عواصم عالمية"],
    autoSystemLabel: "نظام 4 عواصم/دول وتصحيح تلقائي",
  },
  {
    id: "guess-character",
    name: "تخمين الشخصية",
    code: "27",
    tag: "100 شخصية",
    description: "تحدي تخمين الشخصية مع عرض صورتها عند كشف الإجابة.",
    modesTitle: "تخمين الشخصية — الفئة",
    modes: ["شخصيات مشهورة", "تاريخية وأدبية", "رياضية وفنية", "3 تلميحات فقط"],
    autoSystemLabel: "نظام 4 شخصيات وكشف الصورة التلقائي",
  },
  {
    id: "odd-one-out",
    name: "الدخيل المختلف",
    code: "28",
    tag: "100 مجموعة",
    description: "حدد العنصر أو الكلمة المختلفة عن باقي المجموعة بأسرع وقت.",
    modesTitle: "الدخيل المختلف — نمط المجموعة",
    modes: ["كلمات ومعاني", "أرقام وأنماط", "دول ومدن", "أشياء متشابهة"],
    autoSystemLabel: "نظام 4 عناصر وتحديد الدخيل تلقائياً",
  },
  {
    id: "revenge-round",
    name: "جولة الانتقام",
    code: "29",
    tag: "قلب الموازين • 100 جولة",
    description: "جولة خاصة تمنح المتأخرين أو المستبعدين فرصة خطف الفوز والنقاط.",
    modesTitle: "جولة الانتقام — آلية الجولة",
    modes: ["سرقة نقاط", "عودة المقصيين", "سؤال بقيمة مضاعفة", "تحدي المتصدر"],
    autoSystemLabel: "نظام 4 خيارات خطف النقاط التلقائي",
  },
  {
    id: "golden-crown",
    name: "التاج الذهبي",
    code: "30",
    tag: "الجولة النهائية • 100 جولة",
    description: "ختام المنافسة بجولة حاسمة لتتويج بطل البث وحسم اللقب الذهبي.",
    modesTitle: "التاج الذهبي — نظام الختام",
    modes: ["نهائي مباشر", "أفضل من 3 جولات", "تحدي العمالقة", "تتويج البطل"],
    autoSystemLabel: "نظام 4 خيارات حاسمة للتتويج التلقائي",
  },
  {
    id: "who-is-the-artist",
    name: "تحدي نجوم وصناع الأثر",
    code: "31",
    tag: "منصة VIP • 100 جولة مشاهير",
    description:
      "منصة استعراض خاصة لنجوم العرب والعالم: تلميحات عامة، كشف صورة الوجه عند الإجابة، وخيارات فورية بالأخضر والأحمر.",
    modesTitle: "نجوم وصناع الأثر — نمط التحدي",
    modes: [
      "مشاهير عرب وأجانب",
      "من التلميح العام",
      "صورة الوجه عند الحل",
      "تحدي النخبة",
    ],
    autoSystemLabel: "نظام 4 نجوم مع كشف الوجه والتصحيح التلقائي",
  },
  {
    id: "islamic-questions",
    name: "أسئلة دينية",
    code: "32",
    tag: "100 سؤال ديني • خلط تلقائي",
    description:
      "أسئلة دينية في القرآن والسيرة والفقه والتاريخ؛ يتجدد ترتيبها في كل مرة تدخل.",
    modesTitle: "أسئلة دينية — نمط التحدي",
    modes: [
      "خلط عشوائي متجدد",
      "تحدي الصعوبة",
      "قرآن وسيرة وفقه",
      "سؤال الحسم الديني",
    ],
    autoSystemLabel: "نظام 4 خيارات دينية وتصحيح تلقائي فوري",
  },
];

const GAMES: GameItem[] = RAW_GAMES.map((g, idx) => {
  const pal = CARD_COLOR_PALETTE[idx % CARD_COLOR_PALETTE.length];
  return {
    ...g,
    accentHex: pal.hex,
    accentSoft: pal.soft,
  };
});

const RELIGIOUS_QUESTIONS: ReligiousQuestionItem[] = [
  { id: 1, level: "easy", q: "ما هو الركن الأول من أركان الإسلام؟", a: "الشهادتان", opts: ["الشهادتان", "إقام الصلاة", "إيتاء الزكاة", "صوم رمضان"] },
  { id: 2, level: "easy", q: "كم عدد الصلوات المفروضة في اليوم والليلة؟", a: "5 صلوات", opts: ["3 صلوات", "5 صلوات", "6 صلوات", "7 صلوات"] },
  { id: 3, level: "easy", q: "في أي شهر يُصام شهر رمضان المبارك؟", a: "الشهر التاسع الهجري", opts: ["الشهر السابع الهجري", "الشهر الثامن الهجري", "الشهر التاسع الهجري", "الشهر العاشر الهجري"] },
  { id: 4, level: "easy", q: "ما اسم الكتاب المنزل على النبي محمد ﷺ؟", a: "القرآن الكريم", opts: ["الزبور", "الإنجيل", "القرآن الكريم", "التوراة"] },
  { id: 5, level: "easy", q: "ما القبلة التي يتجه إليها المسلمون في صلاتهم؟", a: "الكعبة المشرفة", opts: ["المسجد الأقصى", "الكعبة المشرفة", "مسجد قباء", "قبة الصخرة"] },
  { id: 6, level: "easy", q: "ما هو أول شهر في السنة الهجرية؟", a: "محرم", opts: ["صفر", "محرم", "رجب", "شوال"] },
  { id: 7, level: "easy", q: "كم عدد أركان الإيمان؟", a: "6 أركان", opts: ["4 أركان", "5 أركان", "6 أركان", "7 أركان"] },
  { id: 8, level: "easy", q: "ما اسم الغار الذي كان يتحنث فيه النبي محمد ﷺ قبل البعثة؟", a: "غار حراء", opts: ["غار ثور", "غار حراء", "غار أحد", "غار بدر"] },
  { id: 9, level: "easy", q: "من هو أول الخلفاء الراشدين؟", a: "أبو بكر الصديق رضي الله عنه", opts: ["عمر بن الخطاب رضي الله عنه", "أبو بكر الصديق رضي الله عنه", "عثمان بن عفان رضي الله عنه", "علي بن أبي طالب رضي الله عنه"] },
  { id: 10, level: "hard", q: "ما السورة القرآنية التي تبدأ وتنتهي بالتسبيح ولا تحتوي على حرف الميم؟", a: "سورة الكوثر", opts: ["سورة الإخلاص", "سورة الكوثر", "سورة الفلق", "سورة الناس"] },
  { id: 11, level: "hard", q: "كم مرة ورد اسم «موسى» عليه السلام في القرآن الكريم؟", a: "136 مرة", opts: ["115 مرة", "124 مرة", "136 مرة", "148 مرة"] },
  { id: 12, level: "hard", q: "من الصحابي الذي لُقب بـ «ترجمان القرآن» و«حبر الأمة»؟", a: "عبد الله بن عباس رضي الله عنهما", opts: ["عبد الله بن مسعود رضي الله عنه", "عبد الله بن عباس رضي الله عنهما", "أبي بن كعب رضي الله عنه", "معاذ بن جبل رضي الله عنه"] },
];

const STARS_ROSTER: CelebRoundItem[] = [
  { id: "star-01", name: "عادل إمام", domain: "سينما ومسرح", clue: "ممثل كوميدي ومسرحي مصري معروف", imageUrl: "/images/celebs/01.jpg" },
  { id: "star-02", name: "فيروز", domain: "طرب وموسيقى", clue: "مطربة لبنانية معروفة بصوتها العذب", imageUrl: "/images/celebs/02.jpg" },
  { id: "star-03", name: "محمد عبده", domain: "طرب وخليجيات", clue: "فنان سعودي معروف في الغناء العربي", imageUrl: "/images/celebs/03.jpg" },
  { id: "star-04", name: "كاظم الساهر", domain: "غناء وتلحين", clue: "مطرب وملحن عراقي معروف", imageUrl: "/images/celebs/04.jpg" },
  { id: "star-05", name: "محمد صلاح", domain: "كرة قدم", clue: "لاعب كرة قدم مصري دولي", imageUrl: "/images/celebs/17.jpg" },
  { id: "star-06", name: "سالم الدوسري", domain: "كرة قدم", clue: "لاعب كرة قدم سعودي دولي", imageUrl: "/images/celebs/18.jpg" },
  { id: "star-07", name: "ليونيل ميسي", domain: "كرة قدم", clue: "لاعب كرة قدم أرجنتيني دولي", imageUrl: "/images/celebs/21.jpg" },
  { id: "star-08", name: "كريستيانو رونالدو", domain: "كرة قدم", clue: "لاعب كرة قدم برتغالي دولي", imageUrl: "/images/celebs/22.jpg" },
];

function generateCode() {
  if (typeof window === "undefined") return "1000";
  return String(Math.floor(1000 + Math.random() * 9000));
}

function createVisualCardDataUrl(
  topLabel: string,
  centerText: string,
  bottomLabel: string,
  accentHex: string
): string {
  const safeTop = topLabel.replace(/[<>&"]/g, "");
  const safeCenter = centerText.replace(/[<>&"]/g, "");
  const safeBottom = bottomLabel.replace(/[<>&"]/g, "");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="560" height="340" viewBox="0 0 560 340">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#14111d"/>
          <stop offset="55%" stop-color="#09080d"/>
          <stop offset="100%" stop-color="#19131a"/>
        </linearGradient>
      </defs>
      <rect width="560" height="340" rx="24" fill="url(#bgGrad)"/>
      <rect x="14" y="14" width="532" height="312" rx="18" fill="none" stroke="${accentHex}" stroke-width="2.5" stroke-opacity="0.75"/>
      <text x="280" y="64" text-anchor="middle" fill="${accentHex}" font-family="Tahoma, Arial, sans-serif" font-size="18" font-weight="bold">${safeTop}</text>
      <line x1="120" y1="88" x2="440" y2="88" stroke="${accentHex}" stroke-width="1" stroke-opacity="0.35"/>
      <text x="280" y="182" text-anchor="middle" fill="#ffffff" font-family="Tahoma, Arial, sans-serif" font-size="36" font-weight="900">${safeCenter}</text>
      <text x="280" y="286" text-anchor="middle" fill="#cbd5e1" font-family="Tahoma, Arial, sans-serif" font-size="16">${safeBottom}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export default function Home() {
  const [selectedGameId, setSelectedGameId] = useState<string>(GAMES[0].id);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [themeKey, setThemeKey] = useState<LuxuryThemeKey>("royalGold");
  const [matchConfig, setMatchConfig] =
    useState<MatchSetupConfig>(DEFAULT_MATCH_CONFIG);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [roomCode, setRoomCode] = useState<string>("1000");
  const [selectedModeIndex, setSelectedModeIndex] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [revealAnswer, setRevealAnswer] = useState<boolean>(false);
  const [religiousIndex, setReligiousIndex] = useState<number>(0);
  const [starIndex, setStarIndex] = useState<number>(0);

  useEffect(() => {
    setRoomCode(generateCode());
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as {
        selectedGameId?: string;
        searchQuery?: string;
        themeKey?: LuxuryThemeKey;
        matchConfig?: MatchSetupConfig;
        roundNumber?: number;
      };
      if (parsed.selectedGameId && GAMES.some((g) => g.id === parsed.selectedGameId)) {
        setSelectedGameId(parsed.selectedGameId);
      }
      if (typeof parsed.searchQuery === "string") {
        setSearchQuery(parsed.searchQuery);
      }
      if (parsed.themeKey && LUXURY_THEMES[parsed.themeKey]) {
        setThemeKey(parsed.themeKey);
      }
      if (parsed.matchConfig) {
        setMatchConfig({
          ...DEFAULT_MATCH_CONFIG,
          ...parsed.matchConfig,
          scores: {
            ...DEFAULT_MATCH_CONFIG.scores,
            ...(parsed.matchConfig.scores || {}),
          },
        });
      }
      if (typeof parsed.roundNumber === "number" && parsed.roundNumber > 0) {
        setRoundNumber(parsed.roundNumber);
      }
    } catch {
      // تجاهل أخطاء التخزين المحلي عند عدم توفره
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          selectedGameId,
          searchQuery,
          themeKey,
          matchConfig,
          roundNumber,
        })
      );
    } catch {
      // تجاهل أخطاء الحفظ في التخزين المحلي
    }
  }, [selectedGameId, searchQuery, themeKey, matchConfig, roundNumber]);

  const activeTheme = LUXURY_THEMES[themeKey];
  const activeGame = GAMES.find((g) => g.id === selectedGameId) ?? GAMES[0];
  const filteredGames = GAMES.filter((g) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      g.name.toLowerCase().includes(q) ||
      g.code.includes(q) ||
      g.tag.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q)
    );
  });

  const activeReligious =
    RELIGIOUS_QUESTIONS[religiousIndex % RELIGIOUS_QUESTIONS.length];
  const activeStar = STARS_ROSTER[starIndex % STARS_ROSTER.length];

  const currentQuestionText =
    activeGame.id === "islamic-questions"
      ? activeReligious.q
      : activeGame.id === "who-is-the-artist"
        ? `تلميح النجم: ${activeStar.clue} (${activeStar.domain})`
        : `${activeGame.name} — الجولة رقم ${roundNumber} (${activeGame.modes[selectedModeIndex % activeGame.modes.length]})`;

  const currentChoices =
    activeGame.id === "islamic-questions"
      ? activeReligious.opts
      : activeGame.id === "who-is-the-artist"
        ? STARS_ROSTER.slice(0, 4).map((s) => s.name)
        : ["خيار A", "خيار B", "خيار C", "خيار D"];

  const currentCorrectAnswer =
    activeGame.id === "islamic-questions"
      ? activeReligious.a
      : activeGame.id === "who-is-the-artist"
        ? activeStar.name
        : currentChoices[0];

  const cardPreviewUrl = createVisualCardDataUrl(
    `AZ LIVE • رمز الغرفة ${roomCode}`,
    activeGame.name,
    `الجولة ${roundNumber} • ${activeTheme.label}`,
    activeGame.accentHex || activeTheme.primary
  );

  const handleNextRound = () => {
    setRoundNumber((r) => r + 1);
    setSelectedChoice(null);
    setRevealAnswer(false);
    setReligiousIndex((i) => i + 1);
    setStarIndex((i) => i + 1);
  };

  const updateScore = (delta: number, teamIdx = 0, side: "right" | "left" = "right") => {
    setMatchConfig((prev) => {
      if (prev.playSystem === "solo") {
        return {
          ...prev,
          scores: {
            ...prev.scores,
            solo: Math.max(0, prev.scores.solo + delta),
          },
        };
      }
      if (prev.playSystem === "twoTeams") {
        return {
          ...prev,
          scores: {
            ...prev.scores,
            [side]: Math.max(0, prev.scores[side] + delta),
          },
        };
      }
      const nextFour: [number, number, number, number] = [...prev.scores.four] as [
        number,
        number,
        number,
        number,
      ];
      nextFour[teamIdx] = Math.max(0, nextFour[teamIdx] + delta);
      return {
        ...prev,
        scores: {
          ...prev.scores,
          four: nextFour,
        },
      };
    });
  };

  const resetAllScores = () => {
    setMatchConfig((prev) => ({
      ...prev,
      scores: {
        solo: 0,
        right: 0,
        left: 0,
        four: [0, 0, 0, 0],
      },
    }));
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-neutral-950 text-neutral-100 p-4 md:p-8"
      style={{
        boxShadow: `inset 0 0 120px -40px ${activeTheme.glow}`,
      }}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-neutral-800 pb-5">
          <div>
            <div className="flex items-center gap-3">
              <span
                className="px-3 py-1 rounded-full text-xs font-bold border"
                style={{
                  color: activeTheme.primaryLight,
                  borderColor: activeTheme.primary,
                  backgroundColor: "rgba(255,255,255,0.04)",
                }}
              >
                AZ LIVE • 32 لعبة
              </span>
              <span className="text-xs text-neutral-400">
                رمز البث: <strong className="text-neutral-200">{roomCode}</strong>
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-2">
              منصة ألعاب البث المباشر التفاعلية
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(LUXURY_THEMES) as LuxuryThemeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setThemeKey(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  themeKey === key
                    ? "bg-white text-neutral-950 border-white"
                    : "bg-neutral-900 text-neutral-300 border-neutral-700 hover:border-neutral-500"
                }`}
              >
                {LUXURY_THEMES[key].label}
              </button>
            ))}
          </div>
        </header>

        <section className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-neutral-400 ml-1">نظام اللعب:</span>
            <button
              type="button"
              onClick={() =>
                setMatchConfig((p) => ({ ...p, playSystem: "solo" }))
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                matchConfig.playSystem === "solo"
                  ? "bg-amber-500 text-neutral-950 border-amber-400"
                  : "bg-neutral-950 text-neutral-300 border-neutral-800"
              }`}
            >
              فردي
            </button>
            <button
              type="button"
              onClick={() =>
                setMatchConfig((p) => ({ ...p, playSystem: "twoTeams" }))
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                matchConfig.playSystem === "twoTeams"
                  ? "bg-amber-500 text-neutral-950 border-amber-400"
                  : "bg-neutral-950 text-neutral-300 border-neutral-800"
              }`}
            >
              فريقان
            </button>
            <button
              type="button"
              onClick={() =>
                setMatchConfig((p) => ({ ...p, playSystem: "fourTeams" }))
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                matchConfig.playSystem === "fourTeams"
                  ? "bg-amber-500 text-neutral-950 border-amber-400"
                  : "bg-neutral-950 text-neutral-300 border-neutral-800"
              }`}
            >
              4 فرق
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {matchConfig.playSystem === "solo" && (
              <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 px-3 py-1.5 rounded-xl">
                <span className="text-xs text-neutral-400">النقاط:</span>
                <span className="font-bold text-amber-400">
                  {matchConfig.scores.solo}
                </span>
                <button
                  type="button"
                  onClick={() => updateScore(1)}
                  className="px-2 py-0.5 rounded bg-emerald-600 text-white text-xs font-bold"
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={() => updateScore(-1)}
                  className="px-2 py-0.5 rounded bg-rose-600 text-white text-xs font-bold"
                >
                  -1
                </button>
              </div>
            )}

            {matchConfig.playSystem === "twoTeams" && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 px-3 py-1.5 rounded-xl">
                  <span className="text-xs text-neutral-300">
                    {matchConfig.teamRightName}:
                  </span>
                  <span className="font-bold text-amber-400">
                    {matchConfig.scores.right}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateScore(1, 0, "right")}
                    className="px-2 py-0.5 rounded bg-emerald-600 text-white text-xs font-bold"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => updateScore(-1, 0, "right")}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white text-xs font-bold"
                  >
                    -1
                  </button>
                </div>

                <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 px-3 py-1.5 rounded-xl">
                  <span className="text-xs text-neutral-300">
                    {matchConfig.teamLeftName}:
                  </span>
                  <span className="font-bold text-amber-400">
                    {matchConfig.scores.left}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateScore(1, 0, "left")}
                    className="px-2 py-0.5 rounded bg-emerald-600 text-white text-xs font-bold"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => updateScore(-1, 0, "left")}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white text-xs font-bold"
                  >
                    -1
                  </button>
                </div>
              </div>
            )}

            {matchConfig.playSystem === "fourTeams" && (
              <div className="flex flex-wrap items-center gap-2">
                {matchConfig.fourTeamsNames.map((tName, idx) => (
                  <div
                    key={tName}
                    className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 px-2.5 py-1.5 rounded-xl"
                  >
                    <span className="text-xs text-neutral-300">{tName}:</span>
                    <span className="font-bold text-amber-400">
                      {matchConfig.scores.four[idx]}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateScore(1, idx)}
                      className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-xs font-bold"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => updateScore(-1, idx)}
                      className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-xs font-bold"
                    >
                      -1
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={resetAllScores}
              className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-200"
            >
              تصفير النقاط
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-neutral-900/75 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">
                الألعاب ({filteredGames.length} / {GAMES.length})
              </h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالاسم أو الرقم..."
                className="w-44 md:w-52 bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[560px] overflow-y-auto pr-1">
              {filteredGames.map((game) => {
                const selected = game.id === activeGame.id;
                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => {
                      setSelectedGameId(game.id);
                      setSelectedModeIndex(0);
                      setSelectedChoice(null);
                      setRevealAnswer(false);
                    }}
                    className={`text-right p-3 rounded-xl border transition ${
                      selected
                        ? "bg-neutral-800 text-white"
                        : "bg-neutral-950/80 border-neutral-800 text-neutral-300 hover:border-neutral-700"
                    }`}
                    style={{
                      borderColor: selected
                        ? game.accentHex || activeTheme.primary
                        : undefined,
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1">
                      <span className="font-mono font-bold">#{game.code}</span>
                      <span>{game.tag}</span>
                    </div>
                    <div className="font-bold text-sm truncate">{game.name}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-7 space-y-6">
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-800 pb-4">
                <div>
                  <span
                    className="inline-block text-xs font-bold px-2.5 py-1 rounded-full border mb-2"
                    style={{
                      color: activeGame.accentHex || activeTheme.primaryLight,
                      borderColor: activeGame.accentHex || activeTheme.primary,
                      backgroundColor: activeGame.accentSoft,
                    }}
                  >
                    لعبة #{activeGame.code} • {activeGame.autoSystemLabel}
                  </span>
                  <h2 className="text-2xl font-extrabold text-white">
                    {activeGame.name}
                  </h2>
                  <p className="text-sm text-neutral-400 mt-1">
                    {activeGame.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <span className="text-xs px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300 font-semibold">
                    الجولة #{roundNumber}
                  </span>
                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-extrabold transition"
                  >
                    الجولة التالية
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-neutral-400">
                  {activeGame.modesTitle}
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeGame.modes.map((m, idx) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelectedModeIndex(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        selectedModeIndex === idx
                          ? "bg-white text-neutral-950 border-white"
                          : "bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-600"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 space-y-4">
                <div className="text-base font-bold text-white leading-relaxed">
                  {currentQuestionText}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentChoices.map((choice) => {
                    const isPicked = selectedChoice === choice;
                    const isRight = choice === currentCorrectAnswer;
                    let btnStyle =
                      "bg-neutral-900 border-neutral-800 text-neutral-200 hover:border-neutral-600";
                    if (revealAnswer && isRight) {
                      btnStyle =
                        "bg-emerald-950/80 border-emerald-500 text-emerald-200";
                    } else if (isPicked && revealAnswer && !isRight) {
                      btnStyle = "bg-rose-950/80 border-rose-500 text-rose-200";
                    } else if (isPicked) {
                      btnStyle =
                        "bg-amber-500/15 border-amber-400 text-amber-200";
                    }
                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => setSelectedChoice(choice)}
                        className={`text-right px-4 py-3 rounded-xl border text-sm font-semibold transition ${btnStyle}`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-800/80">
                  <button
                    type="button"
                    onClick={() => setRevealAnswer((v) => !v)}
                    className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white"
                  >
                    {revealAnswer ? "إخفاء الإجابة" : "كشف الإجابة الصحيحة"}
                  </button>

                  {revealAnswer && (
                    <div className="text-sm font-bold text-emerald-400">
                      الإجابة الصحيحة: {currentCorrectAnswer}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-4">
              <div className="text-xs font-bold text-neutral-400 mb-3">
                بطاقة العرض المباشر (جاهزة لمشاركة الشاشة)
              </div>
              <div className="rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950">
                <img
                  src={cardPreviewUrl}
                  alt={activeGame.name}
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}