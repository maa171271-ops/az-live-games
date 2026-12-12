'use client';

import React, { useEffect, useMemo, useState } from 'react';

type WelcomeStep = 'intro' | 'welcome';
type Stage = 'welcome' | 'games' | 'play';
type TeamMode = 'solo' | 'two' | 'four';
type TopicKey = 'cursed' | 'islamic' | 'celebs' | 'riddles' | 'numbers' | 'general' | 'comedy';

interface QuestionItem {
  question: string;
  options: string[];
  answer: string;
  hint?: string;
}

interface GameItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  topic: TopicKey;
  badge: string;
  reward: string;
  description: string;
  featured: boolean;
  icon: string;
}

interface ColorTheme {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  highlight: string;
  surface: string;
  canvas: string;
}

interface BrandConfig {
  brandName: string;
  welcomeTitle: string;
  startGamesLabel: string;
  roomCode: string;
  themeId: string;
  primaryColor: string;
  secondaryColor: string;
  highlightColor: string;
  surfaceColor: string;
  canvasColor: string;
}

const STORAGE_KEY = 'az_live_games_v12_stage_layout';

const COLOR_THEMES: ColorTheme[] = [
  {
    id: 'royal-gold',
    name: 'ذهبي وياقوتي',
    primary: '#eab308',
    secondary: '#8b5cf6',
    highlight: '#38bdf8',
    surface: '#121029',
    canvas: '#070614',
  },
  {
    id: 'aurora-blue',
    name: 'أزرق سماوي وبنفسجي',
    primary: '#38bdf8',
    secondary: '#a855f7',
    highlight: '#facc15',
    surface: '#0e172c',
    canvas: '#050914',
  },
  {
    id: 'crimson-amber',
    name: 'عنابي وكهرماني',
    primary: '#fb7185',
    secondary: '#f59e0b',
    highlight: '#c084fc',
    surface: '#1b1018',
    canvas: '#0c060b',
  },
  {
    id: 'emerald-platinum',
    name: 'زمردي وبلاتيني',
    primary: '#34d399',
    secondary: '#22d3ee',
    highlight: '#f8fafc',
    surface: '#0c1c20',
    canvas: '#050c0e',
  },
];

const DEFAULT_CONFIG: BrandConfig = {
  brandName: 'AZ Gamingz',
  welcomeTitle: 'مرحباً بكم',
  startGamesLabel: 'ابدأ الألعاب ←',
  roomCode: '5511',
  themeId: COLOR_THEMES[0].id,
  primaryColor: COLOR_THEMES[0].primary,
  secondaryColor: COLOR_THEMES[0].secondary,
  highlightColor: COLOR_THEMES[0].highlight,
  surfaceColor: COLOR_THEMES[0].surface,
  canvasColor: COLOR_THEMES[0].canvas,
};

const INITIAL_TEAMS = ['Queen', 'AZ_Star', 'LALA MOO', 'ملك الورد'];
const TEAM_PALETTE = ['#eab308', '#38bdf8', '#c084fc', '#34d399'];

const COMEDY_BANK: QuestionItem[] = [
  {
    question: 'إذا قلت لصديقك «أنا ما آكل كثير» وبعد دقيقتين طلبت صحن ثاني، وش تبريرك الكوميدي؟',
    options: ['هذا الصحن الأول بس مقسوم نصين', 'كنت أجرب جودة الملعقة', 'الصحن الأول كان للتسخين', 'الجاذبية سحبت الأكل'],
    answer: 'هذا الصحن الأول بس مقسوم نصين',
    hint: 'أقوى تصريف في تاريخ الموائد',
  },
  {
    question: 'جاوبت غلط على سؤال سهل قدام الجمهور، وش أسرع حركة إنقاذ؟',
    options: ['أقول كنت أختبر تركيزكم', 'ألوم الكيبورد والماوس', 'أغير الموضوع وأسأل عن الطقس', 'أبتسم بثقة كأني قاصدها'],
    answer: 'أقول كنت أختبر تركيزكم',
    hint: 'الثقة بالنفس تغطي أي زلة',
  },
  {
    question: 'ليش المنبه يرن الساعة 7 الصبح وإنت تحس إنك نمت دقيقتين بس؟',
    options: ['الوقت يسرّع وقت النوم', 'المنبه عنده حس فكاهي', 'الوسادة فيها مغناطيس', 'الساعة ترجع للخلف سراً'],
    answer: 'الوقت يسرّع وقت النوم',
    hint: 'أقصر خمس دقائق في حياة الإنسان',
  },
  {
    question: 'إذا دخلت غرفة ونسيت وش كنت تبي منها، وش صار فعلياً؟',
    options: ['الغرفة سوت لي إعادة ضبط', 'الذاكرة أخذت استراحة قصيرة', 'جيت أسلم على الجدار', 'أختبر سرعة خطواتي'],
    answer: 'الغرفة سوت لي إعادة ضبط',
    hint: 'موقف يتكرر يومياً بدون إنذار',
  },
  {
    question: 'وش تسوي لو شحنت جوالك 100% وفصلته ولقيته 99% بنفس الثانية؟',
    options: ['أعتبر الـ 1% ضريبة خدمة', 'أشكره على الصدق', 'أرجعه للشاحن وأعاقبه', 'أقول له شد حيلك'],
    answer: 'أعتبر الـ 1% ضريبة خدمة',
    hint: 'دايم الـ 1% يطير بسرعة',
  },
  {
    question: 'لو قطّتك طالعت فيك بنظرة جدية جداً، وش تتوقع تفكر فيه؟',
    options: ['متى يجي موعد الأكل الجاي؟', 'هذا ليش قاعد في بيتي؟', 'خلني أتجاهله شوي', 'الوضع تحت السيطرة'],
    answer: 'متى يجي موعد الأكل الجاي؟',
    hint: 'البطن أولاً عند كل الكائنات',
  },
  {
    question: 'وش أسرع شيء يختفي أول ما تقول «ببدأ دايت من بكرة»؟',
    options: ['الحلويات والقهوة المحلاة', 'الشهية المفتوحة', 'الخطط الطموحة', 'كل ما سبق معاً'],
    answer: 'كل ما سبق معاً',
    hint: 'دايت بكرة دايم يبدأ بعد بكرة',
  },
  {
    question: 'لو جاك سؤال صعب في البث وما عرفت جوابه، وش تقول؟',
    options: ['هذا السؤال يحتاج لجنة تحكيم', 'نترك الإجابة للجمهور الأسطوري', 'الجواب واضح بس ما أبي أحرقه', 'ننتقل للي بعده بحماس'],
    answer: 'نترك الإجابة للجمهور الأسطوري',
    hint: 'الجمهور دايم جاهز للفزعة',
  },
];

const CURSED_BOX_QS: QuestionItem[] = [
  {
    question: 'أمامك 3 صناديق: صندوق ذهبي (+150)، صندوق فضي (+100)، وصندوق غامض (خصم -50). أي صندوق تختار في الجولة الأولى؟',
    options: ['الصندوق الذهبي الملكي', 'الصندوق الفضي اللامع', 'الصندوق الغامض', 'أفتح الصندوقين معاً'],
    answer: 'الصندوق الذهبي الملكي',
    hint: 'الذهب الملكي يمنح أعلى نقاط آمنة',
  },
  {
    question: 'في لغز الصندوق الغامض: صندوق كُتب عليه «الكنز هنا» وصندوق كُتب عليه «الصندوق الآخر غامض». أيهما يحمل المكافأة الآمنة؟',
    options: ['الصندوق الذي يحمل عبارة الكنز هنا', 'الصندوق الذي يحمل عبارة الآخر غامض', 'كلاهما غامض بالكامل', 'لا يوجد كنز في أي منهما'],
    answer: 'الصندوق الذي يحمل عبارة الكنز هنا',
    hint: 'اقرأ العبارة المباشرة بوضوح',
  },
  {
    question: 'إذا ظهر لك «ختم المفاجأة» في الصندوق الثالث، ما أفضل خطوة تكتيكية لفريقك؟',
    options: ['نقل النقاط للفريق الآمن ثم كسر الختم', 'فتح أربعة صناديق دفعة واحدة', 'تصفير النقاط عمداً', 'تجاهل الخيارات نهائياً'],
    answer: 'نقل النقاط للفريق الآمن ثم كسر الختم',
    hint: 'حافظ على رصيدك قبل المجازفة',
  },
  {
    question: 'صندوق مغلق يصدر صوت رنين فضي خفيف، بينما صندوق آخر يخرج منه دخان بنفسجي. أيهما يرمز للمفاجأة؟',
    options: ['الصندوق ذو الرنين الفضي', 'الصندوق ذو الدخان البنفسجي', 'كلاهما فارغ', 'الصندوق الخشبي القديم'],
    answer: 'الصندوق ذو الرنين الفضي',
    hint: 'الرنين الفضي علامة على المفاجأة اللامعة',
  },
];

const ISLAMIC_BANK: QuestionItem[] = [
  {
    question: 'ما هي أطول سورة في القرآن الكريم؟',
    options: ['سورة البقرة', 'سورة آل عمران', 'سورة النساء', 'سورة المائدة'],
    answer: 'سورة البقرة',
    hint: 'تقع في بداية المصحف الشريف',
  },
  {
    question: 'ما هي أقصر سورة في القرآن الكريم؟',
    options: ['سورة الكوثر', 'سورة الإخلاص', 'سورة الفلق', 'سورة الناس'],
    answer: 'سورة الكوثر',
    hint: 'تتكون من ثلاث آيات فقط',
  },
  {
    question: 'من هو الصحابي الذي لُقّب بـ «سيف الله المسلول»؟',
    options: ['خالد بن الوليد', 'عمر بن الخطاب', 'علي بن أبي طالب', 'سعد بن أبي وقاص'],
    answer: 'خالد بن الوليد',
    hint: 'قائد عسكري بارز في عهد النبوة والخلافة',
  },
  {
    question: 'في أي شهر هجري أُنزل القرآن الكريم؟',
    options: ['شهر رمضان', 'شهر شوال', 'شهر رجب', 'شهر محرم'],
    answer: 'شهر رمضان',
    hint: 'شهر الصيام والقيام',
  },
];

const CELEBS_BANK: QuestionItem[] = [
  {
    question: 'ما هو اللقب الفني الشهير للفنان عادل إمام؟',
    options: ['الزعيم', 'الإمبراطور', 'الفتى الأسمر', 'الأستاذ'],
    answer: 'الزعيم',
    hint: 'ارتبط بالعديد من المسرحيات والأفلام الكوميدية الشهيرة',
  },
  {
    question: 'من هي المطربة التي عُرفت بلقب «كوكب الشرق»؟',
    options: ['أم كلثوم', 'فيروز', 'صباح', 'وردة الجزائرية'],
    answer: 'أم كلثوم',
    hint: 'من أبرز رموز الغناء العربي الكلاسيكي',
  },
  {
    question: 'من هو اللاعب العربي الملقب بـ «الفخر العربي» في الدوري الإنجليزي؟',
    options: ['محمد صلاح', 'رياض محرز', 'أشرف حكيمي', 'سالم الدوسري'],
    answer: 'محمد صلاح',
    hint: 'تألق بقميص ليفربول وحقق بطولات كبرى',
  },
  {
    question: 'من هي المطربة اللبنانية الملقبة بـ «جارة القمر»؟',
    options: ['فيروز', 'نانسي عجرم', 'إليسا', 'كارول سماحة'],
    answer: 'فيروز',
    hint: 'لها أغانٍ صباحية خالدة في المكتبة العربية',
  },
];

const RIDDLES_BANK: QuestionItem[] = [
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
    options: ['بيت الشعر', 'بيت النمل', 'بيت العنكبوت', 'بيت الطير'],
    answer: 'بيت الشعر',
    hint: 'يُقال في الأدب والبلاغة',
  },
];

const NUMBERS_BANK: QuestionItem[] = [
  {
    question: 'ما هو ناتج (15 × 4) + 10؟',
    options: ['70', '60', '75', '80'],
    answer: '70',
    hint: '15 × 4 يساوي 60 ثم أضف 10',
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
    hint: 'الساعة الواحدة تساوي 60 دقيقة',
  },
  {
    question: 'ما هو ناتج 12 × 12؟',
    options: ['144', '124', '132', '156'],
    answer: '144',
    hint: '12 ضرب 10 يساوي 120 ثم أضف 24',
  },
];

const GENERAL_BANK: QuestionItem[] = [
  {
    question: 'ما هي أكبر قارة في العالم من حيث المساحة؟',
    options: ['آسيا', 'إفريقيا', 'أوروبا', 'أمريكا الشمالية'],
    answer: 'آسيا',
    hint: 'تضم أكبر دول العالم مساحة وسكاناً',
  },
  {
    question: 'ما هو أسرع حيوان بري؟',
    options: ['الفهد', 'الحصان', 'الغزال', 'الأسد'],
    answer: 'الفهد',
    hint: 'يُعرف بسرعته الخاطفة في الانطلاق',
  },
  {
    question: 'ما هي عاصمة المملكة العربية السعودية؟',
    options: ['الرياض', 'جدة', 'مكة المكرمة', 'الدمام'],
    answer: 'الرياض',
    hint: 'تقع في قلب نجد وسط المملكة',
  },
  {
    question: 'ما هو أطول نهر في العالم؟',
    options: ['نهر النيل', 'نهر الأمازون', 'نهر الفرات', 'نهر الدانوب'],
    answer: 'نهر النيل',
    hint: 'يجري في شمال شرق قارة إفريقيا',
  },
];

const GAMES: GameItem[] = [
  {
    id: 'g-1',
    title: 'ألغاز الذكاء',
    subtitle: 'اختبر ذكاءك',
    category: 'ألغاز',
    topic: 'riddles',
    badge: '1 / 33',
    reward: '+100 نقطة',
    description: 'ألغاز تفكير وذكاء تحرك الحماس في الجولة.',
    featured: true,
    icon: '🧠',
  },
  {
    id: 'g-2',
    title: 'خمن المشهور',
    subtitle: 'اكتشف المشاهير',
    category: 'مشاهير',
    topic: 'celebs',
    badge: '2 / 33',
    reward: '+100 نقطة',
    description: 'ألغاز وألقاب وأعمال أشهر النجوم والشخصيات.',
    featured: true,
    icon: '⭐',
  },
  {
    id: 'g-3',
    title: 'تحدي الاختيارات',
    subtitle: 'أسئلة وثلاثة خيارات',
    category: 'ثقافة',
    topic: 'general',
    badge: '3 / 33',
    reward: '+100 نقطة',
    description: 'خيارات واضحة لاختبار سرعة الحسم.',
    featured: true,
    icon: '📋',
  },
  {
    id: 'g-4',
    title: 'أسرع إجابة',
    subtitle: 'من الأسرع في الشات؟',
    category: 'ثقافة',
    topic: 'general',
    badge: '4 / 33',
    reward: '+100 نقطة',
    description: 'سرعة بديهة وأسئلة ثقافية متنوعة للبث.',
    featured: true,
    icon: '⚡',
  },
  {
    id: 'g-5',
    title: 'اختيار الذاكرة',
    subtitle: 'اختبر قوة ذاكرتك',
    category: 'ألغاز',
    topic: 'riddles',
    badge: '5 / 33',
    reward: '+100 نقطة',
    description: 'تحديات تركيز وذاكرة للجمهور والمشاركين.',
    featured: true,
    icon: '🧩',
  },
  {
    id: 'g-6',
    title: 'عجلة الحظ',
    subtitle: 'جرب حظك',
    category: 'حظ وملكية',
    topic: 'cursed',
    badge: '6 / 33',
    reward: '+100 نقطة',
    description: 'اختيارات حظ ومفاجآت سريعة لجمهور البث.',
    featured: true,
    icon: '🎡',
  },
  {
    id: 'g-7',
    title: 'الصندوق الغامض',
    subtitle: 'اكتشف المفاجأة',
    category: 'حظ وملكية',
    topic: 'cursed',
    badge: '7 / 33',
    reward: '+150 نقطة',
    description: 'تحدي الصناديق والمفاجآت والرهانات.',
    featured: true,
    icon: '🎁',
  },
  {
    id: 'g-8',
    title: 'خمن الرقم',
    subtitle: 'ما هو الرقم؟',
    category: 'أرقام',
    topic: 'numbers',
    badge: '8 / 33',
    reward: '+100 نقطة',
    description: 'تحديات أرقام وتقديرات ذهنية سريعة.',
    featured: true,
    icon: '🔢',
  },
  {
    id: 'g-9',
    title: 'اكتشف الاختلاف',
    subtitle: 'جد الاختلافات',
    category: 'ألغاز',
    topic: 'riddles',
    badge: '9 / 33',
    reward: '+100 نقطة',
    description: 'ملاحظة دقيقة وذكاء سريع في جولات البث.',
    featured: true,
    icon: '🔍',
  },
  { id: 'g-10', title: '4 فرق', subtitle: 'منافسة 4 فرق', category: 'حظ وملكية', topic: 'cursed', badge: '10 / 33', reward: '+100 نقطة', description: 'منافسة مفتوحة بين 4 فرق ببطاقات وحظ.', featured: false, icon: '👑' },
  { id: 'g-11', title: 'فريقين', subtitle: 'مواجهة فريقين', category: 'ثقافة', topic: 'general', badge: '11 / 33', reward: '+100 نقطة', description: 'مواجهة مباشرة بين فريقين في جولات متتالية.', featured: false, icon: '⚔️' },
  { id: 'g-12', title: 'معلومات عامة', subtitle: 'ثقافة ومنوعات', category: 'ثقافة', topic: 'general', badge: '12 / 33', reward: '+100 نقطة', description: 'جغرافيا وعلوم وطبيعة وعواصم العالم.', featured: false, icon: '🌍' },
  { id: 'g-13', title: 'صح أو خطأ', subtitle: 'حسم سريع', category: 'ثقافة', topic: 'general', badge: '13 / 33', reward: '+100 نقطة', description: 'حسم سريع بين الخيارات بدقة وتركيز.', featured: false, icon: '✅' },
  { id: 'g-14', title: 'من هو؟', subtitle: 'تعرّف على الشخصية', category: 'مشاهير', topic: 'celebs', badge: '14 / 33', reward: '+100 نقطة', description: 'تعرّف على الشخصية من خلال اللقب أو الإنجاز.', featured: false, icon: '🎭' },
  { id: 'g-15', title: 'فوازير سريعة', subtitle: 'فوازير خفيفة', category: 'ألغاز', topic: 'riddles', badge: '15 / 33', reward: '+100 نقطة', description: 'فوازير خفيفة وسريعة لا تحتاج وقتاً طويلاً.', featured: false, icon: '💡' },
  { id: 'g-16', title: 'سؤال وجواب', subtitle: 'تفاعل مباشر', category: 'ثقافة', topic: 'general', badge: '16 / 33', reward: '+100 نقطة', description: 'أسئلة تفاعلية مباشرة للجمهور والمشاركين.', featured: false, icon: '💬' },
  { id: 'g-17', title: 'تحدي الكلمات', subtitle: 'ألغاز لغوية', category: 'ألغاز', topic: 'riddles', badge: '17 / 33', reward: '+100 نقطة', description: 'ألغاز لغوية وحروف وملاحظة دقيقة.', featured: false, icon: '🔤' },
  { id: 'g-18', title: 'المليون نقطة', subtitle: 'نقاط كبرى', category: 'حظ وملكية', topic: 'cursed', badge: '18 / 33', reward: '+200 نقطة', description: 'صناديق ومضاعفات ونقاط كبرى للمتصدرين.', featured: false, icon: '💎' },
  { id: 'g-19', title: 'جولة الأبطال', subtitle: 'أرقام وسرعة', category: 'أرقام', topic: 'numbers', badge: '19 / 33', reward: '+100 نقطة', description: 'تحديات أرقام وسرعة حساب للأبطال.', featured: false, icon: '🏆' },
  { id: 'g-20', title: 'تحدي العباقرة', subtitle: 'ذكاء عميق', category: 'ألغاز', topic: 'riddles', badge: '20 / 33', reward: '+100 نقطة', description: 'ألغاز أعمق لمحبي التحدي الذهني.', featured: false, icon: '🎓' },
  { id: 'g-21', title: 'أسرع تعليق', subtitle: 'سرعة الشات', category: 'مشاهير', topic: 'celebs', badge: '21 / 33', reward: '+100 نقطة', description: 'أسئلة سريعة عن النجوم والرياضة والفن.', featured: false, icon: '🔥' },
  { id: 'g-22', title: 'أسئلة السيرة', subtitle: 'محطات السيرة', category: 'إسلاميات', topic: 'islamic', badge: '22 / 33', reward: '+100 نقطة', description: 'محطات ومواقف من السيرة النبوية الشريفة.', featured: false, icon: '📖' },
  { id: 'g-23', title: 'نجوم الشاشة', subtitle: 'ألقاب وبصمات', category: 'مشاهير', topic: 'celebs', badge: '23 / 33', reward: '+100 نقطة', description: 'ألقاب وبصمات أشهر نجوم الشاشة.', featured: false, icon: '🎬' },
  { id: 'g-24', title: 'شفرة الغموض', subtitle: 'فك الرموز', category: 'ألغاز', topic: 'riddles', badge: '24 / 33', reward: '+100 نقطة', description: 'فك الألغاز والرموز الذكية خطوة بخطوة.', featured: false, icon: '🔐' },
  { id: 'g-25', title: 'سباق الحساب', subtitle: 'سرعة الحساب', category: 'أرقام', topic: 'numbers', badge: '25 / 33', reward: '+100 نقطة', description: 'سرعة ضرب وقسمة وجمع وطرح أمام الجمهور.', featured: false, icon: '🧮' },
  { id: 'g-26', title: 'الاختيار الذكي', subtitle: 'تركيز ودقة', category: 'ثقافة', topic: 'general', badge: '26 / 33', reward: '+100 نقطة', description: 'أسئلة متنوعة تحتاج تركيزاً قبل الاختيار.', featured: false, icon: '🎯' },
  { id: 'g-27', title: 'صندوق المفاجآت', subtitle: 'مفاجآت البث', category: 'حظ وملكية', topic: 'cursed', badge: '27 / 33', reward: '+100 نقطة', description: 'مفاجآت الصناديق وتبديل الحظ في البث.', featured: false, icon: '📦' },
  { id: 'g-28', title: 'ديربي الفرق', subtitle: 'حماس الفرق', category: 'أرقام', topic: 'numbers', badge: '28 / 33', reward: '+100 نقطة', description: 'تحديات أرقام حماسية بين الفرق.', featured: false, icon: '🏟️' },
  { id: 'g-29', title: 'عواصم وبلدان', subtitle: 'جغرافيا العالم', category: 'ثقافة', topic: 'general', badge: '29 / 33', reward: '+100 نقطة', description: 'اختبر معلوماتك في العواصم والمعالم العالمية.', featured: false, icon: '🗺️' },
  { id: 'g-30', title: 'نبض التفاعل', subtitle: 'أسئلة سريعة', category: 'مشاهير', topic: 'celebs', badge: '30 / 33', reward: '+100 نقطة', description: 'أسئلة سريعة وممتعة عن أبرز الشخصيات.', featured: false, icon: '✨' },
  { id: 'g-31', title: 'معلومات دينية', subtitle: 'فوائد دينية', category: 'إسلاميات', topic: 'islamic', badge: '31 / 33', reward: '+100 نقطة', description: 'أسئلة دينية مفيدة في أجواء هادئة ومرتبة.', featured: false, icon: '🌙' },
  { id: 'g-32', title: 'ختام التحدي', subtitle: 'جولة الختام', category: 'حظ وملكية', topic: 'cursed', badge: '32 / 33', reward: '+200 نقطة', description: 'جولة الختام وصناديق الحسم الكبرى.', featured: false, icon: '🏅' },
  {
    id: 'g-33',
    title: 'مقلب الكوميديا',
    subtitle: 'مواقف مضحكة',
    category: 'كوميديا',
    topic: 'comedy',
    badge: '33 / 33',
    reward: '+150 نقطة',
    description: 'أسئلة كوميدية ومواقف مضحكة إذا جاوب الواحد غلط أو استعجل.',
    featured: false,
    icon: '😂',
  },
];

function getBankForTopic(topic: TopicKey): QuestionItem[] {
  switch (topic) {
    case 'comedy':
      return COMEDY_BANK;
    case 'cursed':
      return CURSED_BOX_QS;
    case 'islamic':
      return ISLAMIC_BANK;
    case 'celebs':
      return CELEBS_BANK;
    case 'riddles':
      return RIDDLES_BANK;
    case 'numbers':
      return NUMBERS_BANK;
    case 'general':
    default:
      return GENERAL_BANK;
  }
}

export default function HomePage() {
  const [config, setConfig] = useState<BrandConfig>(DEFAULT_CONFIG);
  const [welcomeStep, setWelcomeStep] = useState<WelcomeStep>('intro');
  const [stage, setStage] = useState<Stage>('welcome');
  const [selectedGameId, setSelectedGameId] = useState<string>('g-1');
  const [showAllGames, setShowAllGames] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const [teamMode, setTeamMode] = useState<TeamMode>('four');
  const [activeTeamIdx, setActiveTeamIdx] = useState<number>(0);
  const [autoScoreOnPick, setAutoScoreOnPick] = useState<boolean>(true);
  const [teamNames, setTeamNames] = useState<string[]>(INITIAL_TEAMS);
  const [teamColors, setTeamColors] = useState<string[]>(TEAM_PALETTE);
  const [optionTeamMap, setOptionTeamMap] = useState<Record<number, number>>({
    0: 0,
    1: 1,
    2: 2,
    3: 3,
  });
  const [scores, setScores] = useState<number[]>([25450, 22870, 20320, 18750]);
  const [soloScore, setSoloScore] = useState<number>(0);

  const [qIndex, setQIndex] = useState<number>(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [statusNote, setStatusNote] = useState<string>('جاهز للجولة');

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
        if (Array.isArray(parsed.teamNames) && parsed.teamNames.length === 4) {
          setTeamNames(parsed.teamNames);
        }
        if (Array.isArray(parsed.teamColors) && parsed.teamColors.length === 4) {
          setTeamColors(parsed.teamColors);
        }
        if (Array.isArray(parsed.scores) && parsed.scores.length === 4) {
          setScores(parsed.scores);
        }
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
        JSON.stringify({ config, teamNames, teamColors, scores, soloScore })
      );
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, [config, teamNames, teamColors, scores, soloScore]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setStatusNote('انتهى الوقت');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const applyColorTheme = (theme: ColorTheme) => {
    setConfig((prev) => ({
      ...prev,
      themeId: theme.id,
      primaryColor: theme.primary,
      secondaryColor: theme.secondary,
      highlightColor: theme.highlight,
      surfaceColor: theme.surface,
      canvasColor: theme.canvas,
    }));
  };

  const activeGame = useMemo(
    () => GAMES.find((g) => g.id === selectedGameId) || GAMES[0],
    [selectedGameId]
  );

  const questionsList = useMemo(() => {
    const base = getBankForTopic(activeGame.topic);
    return [...base, ...(addedQs[activeGame.id] || [])];
  }, [activeGame, addedQs]);

  const currentQ = questionsList[qIndex % questionsList.length] || questionsList[0];
  const isPickedCorrect = pickedOption !== null && pickedOption === currentQ.answer;

  const displayedGames = useMemo(() => {
    if (showAllGames) return GAMES;
    return GAMES.filter((g) => g.featured);
  }, [showAllGames]);

  const leaderboardList = useMemo(() => {
    const rows = [0, 1, 2, 3].map((idx) => ({
      idx,
      name: teamNames[idx] || `فريق ${idx + 1}`,
      points: scores[idx] || 0,
      color: teamColors[idx] || TEAM_PALETTE[idx],
    }));
    rows.push({
      idx: 4,
      name: 'بحر العطاء',
      points: 16980,
      color: '#a855f7',
    });
    return rows.sort((a, b) => b.points - a.points).slice(0, 5);
  }, [teamNames, scores, teamColors]);

  const teamCount = teamMode === 'solo' ? 0 : teamMode === 'two' ? 2 : 4;

  useEffect(() => {
    if (teamCount > 0 && activeTeamIdx >= teamCount) {
      setActiveTeamIdx(0);
    }
  }, [teamCount, activeTeamIdx]);

  const openWelcomeScreen = () => {
    setStage('welcome');
    setWelcomeStep('intro');
  };

  const enterGame = (id: string) => {
    setSelectedGameId(id);
    setQIndex(0);
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    setSecondsLeft(30);
    setTimerRunning(false);
    setStatusNote('جاهز للبث');
    setStage('play');
  };

  const addScore = (index: number, delta: number) => {
    if (teamMode === 'solo') {
      setSoloScore((s) => s + delta);
      return;
    }
    setScores((prev) => prev.map((v, i) => (i === index ? v + delta : v)));
  };

  const handleSelectOption = (opt: string, optIdx: number) => {
    const assignedTeamIdx =
      teamMode === 'solo'
        ? 0
        : (optionTeamMap[optIdx] ?? activeTeamIdx) % Math.max(1, teamCount);

    if (teamMode !== 'solo') {
      setActiveTeamIdx(assignedTeamIdx);
    }

    if (pickedOption === opt) return;
    setPickedOption(opt);
    const correct = opt === currentQ.answer;

    if (autoScoreOnPick && pickedOption === null) {
      if (correct) {
        addScore(assignedTeamIdx, 100);
        setStatusNote(
          teamMode === 'solo'
            ? '+100 نقطة صحيحة'
            : `+100 لـ ${teamNames[assignedTeamIdx] || `فريق ${assignedTeamIdx + 1}`}`
        );
      } else {
        setStatusNote('إجابة خاطئة');
      }
    }
  };

  const cycleOptionTeam = (optIdx: number) => {
    if (teamMode === 'solo') return;
    const count = Math.max(1, teamCount);
    setOptionTeamMap((prev) => ({
      ...prev,
      [optIdx]: (((prev[optIdx] ?? 0) + 1) % count),
    }));
  };

  const handleCopyCode = () => {
    try {
      navigator.clipboard?.writeText(config.roomCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1600);
    }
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
      hint: 'سؤال إضافي من مقدم البث',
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

  const currentTeamLabel =
    teamMode === 'solo' ? 'فردي' : teamNames[activeTeamIdx] || `فريق ${activeTeamIdx + 1}`;
  const singleGameTone = config.primaryColor;

  return (
    <div
      dir="rtl"
      style={{
        backgroundColor: config.canvasColor,
        color: '#f8fafc',
        minHeight: '100vh',
        width: '100%',
      }}
      className="relative flex flex-col overflow-x-hidden"
    >
      <style>{`
        @keyframes shimmerSweep {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
        @keyframes subtleSheen {
          0% { transform: translateX(140%) skewX(-18deg); opacity: 0; }
          35% { opacity: 0.2; }
          70% { opacity: 0.2; }
          100% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
        }
        @keyframes orbit3DSpin {
          0% { transform: rotateX(58deg) rotateZ(0deg); }
          100% { transform: rotateX(58deg) rotateZ(360deg); }
        }
        @keyframes core3DTilt {
          0%, 100% { transform: perspective(700px) rotateY(-8deg) rotateX(6deg); }
          50% { transform: perspective(700px) rotateY(8deg) rotateX(-6deg); }
        }
        .merged-shimmer-text {
          background: linear-gradient(
            90deg,
            ${config.primaryColor} 0%,
            #ffffff 25%,
            ${config.secondaryColor} 50%,
            ${config.highlightColor} 75%,
            ${config.primaryColor} 100%
          );
          background-size: 220% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: shimmerSweep 5.5s linear infinite;
        }
        .soft-sheen-layer {
          position: relative;
          overflow: hidden;
        }
        .soft-sheen-layer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
          animation: subtleSheen 6s ease-in-out infinite;
          pointer-events: none;
        }
        .orbit-3d-ring {
          animation: orbit3DSpin 6.5s linear infinite;
          transform-style: preserve-3d;
        }
        .az-3d-core {
          animation: core3DTilt 4.2s ease-in-out infinite;
          transform-style: preserve-3d;
        }
      `}</style>

      {/* توهج استوديو بث بنفسجي وذهبي */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            stage === 'play'
              ? `radial-gradient(circle at 50% 22%, ${singleGameTone}20 0%, transparent 56%)`
              : `radial-gradient(circle at 50% 18%, ${config.secondaryColor}35 0%, transparent 52%), radial-gradient(circle at 15% 80%, ${config.primaryColor}24 0%, transparent 48%), radial-gradient(circle at 85% 75%, ${config.highlightColor}1c 0%, transparent 48%)`,
        }}
      />

      {/* شريط علوي مطابق لهيكل البث */}
      <header
        style={{
          backgroundColor: `${config.surfaceColor}e6`,
          borderColor: `${config.primaryColor}45`,
        }}
        className="sticky top-0 z-30 w-full border-b backdrop-blur-md"
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2.5">
          <button
            type="button"
            onClick={openWelcomeScreen}
            className="flex items-center gap-2.5 text-right"
          >
            <span className="text-xl">👑</span>
            <span className="merged-shimmer-text text-lg sm:text-xl font-black tracking-wide">
              AZ LIVE GAMES
            </span>
          </button>

          <nav className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openWelcomeScreen}
              style={{
                background:
                  stage === 'welcome'
                    ? `linear-gradient(135deg, ${config.secondaryColor}, ${config.primaryColor})`
                    : undefined,
                color: stage === 'welcome' ? '#ffffff' : undefined,
              }}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-black transition ${
                stage === 'welcome' ? '' : 'bg-white/[0.06] text-slate-200 hover:bg-white/10'
              }`}
            >
              🏠 الرئيسية
            </button>
            <button
              type="button"
              onClick={() => setStage('games')}
              style={{
                background:
                  stage === 'games'
                    ? `linear-gradient(135deg, ${config.secondaryColor}, ${config.primaryColor})`
                    : undefined,
                color: stage === 'games' ? '#ffffff' : undefined,
              }}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-black transition ${
                stage === 'games' ? '' : 'bg-white/[0.06] text-slate-200 hover:bg-white/10'
              }`}
            >
              🎮 الألعاب
            </button>
            <button
              type="button"
              onClick={() => enterGame(selectedGameId)}
              style={{
                background:
                  stage === 'play'
                    ? `linear-gradient(135deg, ${config.secondaryColor}, ${config.primaryColor})`
                    : undefined,
                color: stage === 'play' ? '#ffffff' : undefined,
              }}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-black transition ${
                stage === 'play' ? '' : 'bg-white/[0.06] text-slate-200 hover:bg-white/10'
              }`}
            >
              ⚙️ لوحة التحكم
            </button>
          </nav>

          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-xs sm:text-sm font-black text-white">متصل</span>
            <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[11px] font-black text-white">
              TikTok LIVE
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex w-full flex-1 flex-col px-3 sm:px-5 py-4">
        {/* شاشة البداية والترحيب */}
        {stage === 'welcome' && (
          <section className="flex w-full flex-1 flex-col items-center justify-center py-6 text-center">
            {welcomeStep === 'intro' ? (
              <div
                style={{
                  background: `linear-gradient(160deg, ${config.surfaceColor}f0, ${config.canvasColor}f8)`,
                  borderColor: `${config.primaryColor}55`,
                }}
                className="flex w-full max-w-3xl flex-col items-center justify-center rounded-[2.2rem] border-2 px-6 py-16 sm:px-12 shadow-2xl"
              >
                <div className="mb-10 text-5xl sm:text-7xl font-black tracking-wider">
                  <span className="merged-shimmer-text">{config.brandName}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setWelcomeStep('welcome')}
                  style={{
                    background: `linear-gradient(135deg, ${config.primaryColor}, ${config.secondaryColor})`,
                  }}
                  className="rounded-2xl px-11 py-4 text-xl sm:text-2xl font-black text-slate-950 shadow-lg transition hover:scale-[1.03]"
                >
                  التالي ←
                </button>
              </div>
            ) : (
              <div
                style={{
                  background: `linear-gradient(160deg, ${config.surfaceColor}f0, ${config.canvasColor}f8)`,
                  borderColor: `${config.primaryColor}55`,
                }}
                className="flex w-full max-w-3xl flex-col items-center justify-center rounded-[2.2rem] border-2 px-6 py-12 sm:px-12 shadow-2xl"
              >
                {/* شعار AZ مع إطار دائري 3D يدور حوله */}
                <div className="relative mx-auto mb-7 flex h-40 w-40 items-center justify-center">
                  <div
                    style={{
                      borderColor: config.primaryColor,
                      boxShadow: `0 0 28px ${config.primaryColor}45`,
                    }}
                    className="orbit-3d-ring pointer-events-none absolute inset-1 rounded-full border-[3px]"
                  />
                  <div
                    style={{ borderColor: config.secondaryColor }}
                    className="orbit-3d-ring pointer-events-none absolute inset-4 rounded-full border-2 border-dashed"
                  />
                  <div
                    style={{
                      background: `linear-gradient(145deg, ${config.surfaceColor}, ${config.primaryColor}30, ${config.secondaryColor}30)`,
                      borderColor: `${config.highlightColor}75`,
                    }}
                    className="az-3d-core relative z-10 flex h-24 w-24 items-center justify-center rounded-3xl border"
                  >
                    <span className="merged-shimmer-text text-4xl font-black tracking-wider">
                      AZ
                    </span>
                  </div>
                </div>

                <h1 className="mb-8 text-4xl sm:text-6xl font-black leading-tight text-white">
                  {config.welcomeTitle}
                </h1>

                {/* أزرار تغيير الألوان بعد مرحباً بكم */}
                <div className="mb-8 flex flex-wrap items-center justify-center gap-2.5">
                  {COLOR_THEMES.map((theme) => {
                    const active = config.themeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => applyColorTheme(theme)}
                        style={{
                          background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                        }}
                        className={`rounded-xl px-4 py-2 text-sm font-black text-slate-950 transition ${
                          active ? 'scale-105 ring-2 ring-white' : 'opacity-85 hover:opacity-100'
                        }`}
                      >
                        {theme.name}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setStage('games')}
                  style={{
                    background: `linear-gradient(135deg, ${config.primaryColor}, ${config.secondaryColor})`,
                  }}
                  className="rounded-2xl px-11 py-4 text-xl sm:text-2xl font-black text-slate-950 shadow-lg transition hover:scale-[1.03]"
                >
                  {config.startGamesLabel}
                </button>
              </div>
            )}
          </section>
        )}

        {/* خانة الألعاب: نفس الهيكل (عمود تحكم يسار + شبكة الألعاب وسط + المتسابقون يمين) */}
        {stage === 'games' && (
          <section className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12">
            {/* العمود الأيسر: لوحة التحكم ورمز الدخول وبدء اللعبة */}
            <aside
              style={{
                background: `linear-gradient(180deg, ${config.surfaceColor}f5, ${config.canvasColor}fa)`,
                borderColor: `${config.primaryColor}70`,
              }}
              className="flex flex-col justify-between gap-4 rounded-3xl border-2 p-4 text-center shadow-xl xl:col-span-3"
            >
              <div>
                <div className="mb-1 text-xl">👑</div>
                <h2 className="text-lg font-black text-white">مرحباً بك في</h2>
                <div className="merged-shimmer-text text-xl font-black">AZ LIVE GAMES</div>
                <p className="mt-1 text-xs font-bold text-pink-300">
                  ♥ ألعاب ترفيهية .. متعة لا تنتهي
                </p>
              </div>

              <div className="rounded-2xl border border-purple-400/35 bg-black/35 p-3">
                <div className="mb-2 text-xs font-black text-slate-200">🔒 رمز دخول الجمهور</div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-purple-400/50 bg-purple-950/50 px-3 py-2">
                  <span className="text-xl font-black tracking-widest text-amber-300">
                    {config.roomCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-black text-white hover:bg-white/20"
                  >
                    {copiedCode ? 'تم النسخ ✓' : 'نسخ'}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => enterGame(selectedGameId)}
                style={{
                  background: `linear-gradient(180deg, #fde047, ${config.primaryColor}, #b45309)`,
                }}
                className="w-full rounded-2xl py-3.5 text-xl font-black text-slate-950 shadow-lg transition hover:brightness-105"
              >
                ▶ بدء اللعبة
              </button>

              <div className="space-y-2 text-right">
                <button
                  type="button"
                  onClick={() => setShowAllGames((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-black text-slate-100 hover:bg-white/[0.08]"
                >
                  <span>⚙️ {showAllGames ? 'عرض الـ 9 الرئيسية' : 'عرض كل الألعاب (33)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => enterGame(selectedGameId)}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-black text-slate-100 hover:bg-white/[0.08]"
                >
                  <span>📊 النتائج والترتيب</span>
                </button>
              </div>
            </aside>

            {/* الوسط: شعار AZ LIVE GAMES وشبكة الألعاب */}
            <div className="flex flex-col items-center justify-between gap-4 xl:col-span-6">
              <div className="flex flex-col items-center text-center">
                <span className="text-3xl">👑</span>
                <div
                  style={{
                    background: `linear-gradient(135deg, ${config.surfaceColor}, #2a1448)`,
                    borderColor: config.primaryColor,
                  }}
                  className="mt-1 rounded-2xl border-2 px-7 py-2 shadow-xl"
                >
                  <div className="merged-shimmer-text text-3xl sm:text-5xl font-black tracking-wide">
                    AZ LIVE GAMES
                  </div>
                </div>
                <div
                  style={{
                    background: `linear-gradient(90deg, ${config.secondaryColor}, #4c1d95, ${config.secondaryColor})`,
                    borderColor: config.primaryColor,
                  }}
                  className="-mt-2 rounded-full border px-5 py-1 text-xs sm:text-sm font-black text-white shadow"
                >
                  الألعاب ممتعة ... تجمعنا على البث
                </div>
              </div>

              <div className="grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {displayedGames.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => enterGame(game.id)}
                    style={{
                      background: `linear-gradient(180deg, ${config.surfaceColor}f0, #090718)`,
                      borderColor: `${config.primaryColor}88`,
                    }}
                    className="group flex flex-col items-center justify-between rounded-2xl border-2 p-3.5 text-center shadow-lg transition hover:-translate-y-0.5 hover:border-amber-300"
                  >
                    <div className="flex h-16 w-full items-center justify-center rounded-xl bg-gradient-to-b from-purple-900/40 to-black/40 text-4xl">
                      <span>{game.icon}</span>
                    </div>

                    <div
                      style={{
                        background: `linear-gradient(90deg, #1e1b4b, #312e81, #1e1b4b)`,
                        borderColor: `${config.primaryColor}99`,
                      }}
                      className="mt-2.5 w-full rounded-xl border px-2 py-1.5"
                    >
                      <div className="text-base sm:text-lg font-black text-amber-200">
                        {game.title}
                      </div>
                      <div className="text-[11px] font-bold text-slate-300">{game.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* العمود الأيمن: المتسابقون الأوائل وبطاقة الترحيب */}
            <aside className="flex flex-col justify-between gap-4 xl:col-span-3">
              <div
                style={{
                  background: `linear-gradient(180deg, ${config.surfaceColor}f5, ${config.canvasColor}fa)`,
                  borderColor: `${config.primaryColor}70`,
                }}
                className="rounded-3xl border-2 p-4 text-center shadow-xl"
              >
                <div className="mb-1 text-2xl">🏆</div>
                <h2 className="mb-3 rounded-xl bg-purple-900/50 py-1.5 text-base font-black text-amber-200">
                  المتسابقون الأوائل
                </h2>

                <div className="space-y-2.5">
                  {leaderboardList.map((entry, idx) => (
                    <div
                      key={`${entry.name}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          style={{ backgroundColor: entry.color }}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-black text-slate-950"
                        >
                          {idx + 1}
                        </span>
                        <span className="text-sm font-black text-white">{entry.name}</span>
                      </div>
                      <span className="text-sm font-black text-amber-300">
                        {entry.points.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: `linear-gradient(135deg, ${config.secondaryColor}45, ${config.surfaceColor})`,
                  borderColor: `${config.highlightColor}66`,
                }}
                className="rounded-2xl border p-4 text-center shadow-lg"
              >
                <div className="text-base font-black text-white">أهلاً وسهلاً بكم 💜</div>
                <div className="mt-1 text-xs font-bold text-purple-200">
                  في عالم الألعاب الممتعة
                </div>
              </div>
            </aside>
          </section>
        )}

        {/* شاشة اللعب: نفس الهيكل المدمج مع لون موحد ولمعة بسيطة وتعديل الفرق والربط بالخيارات */}
        {stage === 'play' && (
          <section className="grid w-full flex-1 grid-cols-1 gap-4 xl:grid-cols-12">
            {/* العمود الأيمن: تعديل أسماء وألوان الفرق والنقاط */}
            <aside
              style={{
                backgroundColor: `${config.surfaceColor}f2`,
                borderColor: `${singleGameTone}45`,
              }}
              className="flex flex-col justify-between gap-4 rounded-3xl border p-4 text-center xl:col-span-3"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-base font-black text-white">الفرق والنقاط</h3>
                  <button
                    type="button"
                    onClick={() => setScores([0, 0, 0, 0])}
                    className="rounded-lg bg-white/[0.07] px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-white/10"
                  >
                    تصفير
                  </button>
                </div>

                <div className="mb-3 flex flex-wrap justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTeamMode('solo')}
                    className={`rounded-xl px-3 py-1 text-xs font-black ${
                      teamMode === 'solo'
                        ? 'bg-white text-slate-950'
                        : 'bg-white/[0.06] text-slate-200'
                    }`}
                  >
                    فردي
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamMode('two')}
                    style={
                      teamMode === 'two'
                        ? { backgroundColor: singleGameTone, color: '#060813' }
                        : undefined
                    }
                    className={`rounded-xl px-3 py-1 text-xs font-black ${
                      teamMode === 'two' ? '' : 'bg-white/[0.06] text-slate-200'
                    }`}
                  >
                    فريقان
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamMode('four')}
                    style={
                      teamMode === 'four'
                        ? { backgroundColor: singleGameTone, color: '#060813' }
                        : undefined
                    }
                    className={`rounded-xl px-3 py-1 text-xs font-black ${
                      teamMode === 'four' ? '' : 'bg-white/[0.06] text-slate-200'
                    }`}
                  >
                    4 فرق
                  </button>
                </div>

                {teamMode === 'solo' ? (
                  <div className="rounded-2xl bg-white/[0.05] p-4">
                    <div className="text-2xl font-black text-white">{soloScore} نقطة</div>
                    <div className="mt-3 flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => addScore(0, 100)}
                        style={{ backgroundColor: singleGameTone }}
                        className="rounded-xl px-4 py-1.5 text-xs font-black text-slate-950"
                      >
                        +100
                      </button>
                      <button
                        type="button"
                        onClick={() => addScore(0, -50)}
                        className="rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-200"
                      >
                        -50
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {Array.from({ length: teamCount }).map((_, idx) => {
                      const tColor = teamColors[idx] || singleGameTone;
                      return (
                        <div
                          key={idx}
                          onClick={() => setActiveTeamIdx(idx)}
                          style={{ borderColor: `${tColor}80` }}
                          className={`cursor-pointer rounded-2xl border bg-white/[0.04] p-3 transition ${
                            activeTeamIdx === idx ? 'ring-2 ring-white/60' : ''
                          }`}
                        >
                          <input
                            type="text"
                            value={teamNames[idx]}
                            placeholder="اكتب اسم الفريق..."
                            onChange={(e) => {
                              const copy = [...teamNames];
                              copy[idx] = e.target.value;
                              setTeamNames(copy);
                            }}
                            className="mb-1.5 w-full rounded-xl bg-black/35 px-2.5 py-1 text-center text-xs sm:text-sm font-black text-white"
                          />

                          <div className="mb-2 flex items-center justify-center gap-1.5">
                            {TEAM_PALETTE.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const copy = [...teamColors];
                                  copy[idx] = hex;
                                  setTeamColors(copy);
                                }}
                                style={{ backgroundColor: hex }}
                                className={`h-3.5 w-3.5 rounded-full ${
                                  tColor === hex ? 'ring-2 ring-white' : 'opacity-70'
                                }`}
                              />
                            ))}
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span style={{ color: tColor }} className="text-lg font-black">
                              {scores[idx] || 0}
                            </span>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveTeamIdx(idx);
                                  addScore(idx, 100);
                                }}
                                style={{ backgroundColor: tColor }}
                                className="rounded-lg px-2.5 py-1 text-xs font-black text-slate-950"
                              >
                                +100
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addScore(idx, -50);
                                }}
                                className="rounded-lg bg-rose-500/20 px-2 py-1 text-xs font-bold text-rose-200"
                              >
                                -50
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setAutoScoreOnPick((a) => !a)}
                className={`w-full rounded-xl py-2 text-xs font-black ${
                  autoScoreOnPick
                    ? 'bg-emerald-500/20 text-emerald-200'
                    : 'bg-white/[0.05] text-slate-400'
                }`}
              >
                {autoScoreOnPick ? 'احتساب تلقائي: مفعل' : 'احتساب تلقائي: مغلق'}
              </button>
            </aside>

            {/* الوسط: مساحة السؤال والخيارات بلون موحد ولمعة بسيطة */}
            <div
              style={{
                backgroundColor: `${config.surfaceColor}f5`,
                borderColor: `${singleGameTone}45`,
              }}
              className="soft-sheen-layer flex flex-col items-center justify-between rounded-3xl border px-5 py-7 sm:px-10 sm:py-9 shadow-xl xl:col-span-6"
            >
              <div className="w-full">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span
                    style={{
                      backgroundColor: `${singleGameTone}24`,
                      color: singleGameTone,
                    }}
                    className="rounded-xl px-3 py-1 text-xs font-black"
                  >
                    {activeGame.icon} {activeGame.title} ({activeGame.badge})
                  </span>

                  <div className="flex items-center gap-2">
                    <span
                      style={{ color: secondsLeft <= 7 ? '#fb7185' : singleGameTone }}
                      className="rounded-xl bg-white/[0.06] px-3 py-1 text-xs font-black"
                    >
                      {secondsLeft}ث
                    </span>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className="rounded-xl bg-white/[0.06] px-3 py-1 text-xs font-bold text-white"
                    >
                      {timerRunning ? 'إيقاف' : 'مؤقت'}
                    </button>
                  </div>
                </div>

                <div
                  style={{ color: singleGameTone }}
                  className="mb-3 text-xs sm:text-sm font-black"
                >
                  الدور الحالي: {currentTeamLabel} • {statusNote}
                </div>

                <h1 className="mb-7 text-2xl sm:text-4xl font-black leading-relaxed text-white">
                  {currentQ.question}
                </h1>

                {showHint && currentQ.hint && (
                  <p
                    style={{ color: singleGameTone }}
                    className="mb-5 text-lg sm:text-xl font-bold"
                  >
                    تلميح: {currentQ.hint}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {currentQ.options.map((opt, idx) => {
                    const assignedIdx =
                      teamMode === 'solo'
                        ? 0
                        : (optionTeamMap[idx] ?? 0) % Math.max(1, teamCount);
                    const teamColor =
                      teamMode === 'solo' ? singleGameTone : teamColors[assignedIdx] || singleGameTone;
                    const teamLabel =
                      teamMode === 'solo'
                        ? 'فردي'
                        : teamNames[assignedIdx] || `فريق ${assignedIdx + 1}`;

                    const chosen = pickedOption === opt;
                    const right = opt === currentQ.answer;

                    let stateRing = '';
                    let statusTag = '';
                    if (chosen && right) {
                      stateRing = 'ring-2 ring-emerald-400 bg-emerald-500/20';
                      statusTag = 'صحيحة ✓';
                    } else if (chosen && !right) {
                      stateRing = 'ring-2 ring-rose-400 bg-rose-500/20';
                      statusTag = 'خاطئة ✕';
                    } else if (showAnswer && right) {
                      stateRing = 'ring-2 ring-emerald-400/70 bg-emerald-500/15';
                      statusTag = 'الإجابة ✓';
                    }

                    return (
                      <div
                        key={`${opt}-${idx}`}
                        style={{
                          backgroundColor: `${teamColor}1c`,
                          borderColor: `${teamColor}75`,
                        }}
                        className={`flex flex-col items-center justify-between gap-2.5 rounded-2xl border-2 px-4 py-5 text-center transition ${stateRing}`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectOption(opt, idx)}
                          className="w-full text-xl sm:text-2xl font-black text-white"
                        >
                          {opt}
                        </button>

                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          {teamMode !== 'solo' && (
                            <button
                              type="button"
                              onClick={() => cycleOptionTeam(idx)}
                              style={{
                                backgroundColor: teamColor,
                                color: '#060813',
                              }}
                              className="rounded-lg px-2.5 py-0.5 text-xs font-black"
                            >
                              {teamLabel}
                            </button>
                          )}
                          {statusTag && (
                            <span className="rounded-full bg-black/40 px-3 py-0.5 text-xs font-black text-white">
                              {statusTag}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {pickedOption !== null && (
                  <div
                    className={`mt-5 rounded-2xl px-4 py-3.5 text-center text-lg sm:text-xl font-black ${
                      isPickedCorrect
                        ? 'bg-emerald-500/20 text-emerald-100'
                        : 'bg-rose-500/20 text-rose-100'
                    }`}
                  >
                    {isPickedCorrect
                      ? `إجابة صحيحة ✓ (${pickedOption}) — ${currentTeamLabel}`
                      : `إجابة خاطئة ✕ — اخترت: (${pickedOption})`}
                  </div>
                )}

                {showAnswer && (
                  <div
                    style={{
                      backgroundColor: `${singleGameTone}24`,
                      borderColor: `${singleGameTone}65`,
                    }}
                    className="mt-3 rounded-2xl border px-4 py-3.5 text-center text-lg sm:text-xl font-black text-white"
                  >
                    الإجابة الصحيحة: {currentQ.answer}
                  </div>
                )}
              </div>

              <div className="mt-7 flex w-full flex-wrap items-center justify-center gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAnswer((v) => !v)}
                  style={{ backgroundColor: singleGameTone }}
                  className="rounded-xl px-4 py-2.5 text-sm font-black text-slate-950"
                >
                  {showAnswer ? 'إخفاء الإجابة' : 'كشف الإجابة'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="rounded-xl bg-white/[0.08] px-4 py-2.5 text-sm font-bold text-white"
                >
                  تلميح
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQIndex((p) => (p - 1 + questionsList.length) % questionsList.length);
                    setPickedOption(null);
                    setShowAnswer(false);
                    setShowHint(false);
                  }}
                  className="rounded-xl bg-white/[0.08] px-4 py-2.5 text-sm font-black text-white"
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
                  style={{ backgroundColor: singleGameTone }}
                  className="rounded-xl px-6 py-2.5 text-sm sm:text-base font-black text-slate-950"
                >
                  التالي ←
                </button>
              </div>
            </div>

            {/* العمود الأيسر: التنقل السريع بين الألعاب وإضافة سؤال */}
            <aside
              style={{
                backgroundColor: `${config.surfaceColor}f2`,
                borderColor: `${singleGameTone}45`,
              }}
              className="flex flex-col justify-between gap-4 rounded-3xl border p-4 text-center xl:col-span-3"
            >
              <div>
                <h3 className="mb-3 text-base font-black text-white">الألعاب السريعة</h3>
                <div className="grid grid-cols-2 gap-2">
                  {GAMES.slice(0, 9).map((g) => {
                    const active = g.id === activeGame.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => enterGame(g.id)}
                        style={
                          active
                            ? { backgroundColor: singleGameTone, color: '#060813' }
                            : undefined
                        }
                        className={`rounded-xl px-2 py-2 text-xs font-black transition ${
                          active ? '' : 'bg-white/[0.05] text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        {g.icon} {g.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleAddQuestion} className="space-y-2.5 rounded-2xl bg-black/30 p-3">
                <div className="text-xs font-black text-amber-200">إضافة سؤال سريع</div>
                <input
                  type="text"
                  placeholder="اكتب السؤال..."
                  value={customQ}
                  onChange={(e) => setCustomQ(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.07] px-3 py-2 text-center text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="الخيارات مفصولة بفاصلة"
                  value={customOpts}
                  onChange={(e) => setCustomOpts(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.07] px-3 py-2 text-center text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="الإجابة الصحيحة"
                  value={customAns}
                  onChange={(e) => setCustomAns(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.07] px-3 py-2 text-center text-xs text-white"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: singleGameTone }}
                  className="w-full rounded-xl py-2 text-xs font-black text-slate-950"
                >
                  + إضافة السؤال
                </button>
              </form>
            </aside>
          </section>
        )}
      </main>
    </div>
  );
}