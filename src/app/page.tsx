'use client';

import React, { useEffect, useMemo, useState } from 'react';

type WelcomeStep = 'intro' | 'welcome';
type Stage = 'welcome' | 'games' | 'play';
type TeamMode = 'solo' | 'two' | 'four';
type TopicKey = 'cursed' | 'islamic' | 'celebs' | 'riddles' | 'numbers' | 'general';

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
  topic: TopicKey;
  badge: string;
  reward: string;
  description: string;
  isWheel?: boolean;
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
  themeId: string;
  primaryColor: string;
  secondaryColor: string;
  highlightColor: string;
  surfaceColor: string;
  canvasColor: string;
}

const STORAGE_KEY = 'az_gamingz_v14_wheel_names_center';
const MAX_WHEEL_NAMES = 50;

const COLOR_THEMES: ColorTheme[] = [
  {
    id: 'royal-gold',
    name: 'ذهبي وياقوتي',
    primary: '#eab308',
    secondary: '#8b5cf6',
    highlight: '#38bdf8',
    surface: '#11162a',
    canvas: '#060813',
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
  themeId: COLOR_THEMES[1].id,
  primaryColor: COLOR_THEMES[1].primary,
  secondaryColor: COLOR_THEMES[1].secondary,
  highlightColor: COLOR_THEMES[1].highlight,
  surfaceColor: COLOR_THEMES[1].surface,
  canvasColor: COLOR_THEMES[1].canvas,
};

const INITIAL_TEAMS = ['فريق 1', 'فريق 2', 'فريق 3', 'فريق 4'];
const TEAM_PALETTE = ['#38bdf8', '#f59e0b', '#34d399', '#f472b6'];

const DEFAULT_WHEEL_NAMES = ['فهد', 'سارة', 'عمر', 'نورة', 'زياد', 'ليان'];
const WHEEL_SLICE_COLORS = [
  '#38bdf8',
  '#a855f7',
  '#34d399',
  '#f59e0b',
  '#fb7185',
  '#22d3ee',
  '#c084fc',
  '#eab308',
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
  {
    question: 'في تحدي «المفتاح المفقود»: لديك 4 مفاتيح (أزرق، ذهبي، فضي، رمادي) والصندوق محاط بإطار ذهبي. أي مفتاح يطابقه؟',
    options: ['المفتاح الذهبي', 'المفتاح الأزرق', 'المفتاح الفضي', 'المفتاح الرمادي'],
    answer: 'المفتاح الذهبي',
    hint: 'اللون الذهبي يطابق الإطار الذهبي',
  },
  {
    question: 'إذا كان الصندوق يضاعف النقاط إذا فتحته في الجولة الثانية، فما قيمة 100 نقطة بعد المضاعفة؟',
    options: ['200 نقطة', '150 نقطة', '250 نقطة', '300 نقطة'],
    answer: '200 نقطة',
    hint: 'المضاعفة تعني الضرب في 2',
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
  {
    question: 'ما هي السورة التي تُسمى «قلب القرآن»؟',
    options: ['سورة يس', 'سورة الملك', 'سورة الرحمن', 'سورة الكهف'],
    answer: 'سورة يس',
    hint: 'تبدأ بحرفي ياء وسين',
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
  {
    question: 'ما هو اللقب الشهير للنجم الأرجنتيني ليونيل ميسي؟',
    options: ['البرغوث', 'الظاهرة', 'القيصر', 'الماتادور'],
    answer: 'البرغوث',
    hint: 'اشتهر بمهاراته السريعة ومراوغاته الدقيقة',
  },
  {
    question: 'ما هو اللقب المعروف به النجم البرازيلي رونالدو نازاريو؟',
    options: ['الظاهرة', 'الجوهرة السوداء', 'الملك', 'الرسام'],
    answer: 'الظاهرة',
    hint: 'تألق مع منتخب البرازيل وكبرى الأندية الأوروبية',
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
  {
    question: 'ما هو الشيء الذي يمشي بلا أرجل ويدخل الأذنين بلا استئذان؟',
    options: ['الصوت', 'الهواء', 'الضوء', 'الخيال'],
    answer: 'الصوت',
    hint: 'نسمعه ولا نراه',
  },
  {
    question: 'له رقبة وليس له رأس، فما هو؟',
    options: ['الزجاجة', 'القميص', 'السلم', 'الكوب'],
    answer: 'الزجاجة',
    hint: 'نضع فيها السوائل أو الماء',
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
    question: 'إذا كان معك 500 نقطة وأعطيت فريقاً 175 نقطة، كم يتبقى معك؟',
    options: ['325 نقطة', '375 نقطة', '275 نقطة', '350 نقطة'],
    answer: '325 نقطة',
    hint: 'اطرح 175 من 500',
  },
  {
    question: 'ما هو ناتج 12 × 12؟',
    options: ['144', '124', '132', '156'],
    answer: '144',
    hint: '12 ضرب 10 يساوي 120 ثم أضف 24',
  },
  {
    question: 'ما هو العدد الذي إذا أضفت إليه 25 أصبح 100؟',
    options: ['75', '65', '85', '55'],
    answer: '75',
    hint: '100 ناقص 25 يساوي 75',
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
  {
    question: 'ما هو أطول نهر في العالم؟',
    options: ['نهر النيل', 'نهر الأمازون', 'نهر الفرات', 'نهر الدانوب'],
    answer: 'نهر النيل',
    hint: 'يجري في شمال شرق قارة إفريقيا',
  },
  {
    question: 'ما هو الكوكب المعروف بـ «الكوكب الأحمر»؟',
    options: ['المريخ', 'المشتري', 'زحل', 'عطارد'],
    answer: 'المريخ',
    hint: 'يتميز بلونه المائل للحمرة بسبب أكسيد الحديد',
  },
];

const GAMES: GameItem[] = [
  { id: 'g-1', title: 'عجلة الحظ', category: 'حظ وملكية', topic: 'cursed', badge: '1 / 32', reward: '+100 نقطة', description: 'عجلة حظ تدور بأسماء المشاركين حتى 50 اسماً وتختار الفائز.', isWheel: true },
  { id: 'g-2', title: 'الصندوق الغامض', category: 'حظ وملكية', topic: 'cursed', badge: '2 / 32', reward: '+150 نقطة', description: 'تحدي الصناديق والمفاجآت والرهانات.' },
  { id: 'g-3', title: 'أسرع إجابة', category: 'ثقافة', topic: 'general', badge: '3 / 32', reward: '+100 نقطة', description: 'سرعة بديهة وأسئلة ثقافية متنوعة للبث.' },
  { id: 'g-4', title: 'أسئلة إسلامية', category: 'إسلاميات', topic: 'islamic', badge: '4 / 32', reward: '+100 نقطة', description: 'أسئلة إسلامية متنوعة من القرآن والسيرة والصحابة.' },
  { id: 'g-5', title: 'تحدي المشاهير', category: 'مشاهير', topic: 'celebs', badge: '5 / 32', reward: '+100 نقطة', description: 'ألغاز وألقاب وأعمال أشهر النجوم والشخصيات.' },
  { id: 'g-6', title: 'ألغاز ذكية', category: 'ألغاز', topic: 'riddles', badge: '6 / 32', reward: '+100 نقطة', description: 'ألغاز تفكير وذكاء تحرك الحماس في الجولة.' },
  { id: 'g-7', title: 'تحدي الأرقام', category: 'أرقام', topic: 'numbers', badge: '7 / 32', reward: '+100 نقطة', description: 'مسائل حسابية ومتتابعات وسرعة أرقام.' },
  { id: 'g-8', title: 'تحدي الاختيارات', category: 'ثقافة', topic: 'general', badge: '8 / 32', reward: '+100 نقطة', description: 'أربعة خيارات واضحة لاختبار سرعة الحسم.' },
  { id: 'g-9', title: 'خمن الرقم', category: 'أرقام', topic: 'numbers', badge: '9 / 32', reward: '+100 نقطة', description: 'تحديات أرقام وتقديرات ذهنية سريعة.' },
  { id: 'g-10', title: '4 فرق', category: 'حظ وملكية', topic: 'cursed', badge: '10 / 32', reward: '+100 نقطة', description: 'منافسة مفتوحة بين 4 فرق ببطاقات وحظ.' },
  { id: 'g-11', title: 'فريقين', category: 'ثقافة', topic: 'general', badge: '11 / 32', reward: '+100 نقطة', description: 'مواجهة مباشرة بين فريقين في جولات متتالية.' },
  { id: 'g-12', title: 'معلومات عامة', category: 'ثقافة', topic: 'general', badge: '12 / 32', reward: '+100 نقطة', description: 'جغرافيا وعلوم وطبيعة وعواصم العالم.' },
  { id: 'g-13', title: 'صح أو خطأ', category: 'ثقافة', topic: 'general', badge: '13 / 32', reward: '+100 نقطة', description: 'حسم سريع بين الخيارات بدقة وتركيز.' },
  { id: 'g-14', title: 'من هو؟', category: 'مشاهير', topic: 'celebs', badge: '14 / 32', reward: '+100 نقطة', description: 'تعرّف على الشخصية من خلال اللقب أو الإنجاز.' },
  { id: 'g-15', title: 'فوازير سريعة', category: 'ألغاز', topic: 'riddles', badge: '15 / 32', reward: '+100 نقطة', description: 'فوازير خفيفة وسريعة لا تحتاج وقتاً طويلاً.' },
  { id: 'g-16', title: 'سؤال وجواب', category: 'ثقافة', topic: 'general', badge: '16 / 32', reward: '+100 نقطة', description: 'أسئلة تفاعلية مباشرة للجمهور والمشاركين.' },
  { id: 'g-17', title: 'تحدي الكلمات', category: 'ألغاز', topic: 'riddles', badge: '17 / 32', reward: '+100 نقطة', description: 'ألغاز لغوية وحروف وملاحظة دقيقة.' },
  { id: 'g-18', title: 'المليون نقطة', category: 'حظ وملكية', topic: 'cursed', badge: '18 / 32', reward: '+200 نقطة', description: 'صناديق ومضاعفات ونقاط كبرى للمتصدرين.' },
  { id: 'g-19', title: 'جولة الأبطال', category: 'أرقام', topic: 'numbers', badge: '19 / 32', reward: '+100 نقطة', description: 'تحديات أرقام وسرعة حساب للأبطال.' },
  { id: 'g-20', title: 'تحدي العباقرة', category: 'ألغاز', topic: 'riddles', badge: '20 / 32', reward: '+100 نقطة', description: 'ألغاز أعمق لمحبي التحدي الذهني.' },
  { id: 'g-21', title: 'أسرع تعليق', category: 'مشاهير', topic: 'celebs', badge: '21 / 32', reward: '+100 نقطة', description: 'أسئلة سريعة عن النجوم والرياضة والفن.' },
  { id: 'g-22', title: 'أسئلة السيرة', category: 'إسلاميات', topic: 'islamic', badge: '22 / 32', reward: '+100 نقطة', description: 'محطات ومواقف من السيرة النبوية الشريفة.' },
  { id: 'g-23', title: 'نجوم الشاشة', category: 'مشاهير', topic: 'celebs', badge: '23 / 32', reward: '+100 نقطة', description: 'ألقاب وبصمات أشهر نجوم الشاشة.' },
  { id: 'g-24', title: 'شفرة الغموض', category: 'ألغاز', topic: 'riddles', badge: '24 / 32', reward: '+100 نقطة', description: 'فك الألغاز والرموز الذكية خطوة بخطوة.' },
  { id: 'g-25', title: 'سباق الحساب', category: 'أرقام', topic: 'numbers', badge: '25 / 32', reward: '+100 نقطة', description: 'سرعة ضرب وقسمة وجمع وطرح أمام الجمهور.' },
  { id: 'g-26', title: 'الاختيار الذكي', category: 'ثقافة', topic: 'general', badge: '26 / 32', reward: '+100 نقطة', description: 'أسئلة متنوعة تحتاج تركيزاً قبل الاختيار.' },
  { id: 'g-27', title: 'صندوق المفاجآت', category: 'حظ وملكية', topic: 'cursed', badge: '27 / 32', reward: '+100 نقطة', description: 'مفاجآت الصناديق وتبديل الحظ في البث.' },
  { id: 'g-28', title: 'ديربي الفرق', category: 'أرقام', topic: 'numbers', badge: '28 / 32', reward: '+100 نقطة', description: 'تحديات أرقام حماسية بين الفرق.' },
  { id: 'g-29', title: 'عواصم وبلدان', category: 'ثقافة', topic: 'general', badge: '29 / 32', reward: '+100 نقطة', description: 'اختبر معلوماتك في العواصم والمعالم العالمية.' },
  { id: 'g-30', title: 'نبض التفاعل', category: 'مشاهير', topic: 'celebs', badge: '30 / 32', reward: '+100 نقطة', description: 'أسئلة سريعة وممتعة عن أبرز الشخصيات.' },
  { id: 'g-31', title: 'معلومات دينية', category: 'إسلاميات', topic: 'islamic', badge: '31 / 32', reward: '+100 نقطة', description: 'أسئلة دينية مفيدة في أجواء هادئة ومرتبة.' },
  { id: 'g-32', title: 'ختام التحدي', category: 'حظ وملكية', topic: 'cursed', badge: '32 / 32', reward: '+200 نقطة', description: 'جولة الختام وصناديق الحسم الكبرى.' },
];

function getBankForTopic(topic: TopicKey): QuestionItem[] {
  switch (topic) {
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

function getShuffledOptions(options: string[], seed: number): string[] {
  const arr = [...options];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs(seed * 7 + i * 13 + 3) % (i + 1);
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

export default function HomePage() {
  const [config, setConfig] = useState<BrandConfig>(DEFAULT_CONFIG);
  const [welcomeStep, setWelcomeStep] = useState<WelcomeStep>('intro');
  const [stage, setStage] = useState<Stage>('welcome');
  const [selectedGameId, setSelectedGameId] = useState<string>('g-1');
  const [categoryFilter, setCategoryFilter] = useState<string>('الكل');

  const [teamMode, setTeamMode] = useState<TeamMode>('two');
  const [activeTeamIdx, setActiveTeamIdx] = useState<number>(0);
  const [autoScoreOnPick, setAutoScoreOnPick] = useState<boolean>(true);
  const [teamNames, setTeamNames] = useState<string[]>(INITIAL_TEAMS);
  const [teamColors, setTeamColors] = useState<string[]>(TEAM_PALETTE);
  const [optionTeamMap, setOptionTeamMap] = useState<Record<number, number>>({
    0: 0,
    1: 1,
    2: 0,
    3: 1,
  });
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [soloScore, setSoloScore] = useState<number>(0);

  const [qIndex, setQIndex] = useState<number>(0);
  const [shuffleSalt, setShuffleSalt] = useState<number>(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // عجلة الحظ بأسماء المشاركين (حتى 50 اسماً)
  const [wheelNames, setWheelNames] = useState<string[]>(DEFAULT_WHEEL_NAMES);
  const [newWheelName, setNewWheelName] = useState<string>('');
  const [wheelAngle, setWheelAngle] = useState<number>(0);
  const [wheelSpinning, setWheelSpinning] = useState<boolean>(false);
  const [wheelWinner, setWheelWinner] = useState<string | null>(null);
  const [wheelResult, setWheelResult] = useState<string>('أضف الأسماء ثم اضغط «لف العجلة»');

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
        if (Array.isArray(parsed.wheelNames) && parsed.wheelNames.length > 0) {
          setWheelNames(parsed.wheelNames.slice(0, MAX_WHEEL_NAMES));
        }
      }
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ config, teamNames, teamColors, scores, soloScore, wheelNames })
      );
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, [config, teamNames, teamColors, scores, soloScore, wheelNames]);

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

  const gameNumber = useMemo(() => {
    const idx = GAMES.findIndex((g) => g.id === activeGame.id);
    return idx >= 0 ? idx + 1 : 1;
  }, [activeGame.id]);

  const questionsList = useMemo(() => {
    const base = getBankForTopic(activeGame.topic);
    return [...base, ...(addedQs[activeGame.id] || [])];
  }, [activeGame, addedQs]);

  const currentQ = questionsList[qIndex % questionsList.length] || questionsList[0];

  const displayedOptions = useMemo(() => {
    const seed = gameNumber * 19 + qIndex * 11 + shuffleSalt * 5;
    return getShuffledOptions(currentQ.options, seed);
  }, [currentQ.options, gameNumber, qIndex, shuffleSalt]);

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
    setShuffleSalt((s) => s + 1);
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    setSecondsLeft(30);
    setTimerRunning(false);
    setWheelWinner(null);
    setWheelResult('أضف الأسماء ثم اضغط «لف العجلة»');
    setStatusNote('جاهز للجولة');
    setStage('play');
  };

  const addScore = (index: number, delta: number) => {
    if (teamMode === 'solo') {
      setSoloScore((s) => s + delta);
      return;
    }
    setScores((prev) => prev.map((v, i) => (i === index ? v + delta : v)));
  };

  const handleAddWheelName = () => {
    const trimmed = newWheelName.trim();
    if (!trimmed) return;
    if (wheelNames.length >= MAX_WHEEL_NAMES) {
      setWheelResult(`الحد الأقصى ${MAX_WHEEL_NAMES} اسماً`);
      return;
    }
    setWheelNames((prev) => [...prev, trimmed]);
    setNewWheelName('');
    setWheelWinner(null);
    setWheelResult(`تمت إضافة «${trimmed}» إلى العجلة`);
  };

  const handleWheelInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddWheelName();
    }
  };

  const handleRemoveWheelName = (idx: number) => {
    setWheelNames((prev) => prev.filter((_, i) => i !== idx));
    setWheelWinner(null);
  };

  const handleSpinWheel = () => {
    if (wheelSpinning) return;
    if (wheelNames.length === 0) {
      setWheelResult('أضف اسماً واحداً على الأقل أولاً');
      return;
    }

    setWheelSpinning(true);
    setWheelWinner(null);

    const count = wheelNames.length;
    const sliceDeg = 360 / count;
    const chosenIdx = Math.floor(Math.random() * count);
    const chosenName = wheelNames[chosenIdx];

    // محاذاة مركز الشريحة المختارة مع المؤشر العلوي (0 درجة)
    const sliceCenter = chosenIdx * sliceDeg + sliceDeg / 2;
    const normalizedCurrent = ((wheelAngle % 360) + 360) % 360;
    const desiredFinal = (360 - sliceCenter + 360) % 360;
    const deltaAngle = ((desiredFinal - normalizedCurrent + 360) % 360) + 360 * 6;

    setWheelAngle((prev) => prev + deltaAngle);

    window.setTimeout(() => {
      setWheelSpinning(false);
      setWheelWinner(chosenName);
      setWheelResult(`الاسم الفائز: ${chosenName}`);
      addScore(activeTeamIdx, 100);
      setStatusNote(`فاز «${chosenName}» (+100 نقطة)`);
    }, 3000);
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
      [optIdx]: ((prev[optIdx] ?? 0) + 1) % count,
    }));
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
      hint: 'سؤال إضافي من مقدم البث',
    };
    setAddedQs((prev) => ({
      ...prev,
      [activeGame.id]: [...(prev[activeGame.id] || []), created],
    }));
    setQIndex(questionsList.length);
    setShuffleSalt((s) => s + 1);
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
          35% { opacity: 0.22; }
          70% { opacity: 0.22; }
          100% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
        }
        @keyframes innerFrameSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes entrancePop {
          0% { opacity: 0; transform: translateY(18px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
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
        .inner-name-orbit {
          animation: innerFrameSpin 7s linear infinite;
        }
        .arena-entrance {
          animation: entrancePop 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
      `}</style>

      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            stage === 'play'
              ? `radial-gradient(circle at 50% 25%, ${singleGameTone}26 0%, transparent 58%)`
              : `radial-gradient(circle at 50% 18%, ${config.primaryColor}33 0%, transparent 54%), radial-gradient(circle at 12% 84%, ${config.secondaryColor}2b 0%, transparent 48%), radial-gradient(circle at 88% 82%, ${config.highlightColor}24 0%, transparent 48%)`,
        }}
      />

      <header
        style={{
          backgroundColor: `${config.surfaceColor}d9`,
          borderColor: stage === 'play' ? `${singleGameTone}2e` : `${config.primaryColor}28`,
        }}
        className="sticky top-0 z-30 w-full border-b backdrop-blur-md"
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-3.5">
          <button
            type="button"
            onClick={openWelcomeScreen}
            className="flex items-center gap-3 text-right"
          >
            <span
              style={{
                backgroundColor: `${stage === 'play' ? singleGameTone : config.primaryColor}28`,
                borderColor: `${stage === 'play' ? singleGameTone : config.primaryColor}70`,
              }}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border text-base font-black text-white"
            >
              AZ
            </span>
            <span className="merged-shimmer-text text-lg font-black tracking-wide">
              {config.brandName}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openWelcomeScreen}
              className="rounded-xl bg-white/5 px-4 py-1.5 text-sm font-bold text-slate-200 hover:bg-white/10"
            >
              البداية
            </button>
            <button
              type="button"
              onClick={() => setStage('games')}
              style={{
                backgroundColor: stage === 'play' ? singleGameTone : config.primaryColor,
                color: '#060813',
              }}
              className="rounded-xl px-4 py-1.5 text-sm font-black hover:opacity-95"
            >
              الألعاب (32)
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex w-full flex-1 flex-col px-3 sm:px-6 py-6">
        {/* شاشة الدخول والترحيب الجذابة */}
        {stage === 'welcome' && (
          <section className="arena-entrance flex w-full flex-1 flex-col items-center justify-center py-6 text-center">
            {welcomeStep === 'intro' ? (
              <div
                style={{
                  background: `linear-gradient(155deg, ${config.surfaceColor}f4, ${config.canvasColor}fa)`,
                  borderColor: `${config.primaryColor}55`,
                  boxShadow: `0 25px 80px -20px ${config.primaryColor}45`,
                }}
                className="soft-sheen-layer flex w-full max-w-4xl flex-col items-center justify-center rounded-[2.6rem] border-2 px-6 py-16 sm:px-12"
              >
                <div
                  style={{
                    borderColor: `${config.secondaryColor}65`,
                    backgroundColor: `${config.primaryColor}14`,
                  }}
                  className="mb-6 rounded-full border px-5 py-1.5 text-xs sm:text-sm font-black tracking-wider text-slate-200"
                >
                  LIVE ARENA • 32 GAMES EDITION
                </div>

                <div className="mb-12 text-5xl sm:text-7xl font-black tracking-wider">
                  <span className="merged-shimmer-text">{config.brandName}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setWelcomeStep('welcome')}
                  style={{
                    background: `linear-gradient(135deg, ${config.primaryColor}, ${config.secondaryColor})`,
                  }}
                  className="rounded-3xl px-14 py-5 text-2xl sm:text-3xl font-black text-slate-950 shadow-2xl transition hover:scale-[1.05]"
                >
                  التالي ←
                </button>
              </div>
            ) : (
              <div
                style={{
                  background: `linear-gradient(155deg, ${config.surfaceColor}f4, ${config.canvasColor}fa)`,
                  borderColor: `${config.primaryColor}55`,
                  boxShadow: `0 25px 80px -20px ${config.secondaryColor}45`,
                }}
                className="soft-sheen-layer flex w-full max-w-4xl flex-col items-center justify-center rounded-[2.6rem] border-2 px-6 py-12 sm:px-12"
              >
                {/* إطار يدور داخل نطاق شعار AZ نفسه */}
                <div
                  style={{
                    background: `linear-gradient(145deg, ${config.surfaceColor}, ${config.primaryColor}26, ${config.secondaryColor}26)`,
                    borderColor: `${config.highlightColor}85`,
                  }}
                  className="relative mb-6 flex h-36 w-52 items-center justify-center overflow-hidden rounded-[2.2rem] border-2 shadow-2xl"
                >
                  <div
                    style={{
                      borderColor: `${config.primaryColor}90`,
                    }}
                    className="inner-name-orbit pointer-events-none absolute h-28 w-28 rounded-full border-2 border-dashed"
                  />
                  <div
                    style={{
                      borderColor: `${config.secondaryColor}90`,
                    }}
                    className="inner-name-orbit pointer-events-none absolute h-20 w-20 rounded-2xl border"
                  />
                  <span className="merged-shimmer-text relative z-10 text-5xl font-black tracking-wider">
                    AZ
                  </span>
                </div>

                <h1 className="mb-8 text-4xl sm:text-6xl font-black leading-tight text-white">
                  {config.welcomeTitle}
                </h1>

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
                  className="rounded-3xl px-14 py-5 text-2xl sm:text-3xl font-black text-slate-950 shadow-2xl transition hover:scale-[1.05]"
                >
                  {config.startGamesLabel}
                </button>
              </div>
            )}
          </section>
        )}

        {/* خانة الـ 32 لعبة */}
        {stage === 'games' && (
          <section className="arena-entrance grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
            <aside
              style={{
                background: `linear-gradient(165deg, ${config.surfaceColor}f0, ${config.canvasColor}f6)`,
                borderColor: `${config.primaryColor}30`,
              }}
              className="flex flex-col items-center justify-between gap-5 rounded-[2rem] border p-6 text-center lg:col-span-3"
            >
              <div className="w-full">
                <div className="merged-shimmer-text text-xl font-black tracking-wide">
                  {config.brandName}
                </div>
                <h1 className="mt-2 text-2xl sm:text-3xl font-black text-white">
                  قاعة الألعاب
                </h1>
                <p className="mt-1 text-sm font-bold text-slate-300">32 لعبة جاهزة للبث</p>
              </div>

              <div className="flex w-full flex-wrap justify-center gap-2 lg:flex-col">
                {categories.map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      style={
                        active
                          ? {
                              background: `linear-gradient(135deg, ${config.primaryColor}, ${config.secondaryColor})`,
                              color: '#060813',
                            }
                          : undefined
                      }
                      className={`rounded-2xl px-4 py-2.5 text-sm font-black transition ${
                        active ? '' : 'bg-white/[0.05] text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap justify-center gap-2">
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
                      className={`rounded-xl px-3 py-1.5 text-xs font-black text-slate-950 ${
                        active ? 'ring-2 ring-white' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      {theme.name}
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 lg:col-span-9">
              {visibleGames.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => enterGame(game.id)}
                  style={{
                    background: `linear-gradient(160deg, ${config.surfaceColor}eb, ${config.canvasColor}f2)`,
                    borderColor: `${config.primaryColor}2b`,
                  }}
                  className="flex flex-col items-center justify-between rounded-3xl border p-6 text-center transition hover:-translate-y-1"
                >
                  <div className="w-full">
                    <span
                      style={{
                        backgroundColor: `${config.secondaryColor}26`,
                        color: config.highlightColor,
                      }}
                      className="inline-block rounded-xl px-3.5 py-1 text-xs font-black"
                    >
                      {game.badge} • {game.category}
                    </span>

                    <h2 className="mt-3 text-2xl font-black text-white">{game.title}</h2>
                    <div
                      style={{ color: config.primaryColor }}
                      className="mt-1.5 text-base font-black"
                    >
                      {game.reward}
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                      {game.description}
                    </p>
                  </div>

                  <div
                    style={{
                      background: `linear-gradient(135deg, ${config.primaryColor}29, ${config.secondaryColor}29)`,
                    }}
                    className="mt-5 w-full rounded-xl py-2.5 text-sm font-black text-white"
                  >
                    دخول اللعبة ←
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* شاشة اللعب */}
        {stage === 'play' && (
          <section className="arena-entrance flex w-full flex-1 flex-col gap-5 text-center">
            <div
              style={{
                backgroundColor: `${config.surfaceColor}f2`,
                borderColor: `${singleGameTone}30`,
              }}
              className="soft-sheen-layer flex w-full flex-wrap items-center justify-between gap-3 rounded-3xl border px-5 py-4"
            >
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span
                  style={{
                    backgroundColor: `${singleGameTone}24`,
                    color: singleGameTone,
                  }}
                  className="rounded-xl px-3.5 py-1 text-xs sm:text-sm font-black"
                >
                  {activeGame.badge} • {activeGame.category}
                </span>
                <h1 className="text-xl sm:text-3xl font-black text-white">{activeGame.title}</h1>
                {!activeGame.isWheel && (
                  <span className="rounded-xl bg-white/[0.06] px-3.5 py-1 text-xs sm:text-sm font-bold text-slate-200">
                    سؤال {(qIndex % questionsList.length) + 1} / {questionsList.length}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <span
                  style={{ color: secondsLeft <= 7 ? '#fb7185' : singleGameTone }}
                  className="rounded-xl bg-white/[0.06] px-3.5 py-1.5 text-sm font-black"
                >
                  {secondsLeft}ث
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="rounded-xl bg-white/[0.06] px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white hover:bg-white/10"
                >
                  {timerRunning ? 'إيقاف' : 'مؤقت'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(30);
                  }}
                  className="rounded-xl bg-white/[0.06] px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-200 hover:bg-white/10"
                >
                  إعادة
                </button>
                <button
                  type="button"
                  onClick={() => setStage('games')}
                  className="rounded-xl bg-rose-500/85 px-4 py-1.5 text-xs sm:text-sm font-black text-white hover:bg-rose-500"
                >
                  ✕ خروج
                </button>
              </div>
            </div>

            <div className="grid w-full flex-1 grid-cols-1 gap-5 xl:grid-cols-12">
              <div
                style={{
                  backgroundColor: `${config.surfaceColor}f5`,
                  borderColor: `${singleGameTone}34`,
                }}
                className="soft-sheen-layer flex flex-col items-center justify-between rounded-[2.2rem] border px-5 py-8 sm:px-10 sm:py-10 shadow-2xl xl:col-span-8"
              >
                {activeGame.isWheel ? (
                  <div className="flex w-full max-w-4xl flex-col items-center justify-center">
                    {/* الصف العلوي: الفريق اليمين في الأعلى يمين، والفريق اليسار في الأعلى يسار */}
                    <div dir="ltr" className="mb-6 grid w-full grid-cols-2 gap-4">
                      <div
                        onClick={() => setActiveTeamIdx(0)}
                        style={{
                          borderColor: `${teamColors[0] || '#38bdf8'}90`,
                          backgroundColor: `${teamColors[0] || '#38bdf8'}1f`,
                        }}
                        className={`cursor-pointer rounded-2xl border-2 px-4 py-3 text-center transition ${
                          activeTeamIdx === 0 ? 'ring-2 ring-white' : 'opacity-90'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-300">الفريق اليسار</div>
                        <div
                          style={{ color: teamColors[0] || '#38bdf8' }}
                          className="text-lg sm:text-xl font-black"
                        >
                          {teamNames[0] || 'فريق 1'} • {scores[0] || 0}
                        </div>
                      </div>

                      <div
                        onClick={() => setActiveTeamIdx(1)}
                        style={{
                          borderColor: `${teamColors[1] || '#f59e0b'}90`,
                          backgroundColor: `${teamColors[1] || '#f59e0b'}1f`,
                        }}
                        className={`cursor-pointer rounded-2xl border-2 px-4 py-3 text-center transition ${
                          activeTeamIdx === 1 ? 'ring-2 ring-white' : 'opacity-90'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-300">الفريق اليمين</div>
                        <div
                          style={{ color: teamColors[1] || '#f59e0b' }}
                          className="text-lg sm:text-xl font-black"
                        >
                          {teamNames[1] || 'فريق 2'} • {scores[1] || 0}
                        </div>
                      </div>
                    </div>

                    {/* خانة إدخال الأسماء (حتى 50 اسماً) بضغط Enter */}
                    <div className="mb-6 w-full max-w-2xl rounded-3xl border border-white/15 bg-black/30 p-4 sm:p-5">
                      <div className="mb-2 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-300">
                        <span>أضف اسم واضغط Enter ليدخل على العجلة</span>
                        <span>
                          {wheelNames.length} / {MAX_WHEEL_NAMES} اسم
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newWheelName}
                          onChange={(e) => setNewWheelName(e.target.value)}
                          onKeyDown={handleWheelInputKeyDown}
                          placeholder="اكتب الاسم واضغط Enter..."
                          className="flex-1 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-3 text-center text-lg font-bold text-white placeholder:text-slate-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddWheelName}
                          style={{ backgroundColor: singleGameTone }}
                          className="rounded-2xl px-6 py-3 text-base font-black text-slate-950 hover:opacity-95"
                        >
                          + إضافة
                        </button>
                      </div>

                      {wheelNames.length > 0 && (
                        <div className="mt-3 flex max-h-28 flex-wrap justify-center gap-2 overflow-y-auto">
                          {wheelNames.map((nm, idx) => (
                            <span
                              key={`${nm}-${idx}`}
                              style={{
                                backgroundColor: `${
                                  WHEEL_SLICE_COLORS[idx % WHEEL_SLICE_COLORS.length]
                                }28`,
                                borderColor: `${
                                  WHEEL_SLICE_COLORS[idx % WHEEL_SLICE_COLORS.length]
                                }88`,
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs sm:text-sm font-black text-white"
                            >
                              <span>{nm}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveWheelName(idx)}
                                className="text-rose-300 hover:text-rose-100"
                                aria-label={`حذف ${nm}`}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* عجلة الحظ الكبيرة في منتصف الشاشة */}
                    <div className="relative my-2 flex h-80 w-80 sm:h-96 sm:w-96 items-center justify-center">
                      {/* مؤشر القراءة العلوي */}
                      <div
                        style={{ borderTopColor: '#ffffff' }}
                        className="absolute -top-3 z-20 h-0 w-0 border-x-[16px] border-t-[28px] border-x-transparent drop-shadow-lg"
                      />

                      <div
                        style={{
                          transform: `rotate(${wheelAngle}deg)`,
                          transition: wheelSpinning
                            ? 'transform 3s cubic-bezier(0.14, 0.92, 0.22, 1)'
                            : 'none',
                        }}
                        className="h-full w-full rounded-full shadow-2xl"
                      >
                        <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible">
                          {wheelNames.length === 0 ? (
                            <circle
                              cx="200"
                              cy="200"
                              r="192"
                              fill="#1e293b"
                              stroke="#ffffff"
                              strokeWidth="5"
                            />
                          ) : (
                            wheelNames.map((nm, idx) => {
                              const count = wheelNames.length;
                              const sliceDeg = 360 / count;
                              const startAngle = idx * sliceDeg;
                              const endAngle = startAngle + sliceDeg;
                              const midAngle = startAngle + sliceDeg / 2;
                              const fill = WHEEL_SLICE_COLORS[idx % WHEEL_SLICE_COLORS.length];
                              const textRadius = count > 24 ? 132 : 122;
                              const pos = polarToCartesian(200, 200, textRadius, midAngle);
                              const fontSize =
                                count > 32 ? 10 : count > 18 ? 13 : count > 10 ? 16 : 20;

                              return (
                                <g key={`${nm}-${idx}`}>
                                  <path
                                    d={describeSlicePath(200, 200, 192, startAngle, endAngle)}
                                    fill={fill}
                                    stroke="#060813"
                                    strokeWidth="2.5"
                                  />
                                  <text
                                    x={pos.x}
                                    y={pos.y}
                                    fill="#060813"
                                    fontSize={fontSize}
                                    fontWeight="900"
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    transform={`rotate(${midAngle - 90}, ${pos.x}, ${pos.y})`}
                                  >
                                    {nm.length > 11 ? `${nm.slice(0, 10)}…` : nm}
                                  </text>
                                </g>
                              );
                            })
                          )}
                          <circle
                            cx="200"
                            cy="200"
                            r="192"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="6"
                          />
                        </svg>
                      </div>

                      <div className="pointer-events-none absolute z-10 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-slate-950 text-xl font-black text-white shadow-2xl">
                        AZ
                      </div>
                    </div>

                    <div className="mt-6 rounded-3xl border border-white/15 bg-white/[0.06] px-8 py-4 text-2xl sm:text-4xl font-black text-white">
                      {wheelWinner ? `🎉 الفائز: ${wheelWinner}` : wheelResult}
                    </div>

                    <button
                      type="button"
                      disabled={wheelSpinning}
                      onClick={handleSpinWheel}
                      style={{ backgroundColor: singleGameTone }}
                      className="mt-6 rounded-2xl px-12 py-4 text-2xl font-black text-slate-950 shadow-xl transition hover:scale-[1.04] disabled:opacity-60"
                    >
                      {wheelSpinning ? 'جاري الدوران...' : '🎡 لف العجلة'}
                    </button>
                  </div>
                ) : (
                  <div className="w-full max-w-5xl">
                    <div
                      style={{ color: singleGameTone }}
                      className="mb-4 text-sm sm:text-base font-black"
                    >
                      الدور الحالي: {currentTeamLabel} • {statusNote}
                    </div>

                    <div className="mb-8 rounded-3xl border border-white/15 bg-black/30 px-6 py-8 sm:px-10 sm:py-10">
                      <h2 className="text-3xl sm:text-5xl font-black leading-relaxed text-white">
                        {currentQ.question}
                      </h2>
                    </div>

                    {showHint && currentQ.hint && (
                      <p
                        style={{ color: singleGameTone }}
                        className="mb-6 text-xl sm:text-2xl font-bold"
                      >
                        تلميح: {currentQ.hint}
                      </p>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {displayedOptions.map((opt, idx) => {
                        const assignedIdx =
                          teamMode === 'solo'
                            ? 0
                            : (optionTeamMap[idx] ?? 0) % Math.max(1, teamCount);
                        const teamColor =
                          teamMode === 'solo'
                            ? singleGameTone
                            : teamColors[assignedIdx] || singleGameTone;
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
                            className={`flex flex-col items-center justify-between gap-3 rounded-3xl border-2 px-5 py-6 sm:py-7 text-center transition ${stateRing}`}
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectOption(opt, idx)}
                              className="w-full text-2xl sm:text-3xl font-black text-white"
                            >
                              {idx + 1}. {opt}
                            </button>

                            <div className="flex flex-wrap items-center justify-center gap-2">
                              {teamMode !== 'solo' && (
                                <button
                                  type="button"
                                  onClick={() => cycleOptionTeam(idx)}
                                  style={{
                                    backgroundColor: teamColor,
                                    color: '#060813',
                                  }}
                                  className="rounded-xl px-3.5 py-1 text-xs sm:text-sm font-black"
                                >
                                  {teamLabel} (تبديل)
                                </button>
                              )}
                              {statusTag && (
                                <span className="rounded-full bg-black/40 px-3.5 py-1 text-xs sm:text-sm font-black text-white">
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
                        className={`mt-7 rounded-3xl px-6 py-5 text-center text-2xl sm:text-3xl font-black ${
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
                        className="mt-4 rounded-3xl border px-6 py-5 text-center text-2xl sm:text-3xl font-black text-white"
                      >
                        الإجابة الصحيحة: {currentQ.answer}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-9 flex w-full max-w-5xl flex-wrap items-center justify-center gap-3 pt-4">
                  {!activeGame.isWheel && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShuffleSalt((s) => s + 1)}
                        className="rounded-2xl bg-white/[0.08] px-5 py-3.5 text-lg font-black text-white hover:bg-white/[0.14]"
                      >
                        🔀 خربط الخيارات
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAnswer((v) => !v)}
                        style={{ backgroundColor: singleGameTone }}
                        className="rounded-2xl px-6 py-3.5 text-lg font-black text-slate-950 hover:opacity-95"
                      >
                        {showAnswer ? 'إخفاء الإجابة' : 'كشف الإجابة'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="rounded-2xl bg-white/[0.07] px-6 py-3.5 text-lg font-bold text-white hover:bg-white/[0.12]"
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
                        className="rounded-2xl bg-white/[0.07] px-6 py-3.5 text-lg font-black text-white hover:bg-white/[0.12]"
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
                        className="rounded-2xl px-9 py-4 text-xl sm:text-2xl font-black text-slate-950 hover:opacity-95"
                      >
                        التالي ←
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* العمود الجانبي: الفرق والنقاط */}
              <aside
                style={{
                  backgroundColor: `${config.surfaceColor}f0`,
                  borderColor: `${singleGameTone}2e`,
                }}
                className="flex flex-col justify-between gap-5 rounded-[2rem] border p-6 text-center xl:col-span-4"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h3 className="text-xl font-black text-white">الفرق والنقاط</h3>
                    <button
                      type="button"
                      onClick={resetAllScores}
                      className="rounded-xl bg-white/[0.06] px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
                    >
                      تصفير
                    </button>
                  </div>

                  <div className="mb-4 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTeamMode('solo')}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-black ${
                        teamMode === 'solo'
                          ? 'bg-white text-slate-950'
                          : 'bg-white/[0.05] text-slate-200'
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
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-black ${
                        teamMode === 'two' ? '' : 'bg-white/[0.05] text-slate-200'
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
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-black ${
                        teamMode === 'four' ? '' : 'bg-white/[0.05] text-slate-200'
                      }`}
                    >
                      4 فرق
                    </button>
                  </div>

                  {teamMode === 'solo' ? (
                    <div className="rounded-2xl bg-white/[0.04] p-5">
                      <div className="text-3xl font-black text-white">{soloScore} نقطة</div>
                      <div className="mt-4 flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => addScore(0, 100)}
                          style={{ backgroundColor: singleGameTone }}
                          className="rounded-xl px-5 py-2 text-sm font-black text-slate-950"
                        >
                          +100
                        </button>
                        <button
                          type="button"
                          onClick={() => addScore(0, -50)}
                          className="rounded-xl bg-rose-500/20 px-4 py-2 text-sm font-bold text-rose-200"
                        >
                          -50
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {Array.from({ length: teamCount }).map((_, idx) => {
                        const tColor = teamColors[idx] || singleGameTone;
                        return (
                          <div
                            key={idx}
                            onClick={() => setActiveTeamIdx(idx)}
                            style={{ borderColor: `${tColor}80` }}
                            className={`cursor-pointer rounded-2xl border bg-white/[0.04] p-4 transition ${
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
                              className="mb-2 w-full rounded-xl bg-black/35 px-3 py-1.5 text-center text-sm font-black text-white"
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
                                  className={`h-4 w-4 rounded-full ${
                                    tColor === hex ? 'ring-2 ring-white' : 'opacity-70'
                                  }`}
                                />
                              ))}
                            </div>

                            <div style={{ color: tColor }} className="mb-3 text-2xl font-black">
                              {scores[idx] || 0}
                            </div>

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveTeamIdx(idx);
                                  addScore(idx, 100);
                                }}
                                style={{ backgroundColor: tColor }}
                                className="flex-1 rounded-xl py-1.5 text-xs font-black text-slate-950"
                              >
                                +100
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addScore(idx, -50);
                                }}
                                className="rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-200"
                              >
                                -50
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-white/[0.03] p-4">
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
                </div>
              </aside>
            </div>

            {/* إخفاء خانة إضافة السؤال فقط في عجلة الحظ */}
            {!activeGame.isWheel && (
              <form
                onSubmit={handleAddQuestion}
                style={{
                  backgroundColor: `${config.surfaceColor}f0`,
                  borderColor: `${singleGameTone}2e`,
                }}
                className="w-full rounded-3xl border p-6 text-center"
              >
                <h3 className="mb-4 text-xl font-black text-white">
                  إضافة سؤال إلى «{activeGame.title}»
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <input
                    type="text"
                    placeholder="اكتب السؤال..."
                    value={customQ}
                    onChange={(e) => setCustomQ(e.target.value)}
                    className="rounded-xl bg-white/[0.06] px-4 py-2.5 text-center text-base text-white"
                  />
                  <input
                    type="text"
                    placeholder="الخيارات مفصولة بفاصلة"
                    value={customOpts}
                    onChange={(e) => setCustomOpts(e.target.value)}
                    className="rounded-xl bg-white/[0.06] px-4 py-2.5 text-center text-base text-white"
                  />
                  <input
                    type="text"
                    placeholder="الإجابة الصحيحة"
                    value={customAns}
                    onChange={(e) => setCustomAns(e.target.value)}
                    className="rounded-xl bg-white/[0.06] px-4 py-2.5 text-center text-base text-white"
                  />
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: singleGameTone }}
                  className="mt-4 rounded-xl px-7 py-2.5 text-base font-black text-slate-950 hover:opacity-95"
                >
                  + إضافة وعرض السؤال
                </button>
              </form>
            )}
          </section>
        )}
      </main>
    </div>
  );
}