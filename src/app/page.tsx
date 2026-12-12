'use client';

import React, { useEffect, useMemo, useState } from 'react';

type Stage = 'welcome' | 'games' | 'play';
type TeamMode = 'solo' | 'two' | 'four';

interface QuestionItem {
  question: string;
  options: string[];
  answer: string;
  hint?: string;
}

interface GameItem {
  id: string;
  title: string;
  category: string;
  badge: string;
  code: string;
  reward: string;
  accent: string;
  glow: string;
  description: string;
  questions: QuestionItem[];
}

interface BrandConfig {
  siteTitle: string;
  subtitle: string;
  welcomeTitle: string;
  welcomeBody: string;
  welcomeButton: string;
  platinumText: string;
  chromeText: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgColor: string;
  panelColor: string;
  fontScale: number;
}

const STORAGE_KEY = 'az_live_games_state';

const DEFAULT_CONFIG: BrandConfig = {
  siteTitle: 'منصة ألعاب البث المباشر التفاعلية',
  subtitle: 'تحديات فورية، جولات فرق، أسئلة جاهزة، ولمعة بلاتينية كرومية على كامل الشاشة',
  welcomeTitle: 'أهلاً بك في منصة ألعاب البث المباشر التفاعلية',
  welcomeBody:
    'ابدأ الجولة الآن مع جمهورك، اختر أي لعبة من الـ 32 لعبة، بدّل بين اللعب الفردي أو فريقين أو 4 فرق، واعرض الأسئلة والخيارات وأضف النقاط بضغطة واحدة.',
  welcomeButton: 'دخول المنصة والترحيب ←',
  platinumText: 'بلاتين AZ',
  chromeText: 'كروم بلاتين لامع',
  primaryColor: '#e2e8f0',
  secondaryColor: '#38bdf8',
  accentColor: '#a855f7',
  bgColor: '#05070e',
  panelColor: '#0c1120',
  fontScale: 1.15,
};

const ISLAMIC_QS: QuestionItem[] = [
  {
    question: 'ما هي أطول سورة في القرآن الكريم؟',
    options: ['سورة البقرة', 'سورة آل عمران', 'سورة النساء', 'سورة المائدة'],
    answer: 'سورة البقرة',
    hint: 'تقع في بداية المصحف الشريف',
  },
  {
    question: 'من هو الصحابي الذي لُقّب بـ «سيف الله المسلول»؟',
    options: ['خالد بن الوليد', 'عمر بن الخطاب', 'علي بن أبي طالب', 'سعد بن أبي وقاص'],
    answer: 'خالد بن الوليد',
    hint: 'قائد عسكري بارز في الفتوحات الإسلامية',
  },
  {
    question: 'كم عدد أركان الإسلام؟',
    options: ['5 أركان', '4 أركان', '6 أركان', '7 أركان'],
    answer: '5 أركان',
    hint: 'تبدأ بالشهادتين وتنتهي بالحج لمن استطاع',
  },
  {
    question: 'في أي شهر هجري أُنزل القرآن الكريم؟',
    options: ['شهر رمضان', 'شهر شوال', 'شهر رجب', 'شهر محرم'],
    answer: 'شهر رمضان',
    hint: 'شهر الصيام والقيام',
  },
];

const CELEB_QS: QuestionItem[] = [
  {
    question: 'ما هو اللقب الفني الشهير للفنان عادل إمام؟',
    options: ['الزعيم', 'الإمبراطور', 'الفتى الأسمر', 'الوحش'],
    answer: 'الزعيم',
    hint: 'ارتبط بالعديد من المسرحيات والأفلام الكوميدية والسياسية',
  },
  {
    question: 'من هي المطربة التي عُرفت بلقب «كوكب الشرق»؟',
    options: ['أم كلثوم', 'فيروز', 'صباح', 'ماجدة الرومي'],
    answer: 'أم كلثوم',
    hint: 'من أعلام الغناء العربي الكلاسيكي',
  },
  {
    question: 'من هو اللاعب العربي الملقب بـ «الفخر العربي» في الدوري الإنجليزي؟',
    options: ['محمد صلاح', 'رياض محرز', 'أشرف حكيمي', 'سالم الدوسري'],
    answer: 'محمد صلاح',
    hint: 'تألق مع ليفربول وحقق لقب الدوري الإنجليزي ودوري الأبطال',
  },
  {
    question: 'من هو الفنان الذي اشتهر بدور «إسماعيل يس» في الكوميديا الكلاسيكية؟',
    options: ['إسماعيل يس نفسه', 'فؤاد المهندس', 'عبد المنعم مدبولي', 'سعيد صالح'],
    answer: 'إسماعيل يس نفسه',
    hint: 'له سلسلة أفلام تحمل اسمه الشهير',
  },
];

const RIDDLE_QS: QuestionItem[] = [
  {
    question: 'ما هو الشيء الذي يكتب ولا يقرأ؟',
    options: ['القلم', 'الكتاب', 'الدفتر', 'السبورة'],
    answer: 'القلم',
    hint: 'نستخدمه للكتابة بالحبر أو الرصاص',
  },
  {
    question: 'شيء له أسنان ولا يعض، فما هو؟',
    options: ['المشط', 'المنشار', 'المفتاح', 'المقص'],
    answer: 'المشط',
    hint: 'نستخدمه لتصفيف الشعر',
  },
  {
    question: 'ما هو الشيء الذي كلما زاد نقص؟',
    options: ['العمر', 'الماء', 'الرصيد', 'الظل'],
    answer: 'العمر',
    hint: 'يمضي مع مرور السنوات',
  },
  {
    question: 'ما هو البيت الذي ليس فيه أبواب ولا نوافذ؟',
    options: ['بيت الشعر', 'بيت النمل', 'بيت العنكبوت', 'البيت الصغير'],
    answer: 'بيت الشعر',
    hint: 'يُقال في البلاغة والأدب',
  },
];

const NUMBER_QS: QuestionItem[] = [
  {
    question: 'ما هو ناتج (15 × 4) + 10؟',
    options: ['70', '60', '75', '80'],
    answer: '70',
    hint: '15 × 4 يساوي 60',
  },
  {
    question: 'ما هو الرقم التالي في المتتابعة: 5، 10، 20، 40، ...؟',
    options: ['80', '60', '50', '100'],
    answer: '80',
    hint: 'نضرب كل عدد في 2',
  },
  {
    question: 'كم دقيقة في ثلاث ساعات؟',
    options: ['180 دقيقة', '120 دقيقة', '150 دقيقة', '240 دقيقة'],
    answer: '180 دقيقة',
    hint: 'الساعة الواحدة فيها 60 دقيقة',
  },
  {
    question: 'إذا كان معك 500 نقطة وأعطيت فريقاً 175 نقطة، كم يتبقى معك؟',
    options: ['325 نقطة', '375 نقطة', '275 نقطة', '350 نقطة'],
    answer: '325 نقطة',
    hint: 'اطرح 175 من 500',
  },
];

const GENERAL_QS: QuestionItem[] = [
  {
    question: 'ما هي أكبر قارة في العالم من حيث المساحة؟',
    options: ['آسيا', 'إفريقيا', 'أوروبا', 'أمريكا الشمالية'],
    answer: 'آسيا',
    hint: 'تضم أكبر دول العالم سكاناً ومساحة',
  },
  {
    question: 'ما هو أسرع حيوان بري؟',
    options: ['الفهد', 'الحصان', 'الغزال', 'الأسد'],
    answer: 'الفهد',
    hint: 'يتميز بالرشاقة والسرعة العالية في الانطلاق',
  },
  {
    question: 'كم عدد أيام السنة الكبيسة؟',
    options: ['366 يوماً', '365 يوماً', '364 يوماً', '360 يوماً'],
    answer: '366 يوماً',
    hint: 'يزيد فيها شهر فبراير يوماً واحداً',
  },
  {
    question: 'ما هي عاصمة المملكة العربية السعودية؟',
    options: ['الرياض', 'جدة', 'مكة المكرمة', 'الدمام'],
    answer: 'الرياض',
    hint: 'تقع في قلب نجد وسط المملكة',
  },
];

const RAW_GAMES: Array<{
  title: string;
  category: string;
  code: string;
  reward: string;
  accent: string;
  glow: string;
}> = [
  { title: 'عجلة الحظ', category: 'حظ وملكية', code: 'AZ LIVE • 2026', reward: 'الجائزة: +100 ذهب ملكي', accent: '#f59e0b', glow: 'rgba(245, 158, 11, 0.35)' },
  { title: 'الصندوق الملعون', category: 'مغامرة وأسئلة', code: '6180 الغرفة', reward: 'الجولة 1 • ذهب ملكي', accent: '#a855f7', glow: 'rgba(168, 85, 247, 0.35)' },
  { title: 'أسرع إجابة', category: 'سرعة وتفاعل', code: 'FAST • LIVE', reward: 'أول إجابة صحيحة = +100', accent: '#38bdf8', glow: 'rgba(56, 189, 248, 0.35)' },
  { title: 'أسئلة إسلامية', category: 'إسلاميات', code: 'ISLAMIC • Q', reward: 'نور المعرفة +100', accent: '#10b981', glow: 'rgba(16, 185, 129, 0.35)' },
  { title: 'تحدي المشاهير', category: 'مشاهير', code: 'STARS • LIVE', reward: 'نجم البث +100', accent: '#f43f5e', glow: 'rgba(244, 63, 94, 0.35)' },
  { title: 'ألغاز ذكية', category: 'ألغاز', code: 'RIDDLE • PRO', reward: 'تحدي العقول +100', accent: '#6366f1', glow: 'rgba(99, 102, 241, 0.35)' },
  { title: 'تحدي الأرقام', category: 'أرقام', code: 'NUMBERS • AZ', reward: 'حساب سريع +100', accent: '#eab308', glow: 'rgba(234, 179, 8, 0.35)' },
  { title: 'تحدي الاختيارات', category: 'خيارات', code: 'CHOICE • 4X', reward: 'اختر بثقة +100', accent: '#06b6d4', glow: 'rgba(6, 182, 212, 0.35)' },
  { title: 'خمن الرقم', category: 'أرقام', code: 'GUESS • NUM', reward: 'قرب الرقم +100', accent: '#ec4899', glow: 'rgba(236, 72, 153, 0.35)' },
  { title: '4 فرق', category: 'فرق', code: 'TEAMS • 4', reward: 'صراع الفرق الأربعة', accent: '#22c55e', glow: 'rgba(34, 197, 94, 0.35)' },
  { title: 'فريقين', category: 'فرق', code: 'TEAMS • 2', reward: 'مواجهة مباشرة', accent: '#3b82f6', glow: 'rgba(59, 130, 246, 0.35)' },
  { title: 'معلومات عامة', category: 'ثقافة', code: 'GENERAL • Q', reward: 'ثقافة البث +100', accent: '#f97316', glow: 'rgba(249, 115, 22, 0.35)' },
  { title: 'صح أو خطأ', category: 'خيارات', code: 'TRUE / FALSE', reward: 'حسم سريع +100', accent: '#14b8a6', glow: 'rgba(20, 184, 166, 0.35)' },
  { title: 'من هو؟', category: 'مشاهير', code: 'WHO IS IT', reward: 'اكتشف الشخصية +100', accent: '#e11d48', glow: 'rgba(225, 29, 72, 0.35)' },
  { title: 'فوازير سريعة', category: 'ألغاز', code: 'FLASH • Q', reward: 'ذكاء ولباقة +100', accent: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.35)' },
  { title: 'سؤال وجواب', category: 'ثقافة', code: 'Q & A • LIVE', reward: 'تفاعل الجمهور +100', accent: '#fbbf24', glow: 'rgba(251, 191, 36, 0.35)' },
  { title: 'تحدي الكلمات', category: 'ألغاز', code: 'WORDS • AZ', reward: 'كنز الحروف +100', accent: '#0ea5e9', glow: 'rgba(14, 165, 233, 0.35)' },
  { title: 'المليون نقطة', category: 'حظ وملكية', code: 'MILLION • PTS', reward: 'جائزة كبرى +200', accent: '#f59e0b', glow: 'rgba(245, 158, 11, 0.35)' },
  { title: 'جولة الأبطال', category: 'فرق', code: 'CHAMPS • LIVE', reward: 'لقب الجولة +100', accent: '#4ade80', glow: 'rgba(74, 222, 128, 0.35)' },
  { title: 'تحدي العباقرة', category: 'ثقافة', code: 'GENIUS • Q', reward: 'نقاط التميز +100', accent: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.35)' },
  { title: 'أسرع تعليق', category: 'سرعة وتفاعل', code: 'CHAT • SPEED', reward: 'بطل الشات +100', accent: '#38bdf8', glow: 'rgba(56, 189, 248, 0.35)' },
  { title: 'أسئلة السيرة', category: 'إسلاميات', code: 'SEERAH • Q', reward: 'نور السيرة +100', accent: '#10b981', glow: 'rgba(16, 185, 129, 0.35)' },
  { title: 'نجوم الشاشة', category: 'مشاهير', code: 'SCREEN • VIP', reward: 'تحدي النجوم +100', accent: '#f43f5e', glow: 'rgba(244, 63, 94, 0.35)' },
  { title: 'شفرة الغموض', category: 'ألغاز', code: 'CODE • MYSTERY', reward: 'فك الشفرة +100', accent: '#818cf8', glow: 'rgba(129, 140, 248, 0.35)' },
  { title: 'سباق الحساب', category: 'أرقام', code: 'MATH • RACE', reward: 'سرعة الحساب +100', accent: '#facc15', glow: 'rgba(250, 204, 21, 0.35)' },
  { title: 'الاختيار الذكي', category: 'خيارات', code: 'SMART • PICK', reward: 'اختيار موفق +100', accent: '#22d3ee', glow: 'rgba(34, 211, 238, 0.35)' },
  { title: 'صندوق المفاجآت', category: 'حظ وملكية', code: 'SURPRISE • BOX', reward: 'مفاجأة البث +100', accent: '#c084fc', glow: 'rgba(192, 132, 252, 0.35)' },
  { title: 'ديربي الفرق', category: 'فرق', code: 'DERBY • TEAMS', reward: 'حماس الفرق +100', accent: '#60a5fa', glow: 'rgba(96, 165, 250, 0.35)' },
  { title: 'عواصم وبلدان', category: 'ثقافة', code: 'WORLD • MAPS', reward: 'رحلة المعرفة +100', accent: '#fb923c', glow: 'rgba(251, 146, 60, 0.35)' },
  { title: 'نبض التفاعل', category: 'سرعة وتفاعل', code: 'PULSE • LIVE', reward: 'تحدي مباشر +100', accent: '#38bdf8', glow: 'rgba(56, 189, 248, 0.35)' },
  { title: 'معلومات دينية', category: 'إسلاميات', code: 'DEEN • LIGHT', reward: 'فائدة وأجر +100', accent: '#10b981', glow: 'rgba(16, 185, 129, 0.35)' },
  { title: 'ختام التحدي', category: 'حظ وملكية', code: 'FINALE • AZ', reward: 'تاج الفوز +200', accent: '#f59e0b', glow: 'rgba(245, 158, 11, 0.35)' },
];

function createQuestionsFor(index: number, title: string): QuestionItem[] {
  const all = [...ISLAMIC_QS, ...CELEB_QS, ...RIDDLE_QS, ...NUMBER_QS, ...GENERAL_QS];
  const start = (index * 2) % all.length;
  return [0, 1, 2, 3].map((offset) => {
    const q = all[(start + offset) % all.length];
    return {
      ...q,
      question: offset === 0 ? `(${title}) ${q.question}` : q.question,
    };
  });
}

const GAMES: GameItem[] = RAW_GAMES.map((g, i) => ({
  id: `game-${i + 1}`,
  title: g.title,
  category: g.category,
  badge: `لعبة ${i + 1} / 32`,
  code: g.code,
  reward: g.reward,
  accent: g.accent,
  glow: g.glow,
  description: `تحدي "${g.title}" بأسئلة جاهزة وخيارات واضحة وتبديل سريع بين الفرق واللاعبين.`,
  questions: createQuestionsFor(i, g.title),
}));

const TEAM_COLORS = ['#38bdf8', '#f43f5e', '#22c55e', '#f59e0b'];
const INITIAL_TEAMS = ['فريق الأبطال', 'فريق التحدي', 'فريق الصقور', 'فريق النجوم'];

export default function HomePage() {
  const [config, setConfig] = useState<BrandConfig>(DEFAULT_CONFIG);
  const [stage, setStage] = useState<Stage>('welcome');
  const [selectedGameId, setSelectedGameId] = useState<string>(GAMES[1].id);
  const [categoryFilter, setCategoryFilter] = useState<string>('الكل');
  const [customizerOpen, setCustomizerOpen] = useState<boolean>(false);

  const [teamMode, setTeamMode] = useState<TeamMode>('two');
  const [teamNames, setTeamNames] = useState<string[]>(INITIAL_TEAMS);
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [soloScore, setSoloScore] = useState<number>(0);

  const [qIndex, setQIndex] = useState<number>(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  const [customQ, setCustomQ] = useState<string>('');
  const [customOpts, setCustomOpts] = useState<string>('خيار 1, خيار 2, خيار 3, خيار 4');
  const [customAns, setCustomAns] = useState<string>('خيار 1');
  const [addedQs, setAddedQs] = useState<Record<string, QuestionItem[]>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.config) setConfig((prev) => ({ ...prev, ...parsed.config }));
        if (parsed.teamNames) setTeamNames(parsed.teamNames);
        if (parsed.scores) setScores(parsed.scores);
        if (typeof parsed.soloScore === 'number') setSoloScore(parsed.soloScore);
      }
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ config, teamNames, scores, soloScore })
      );
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, [config, teamNames, scores, soloScore]);

  const activeGame = useMemo(
    () => GAMES.find((g) => g.id === selectedGameId) || GAMES[0],
    [selectedGameId]
  );

  const questionsList = useMemo(() => {
    return [...activeGame.questions, ...(addedQs[activeGame.id] || [])];
  }, [activeGame, addedQs]);

  const currentQ = questionsList[qIndex % questionsList.length] || questionsList[0];

  const isPickedCorrect = pickedOption !== null && pickedOption === currentQ.answer;

  const categories = useMemo(() => {
    const set = new Set<string>(['الكل']);
    GAMES.forEach((g) => set.add(g.category));
    return Array.from(set);
  }, []);

  const visibleGames = useMemo(() => {
    if (categoryFilter === 'الكل') return GAMES;
    return GAMES.filter((g) => g.category === categoryFilter);
  }, [categoryFilter]);

  const teamCount = teamMode === 'solo' ? 0 : teamMode === 'two' ? 2 : 4;

  const enterGame = (id: string) => {
    setSelectedGameId(id);
    setQIndex(0);
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    setStage('play');
  };

  const addScore = (index: number, delta: number) => {
    if (teamMode === 'solo') {
      setSoloScore((s) => s + delta);
      return;
    }
    setScores((prev) => prev.map((v, i) => (i === index ? v + delta : v)));
  };

  const resetAllScores = () => {
    setScores([0, 0, 0, 0]);
    setSoloScore(0);
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQ.trim()) return;
    const opts = customOpts
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const validOpts = opts.length >= 2 ? opts : ['نعم', 'لا', 'خيار 3', 'خيار 4'];
    const created: QuestionItem = {
      question: customQ.trim(),
      options: validOpts,
      answer: customAns.trim() || validOpts[0],
      hint: 'سؤال مضاف من مقدم البث',
    };
    setAddedQs((prev) => ({
      ...prev,
      [activeGame.id]: [...(prev[activeGame.id] || []), created],
    }));
    setQIndex(questionsList.length);
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    setCustomQ('');
  };

  return (
    <div
      dir="rtl"
      style={{
        backgroundColor: config.bgColor,
        color: '#f8fafc',
        fontSize: `${Math.round(16 * config.fontScale)}px`,
        minHeight: '100vh',
        width: '100%',
      }}
      className="relative flex flex-col overflow-x-hidden"
    >
      <style>{`
        @keyframes shineSweep {
          0% { transform: translateX(-150%) skewX(-22deg); }
          100% { transform: translateX(260%) skewX(-22deg); }
        }
        @keyframes glowBreath {
          0%, 100% {
            box-shadow: 0 0 24px rgba(226, 232, 240, 0.25), 0 0 50px ${config.accentColor}33;
          }
          50% {
            box-shadow: 0 0 38px rgba(255, 255, 255, 0.42), 0 0 70px ${config.secondaryColor}44;
          }
        }
        .shine-bar::after {
          content: "";
          position: absolute;
          top: -20%;
          bottom: -20%;
          width: 42%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.48), transparent);
          animation: shineSweep 2.6s linear infinite;
          pointer-events: none;
        }
        .az-center-box {
          animation: glowBreath 3s ease-in-out infinite;
        }
        .platinum-chrome-text {
          background: linear-gradient(125deg, #ffffff 0%, #cbd5e1 25%, #f8fafc 48%, #94a3b8 72%, #ffffff 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          filter: drop-shadow(0 2px 12px rgba(255, 255, 255, 0.3));
        }
      `}</style>

      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-35"
        style={{
          background: `radial-gradient(circle at 50% 18%, rgba(226,232,240,0.14) 0%, transparent 45%), radial-gradient(circle at 15% 85%, ${config.accentColor}22 0%, transparent 45%), radial-gradient(circle at 85% 80%, ${config.secondaryColor}22 0%, transparent 45%)`,
        }}
      />

      <header
        style={{ backgroundColor: `${config.panelColor}f5`, borderColor: 'rgba(255,255,255,0.14)' }}
        className="sticky top-0 z-30 w-full border-b backdrop-blur-md"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStage('welcome')}
              style={{
                background: 'linear-gradient(135deg, #f8fafc, #94a3b8)',
              }}
              className="shine-bar relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white text-xl font-black text-slate-950"
            >
              AZ
            </button>
            <div className="text-right">
              <div className="text-lg sm:text-xl font-black text-white">{config.siteTitle}</div>
              <div className="text-xs sm:text-sm font-bold">
                <span className="platinum-chrome-text">{config.platinumText}</span> •{' '}
                <span className="platinum-chrome-text">{config.chromeText}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStage('welcome')}
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm sm:text-base font-extrabold text-white hover:bg-white/20"
            >
              رسالة الترحيب
            </button>
            <button
              type="button"
              onClick={() => setStage('games')}
              className="rounded-xl border border-slate-200/60 bg-white/15 px-4 py-2 text-sm sm:text-base font-extrabold text-white hover:bg-white/25"
            >
              الألعاب (32)
            </button>
            <button
              type="button"
              onClick={() => setCustomizerOpen((o) => !o)}
              style={{ backgroundColor: config.secondaryColor }}
              className="rounded-xl px-4 py-2 text-sm sm:text-base font-black text-slate-950 hover:opacity-90"
            >
              تخصيص وألوان
            </button>
          </div>
        </div>
      </header>

      {customizerOpen && (
        <aside
          style={{ backgroundColor: config.panelColor, borderColor: 'rgba(255,255,255,0.35)' }}
          className="fixed left-4 top-20 z-40 max-h-[82vh] w-[min(94vw,430px)] overflow-y-auto rounded-3xl border-2 p-5 text-right shadow-2xl"
        >
          <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
            <h2 className="text-xl font-black text-slate-100">تخصيص النصوص والألوان</h2>
            <button
              type="button"
              onClick={() => setCustomizerOpen(false)}
              className="rounded-xl bg-rose-500/30 px-3 py-1 text-sm font-black text-rose-200"
            >
              إغلاق ✕
            </button>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <label className="mb-1 block font-bold text-slate-200">عنوان الترحيب</label>
              <input
                type="text"
                value={config.welcomeTitle}
                onChange={(e) => setConfig({ ...config, welcomeTitle: e.target.value })}
                className="w-full rounded-xl border border-white/20 bg-black/40 px-3 py-2 text-base text-white"
              />
            </div>

            <div>
              <label className="mb-1 block font-bold text-slate-200">رسالة الترحيب</label>
              <textarea
                rows={3}
                value={config.welcomeBody}
                onChange={(e) => setConfig({ ...config, welcomeBody: e.target.value })}
                className="w-full rounded-xl border border-white/20 bg-black/40 px-3 py-2 text-base text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-bold text-slate-200">نص البلاتين</label>
                <input
                  type="text"
                  value={config.platinumText}
                  onChange={(e) => setConfig({ ...config, platinumText: e.target.value })}
                  className="w-full rounded-xl border border-white/20 bg-black/40 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-200">نص كروم بلاتين</label>
                <input
                  type="text"
                  value={config.chromeText}
                  onChange={(e) => setConfig({ ...config, chromeText: e.target.value })}
                  className="w-full rounded-xl border border-white/20 bg-black/40 px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold text-slate-200">
                حجم الخط ({Math.round(config.fontScale * 100)}%)
              </label>
              <input
                type="range"
                min={1}
                max={1.45}
                step={0.05}
                value={config.fontScale}
                onChange={(e) => setConfig({ ...config, fontScale: parseFloat(e.target.value) })}
                className="w-full accent-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center justify-between rounded-xl border border-white/15 bg-black/30 px-3 py-2 font-bold">
                <span>لون الخلفية</span>
                <input
                  type="color"
                  value={config.bgColor}
                  onChange={(e) => setConfig({ ...config, bgColor: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded bg-transparent"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-white/15 bg-black/30 px-3 py-2 font-bold">
                <span>لون البطاقات</span>
                <input
                  type="color"
                  value={config.panelColor}
                  onChange={(e) => setConfig({ ...config, panelColor: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded bg-transparent"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-white/15 bg-black/30 px-3 py-2 font-bold">
                <span>لون سماوي</span>
                <input
                  type="color"
                  value={config.secondaryColor}
                  onChange={(e) => setConfig({ ...config, secondaryColor: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded bg-transparent"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-white/15 bg-black/30 px-3 py-2 font-bold">
                <span>لون بنفسجي</span>
                <input
                  type="color"
                  value={config.accentColor}
                  onChange={(e) => setConfig({ ...config, accentColor: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded bg-transparent"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => setConfig(DEFAULT_CONFIG)}
              className="w-full rounded-xl border border-white/25 bg-white/10 py-2.5 font-extrabold text-white hover:bg-white/20"
            >
              إعادة الضبط الافتراضية
            </button>
          </div>
        </aside>
      )}

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-8">
        {stage === 'welcome' && (
          <section className="flex w-full flex-col items-center justify-center text-center">
            <div
              style={{
                backgroundColor: `${config.panelColor}f2`,
                borderColor: 'rgba(255,255,255,0.28)',
              }}
              className="az-center-box mx-auto w-full max-w-4xl rounded-[2.25rem] border-2 p-8 sm:p-12"
            >
              <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
                <span className="rounded-2xl border border-white/40 bg-white/10 px-5 py-2 text-lg sm:text-xl font-black">
                  <span className="platinum-chrome-text">{config.platinumText}</span>
                </span>
                <span className="rounded-2xl border border-white/40 bg-white/10 px-5 py-2 text-lg sm:text-xl font-black">
                  <span className="platinum-chrome-text">{config.chromeText}</span>
                </span>
              </div>

              <div className="mx-auto mb-7 flex flex-col items-center justify-center">
                <div
                  style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 45%, #64748b 100%)',
                  }}
                  className="shine-bar relative flex h-32 w-48 sm:h-36 sm:w-60 items-center justify-center overflow-hidden rounded-3xl border-4 border-white text-6xl sm:text-7xl font-black text-slate-950 shadow-2xl"
                >
                  AZ
                </div>
                <div
                  style={{
                    background: 'linear-gradient(90deg, transparent, #ffffff, #cbd5e1, #ffffff, transparent)',
                  }}
                  className="shine-bar relative mt-4 h-3 w-72 sm:w-96 overflow-hidden rounded-full"
                />
              </div>

              <h1 className="mb-4 text-3xl sm:text-5xl font-black leading-tight text-white">
                {config.welcomeTitle}
              </h1>

              <p className="mx-auto mb-8 max-w-3xl text-lg sm:text-2xl font-bold leading-relaxed text-slate-200">
                {config.welcomeBody}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setStage('games')}
                  style={{
                    background: 'linear-gradient(135deg, #ffffff, #cbd5e1)',
                  }}
                  className="shine-bar relative overflow-hidden rounded-2xl border-2 border-white px-10 py-4 text-xl sm:text-2xl font-black text-slate-950 shadow-xl transition hover:scale-[1.02]"
                >
                  {config.welcomeButton}
                </button>

                <button
                  type="button"
                  onClick={() => enterGame(GAMES[1].id)}
                  style={{ borderColor: config.accentColor }}
                  className="rounded-2xl border-2 bg-white/10 px-7 py-4 text-lg sm:text-xl font-black text-white hover:bg-white/20"
                >
                  فتح الصندوق الملعون فوراً
                </button>
              </div>
            </div>
          </section>
        )}

        {stage === 'games' && (
          <section className="w-full space-y-6">
            <div
              style={{ backgroundColor: `${config.panelColor}f5`, borderColor: 'rgba(255,255,255,0.22)' }}
              className="flex w-full flex-wrap items-center justify-between gap-4 rounded-3xl border-2 p-6 text-right"
            >
              <div>
                <h1 className="text-2xl sm:text-4xl font-black text-white">
                  {config.siteTitle} (32 لعبة)
                </h1>
                <p className="mt-1 text-base sm:text-lg font-semibold text-slate-300">
                  {config.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-xl px-4 py-2 text-sm sm:text-base font-black transition ${
                        active
                          ? 'bg-white text-slate-950 shadow-lg'
                          : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleGames.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => enterGame(game.id)}
                  style={{
                    backgroundColor: config.panelColor,
                    borderColor: game.accent,
                    boxShadow: `0 0 22px ${game.glow}`,
                  }}
                  className="group flex flex-col justify-between rounded-3xl border-2 p-5 text-right transition hover:-translate-y-1"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span
                        style={{ backgroundColor: `${game.accent}2b`, color: game.accent }}
                        className="rounded-xl px-3 py-1 text-xs sm:text-sm font-black"
                      >
                        {game.badge}
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-slate-200">
                        {game.code}
                      </span>
                    </div>

                    <h2 className="mb-2 text-2xl font-black text-white group-hover:text-slate-200">
                      {game.title}
                    </h2>

                    <div className="mb-3 text-sm font-extrabold text-emerald-300">
                      {game.reward}
                    </div>

                    <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-300">
                      {game.description}
                    </p>
                  </div>

                  <div
                    style={{ color: game.accent }}
                    className="mt-5 flex items-center justify-between border-t border-white/15 pt-3 text-base font-black"
                  >
                    <span>دخول اللعبة والأسئلة</span>
                    <span>←</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {stage === 'play' && (
          <section className="mx-auto w-full max-w-5xl space-y-6 text-right">
            <div
              style={{
                backgroundColor: `${config.panelColor}f5`,
                borderColor: activeGame.accent,
                boxShadow: `0 0 32px ${activeGame.glow}`,
              }}
              className="flex w-full flex-wrap items-center justify-between gap-4 rounded-3xl border-2 p-5 sm:p-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    style={{ backgroundColor: `${activeGame.accent}33`, color: activeGame.accent }}
                    className="rounded-xl px-3 py-1 text-sm font-black"
                  >
                    {activeGame.badge} • {activeGame.code}
                  </span>
                  <span className="rounded-xl bg-white/10 px-3 py-1 text-sm font-black text-slate-100">
                    {activeGame.reward}
                  </span>
                  <span className="rounded-xl bg-white/10 px-3 py-1 text-sm font-bold text-slate-200">
                    سؤال {(qIndex % questionsList.length) + 1} من {questionsList.length}
                  </span>
                </div>
                <h1 className="mt-2 text-3xl sm:text-5xl font-black text-white">
                  {activeGame.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setStage('games')}
                className="rounded-2xl border-2 border-rose-300 bg-rose-600 px-6 py-3.5 text-lg font-black text-white shadow-lg transition hover:bg-rose-500"
              >
                ✕ خروج من اللعبة
              </button>
            </div>

            <div
              style={{ backgroundColor: config.panelColor, borderColor: 'rgba(255,255,255,0.18)' }}
              className="w-full rounded-3xl border-2 p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-black text-white">الفرق واللعب:</span>
                  <button
                    type="button"
                    onClick={() => setTeamMode('solo')}
                    className={`rounded-xl px-4 py-2 text-sm sm:text-base font-black ${
                      teamMode === 'solo'
                        ? 'bg-white text-slate-950'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    فردي
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamMode('two')}
                    className={`rounded-xl px-4 py-2 text-sm sm:text-base font-black ${
                      teamMode === 'two'
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    فريقان
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamMode('four')}
                    className={`rounded-xl px-4 py-2 text-sm sm:text-base font-black ${
                      teamMode === 'four'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    4 فرق
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetAllScores}
                  className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-slate-200 hover:bg-white/20"
                >
                  تصفير النقاط
                </button>
              </div>

              {teamMode === 'solo' ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/25 bg-black/35 p-4">
                  <div>
                    <div className="text-sm font-bold text-slate-300">نقاط اللاعب الفردي</div>
                    <div className="text-3xl font-black text-white">{soloScore} نقطة</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addScore(0, 100)}
                      className="rounded-xl bg-emerald-400 px-5 py-2.5 text-base font-black text-slate-950 hover:bg-emerald-300"
                    >
                      +100 نقطة
                    </button>
                    <button
                      type="button"
                      onClick={() => addScore(0, -50)}
                      className="rounded-xl bg-rose-500/30 px-4 py-2.5 text-base font-bold text-rose-200"
                    >
                      -50
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: teamCount }).map((_, idx) => (
                    <div
                      key={idx}
                      style={{ borderColor: TEAM_COLORS[idx] }}
                      className="rounded-2xl border-2 bg-black/35 p-4"
                    >
                      <input
                        type="text"
                        value={teamNames[idx]}
                        onChange={(e) => {
                          const copy = [...teamNames];
                          copy[idx] = e.target.value;
                          setTeamNames(copy);
                        }}
                        className="mb-2 w-full rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-base font-black text-white"
                      />
                      <div className="mb-3 text-2xl font-black" style={{ color: TEAM_COLORS[idx] }}>
                        {scores[idx] || 0} نقطة
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => addScore(idx, 100)}
                          className="flex-1 rounded-xl bg-emerald-400 py-2 text-sm font-black text-slate-950 hover:bg-emerald-300"
                        >
                          +100
                        </button>
                        <button
                          type="button"
                          onClick={() => addScore(idx, -50)}
                          className="rounded-xl bg-rose-500/30 px-3 py-2 text-sm font-bold text-rose-200"
                        >
                          -50
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{ backgroundColor: config.panelColor, borderColor: activeGame.accent }}
              className="w-full rounded-3xl border-2 p-6 sm:p-8"
            >
              <div className="mb-2 text-sm font-black text-slate-300">السؤال داخل اللعبة</div>
              <h2 className="mb-6 text-2xl sm:text-4xl font-black leading-snug text-white">
                {currentQ.question}
              </h2>

              {showHint && currentQ.hint && (
                <div className="mb-6 rounded-2xl border border-sky-400/50 bg-sky-500/15 px-4 py-3 text-lg font-bold text-sky-200">
                  تلميح: {currentQ.hint}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {currentQ.options.map((opt, idx) => {
                  const chosen = pickedOption === opt;
                  const right = opt === currentQ.answer;
                  let styleClass = 'border-white/20 bg-white/5 text-white hover:bg-white/15';
                  let badgeText = '';

                  if (chosen && right) {
                    styleClass = 'border-emerald-400 bg-emerald-500/25 text-emerald-100';
                    badgeText = 'صح ✓';
                  } else if (chosen && !right) {
                    styleClass = 'border-rose-400 bg-rose-500/25 text-rose-100';
                    badgeText = 'خطأ ✕';
                  } else if (showAnswer && right) {
                    styleClass = 'border-emerald-400 bg-emerald-500/25 text-emerald-100';
                    badgeText = 'الإجابة ✓';
                  }

                  return (
                    <button
                      key={`${opt}-${idx}`}
                      type="button"
                      onClick={() => setPickedOption(opt)}
                      className={`flex items-center justify-between rounded-2xl border-2 px-5 py-4 text-right text-lg sm:text-2xl font-black transition ${styleClass}`}
                    >
                      <span>
                        <span className="ml-2 text-slate-300">{idx + 1}.</span>
                        {opt}
                      </span>
                      {badgeText && <span className="text-base sm:text-lg font-black">{badgeText}</span>}
                    </button>
                  );
                })}
              </div>

              {pickedOption !== null && (
                <div
                  className={`mt-6 rounded-2xl border-2 p-4 text-xl sm:text-2xl font-black ${
                    isPickedCorrect
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-rose-400 bg-rose-500/20 text-rose-200'
                  }`}
                >
                  {isPickedCorrect
                    ? `إجابة صحيحة ✓ (${pickedOption})`
                    : `إجابة خاطئة ✕ — اخترت: (${pickedOption})`}
                </div>
              )}

              {showAnswer && (
                <div className="mt-4 rounded-2xl border-2 border-emerald-400 bg-emerald-500/20 p-4 text-xl sm:text-2xl font-black text-emerald-200">
                  الإجابة الصحيحة: {currentQ.answer}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAnswer((v) => !v)}
                    className="rounded-2xl bg-emerald-400 px-6 py-3 text-base sm:text-lg font-black text-slate-950 hover:bg-emerald-300"
                  >
                    {showAnswer ? 'إخفاء الإجابة' : 'كشف الإجابة'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="rounded-2xl border border-sky-300/60 bg-sky-400/15 px-5 py-3 text-base sm:text-lg font-bold text-sky-200 hover:bg-sky-400/25"
                  >
                    تلميح
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setQIndex((p) => (p - 1 + questionsList.length) % questionsList.length);
                      setPickedOption(null);
                      setShowAnswer(false);
                      setShowHint(false);
                    }}
                    className="rounded-2xl border border-white/25 bg-white/10 px-5 py-3 text-base sm:text-lg font-black text-white hover:bg-white/20"
                  >
                    السابق
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQIndex((p) => (p + 1) % questionsList.length);
                      setPickedOption(null);
                      setShowAnswer(false);
                      setShowHint(false);
                    }}
                    className="rounded-2xl bg-white px-6 py-3 text-base sm:text-lg font-black text-slate-950 hover:bg-slate-200"
                  >
                    السؤال التالي ←
                  </button>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAddQuestion}
              style={{ backgroundColor: config.panelColor, borderColor: 'rgba(255,255,255,0.2)' }}
              className="w-full rounded-3xl border-2 p-6"
            >
              <h3 className="mb-3 text-xl font-black text-slate-100">
                إضافة سؤال جديد داخل «{activeGame.title}»
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <input
                  type="text"
                  placeholder="اكتب السؤال هنا..."
                  value={customQ}
                  onChange={(e) => setCustomQ(e.target.value)}
                  className="rounded-xl border border-white/20 bg-black/35 px-4 py-2.5 text-base text-white"
                />
                <input
                  type="text"
                  placeholder="الخيارات مفصولة بفاصلة"
                  value={customOpts}
                  onChange={(e) => setCustomOpts(e.target.value)}
                  className="rounded-xl border border-white/20 bg-black/35 px-4 py-2.5 text-base text-white"
                />
                <input
                  type="text"
                  placeholder="الإجابة الصحيحة"
                  value={customAns}
                  onChange={(e) => setCustomAns(e.target.value)}
                  className="rounded-xl border border-white/20 bg-black/35 px-4 py-2.5 text-base text-white"
                />
              </div>
              <button
                type="submit"
                className="mt-4 rounded-xl bg-white px-6 py-2.5 text-base font-black text-slate-950 hover:bg-slate-200"
              >
                + إضافة السؤال وعرضه الآن
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}