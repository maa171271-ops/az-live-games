'use client';

import React, { useEffect, useMemo, useState } from 'react';

type WelcomeStep = 'intro' | 'welcome';
type Stage = 'welcome' | 'games' | 'play';
type TeamMode = 'solo' | 'two' | 'four';
type DifficultyLevel = 'سهل' | 'صعب';
type TopicKey =
  | 'cursed'
  | 'islamic'
  | 'celebs'
  | 'riddles'
  | 'numbers'
  | 'general'
  | 'flags';

interface FlagVisual {
  code: string;
  country: string;
  topColor: string;
  midColor: string;
  botColor: string;
  accentLabel: string;
}

interface QuestionItem {
  id: string;
  difficulty: DifficultyLevel;
  question: string;
  options: string[];
  answer: string;
  hint?: string;
  flagVisual?: FlagVisual;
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

const STORAGE_KEY = 'az_gamingz_v19_33x100_easy_hard_nodupe';
const QUESTIONS_PER_GAME = 100;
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

const INITIAL_TEAMS = ['فريق يمين', 'فريق يسار', 'فريق 3', 'فريق 4'];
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

type RawQuestion = Omit<QuestionItem, 'id'>;

const FLAGS_CATALOG: FlagVisual[] = [
  { code: 'SA', country: 'السعودية', topColor: '#15803d', midColor: '#166534', botColor: '#14532d', accentLabel: 'راية خضراء وشهادة التوحيد' },
  { code: 'AE', country: 'الإمارات', topColor: '#16a34a', midColor: '#ffffff', botColor: '#0f172a', accentLabel: 'ألوان العلم الإماراتي' },
  { code: 'QA', country: 'قطر', topColor: '#881337', midColor: '#881337', botColor: '#ffffff', accentLabel: 'عنابي مسنن وأبيض' },
  { code: 'KW', country: 'الكويت', topColor: '#16a34a', midColor: '#ffffff', botColor: '#dc2626', accentLabel: 'أخضر وأبيض وأحمر وأسود' },
  { code: 'EG', country: 'مصر', topColor: '#dc2626', midColor: '#ffffff', botColor: '#0f172a', accentLabel: 'أحمر وأبيض وأسود ونسر ذهبي' },
  { code: 'JO', country: 'الأردن', topColor: '#0f172a', midColor: '#ffffff', botColor: '#16a34a', accentLabel: 'أسود وأبيض وأخضر ومثلث أحمر' },
  { code: 'MA', country: 'المغرب', topColor: '#dc2626', midColor: '#b91c1c', botColor: '#991b1b', accentLabel: 'أحمر ونجمة خماسية خضراء' },
  { code: 'TR', country: 'تركيا', topColor: '#dc2626', midColor: '#dc2626', botColor: '#b91c1c', accentLabel: 'هلال ونجمة بيضاء على أحمر' },
  { code: 'IQ', country: 'العراق', topColor: '#dc2626', midColor: '#ffffff', botColor: '#0f172a', accentLabel: 'أحمر وأبيض وأسود وتكبير خطي' },
  { code: 'SY', country: 'سوريا', topColor: '#dc2626', midColor: '#ffffff', botColor: '#0f172a', accentLabel: 'ألوان الوحدة العربية' },
  { code: 'LB', country: 'لبنان', topColor: '#dc2626', midColor: '#ffffff', botColor: '#dc2626', accentLabel: 'شريطان أحمران وأرزة خضراء' },
  { code: 'TN', country: 'تونس', topColor: '#dc2626', midColor: '#dc2626', botColor: '#b91c1c', accentLabel: 'أحمر ودائرة بيضاء بهلال ونجمة' },
  { code: 'DZ', country: 'الجزائر', topColor: '#16a34a', midColor: '#16a34a', botColor: '#ffffff', accentLabel: 'أخضر وأبيض وهلال ونجمة حمراء' },
  { code: 'OM', country: 'عُمان', topColor: '#ffffff', midColor: '#dc2626', botColor: '#16a34a', accentLabel: 'أبيض وأحمر وأخضر وشعار الخنجر' },
  { code: 'BH', country: 'البحرين', topColor: '#ffffff', midColor: '#dc2626', botColor: '#dc2626', accentLabel: 'أبيض مسنن وأحمر' },
  { code: 'JP', country: 'اليابان', topColor: '#ffffff', midColor: '#ffffff', botColor: '#ffffff', accentLabel: 'قرص أحمر في المنتصف' },
  { code: 'BR', country: 'البرازيل', topColor: '#16a34a', midColor: '#facc15', botColor: '#1d4ed8', accentLabel: 'أخضر ومعين أصفر ودائرة زرقاء' },
  { code: 'FR', country: 'فرنسا', topColor: '#1d4ed8', midColor: '#ffffff', botColor: '#dc2626', accentLabel: 'أزرق وأبيض وأحمر' },
  { code: 'DE', country: 'ألمانيا', topColor: '#0f172a', midColor: '#dc2626', botColor: '#facc15', accentLabel: 'أسود وأحمر وذهبي' },
  { code: 'IT', country: 'إيطاليا', topColor: '#16a34a', midColor: '#ffffff', botColor: '#dc2626', accentLabel: 'أخضر وأبيض وأحمر' },
  { code: 'ES', country: 'إسبانيا', topColor: '#dc2626', midColor: '#facc15', botColor: '#dc2626', accentLabel: 'أحمر وأصفر وشعار ملكي' },
  { code: 'GB', country: 'بريطانيا', topColor: '#1e3a8a', midColor: '#dc2626', botColor: '#1e3a8a', accentLabel: 'تقاطع أزرق وأحمر وأبيض' },
  { code: 'CA', country: 'كندا', topColor: '#dc2626', midColor: '#ffffff', botColor: '#dc2626', accentLabel: 'أحمر وأبيض وورقة القيقب' },
  { code: 'KR', country: 'كوريا الجنوبية', topColor: '#ffffff', midColor: '#ffffff', botColor: '#ffffff', accentLabel: 'رمز الين واليانغ الأحمر والأزرق' },
  { code: 'AR', country: 'الأرجنتين', topColor: '#38bdf8', midColor: '#ffffff', botColor: '#38bdf8', accentLabel: 'أزرق سماوي وأبيض وشمس ذهبية' },
];

const CURSED_BOX_QS: RawQuestion[] = [
  {
    difficulty: 'سهل',
    question: 'أمامك 3 صناديق: صندوق ذهبي (+150)، صندوق فضي (+100)، وصندوق غامض (خصم -50). أي صندوق تختار في الجولة الأولى؟',
    options: ['الصندوق الذهبي الملكي', 'الصندوق الفضي اللامع', 'الصندوق الغامض', 'أفتح الصندوقين معاً'],
    answer: 'الصندوق الذهبي الملكي',
    hint: 'الذهب الملكي يمنح أعلى نقاط آمنة',
  },
  {
    difficulty: 'سهل',
    question: 'في لغز الصندوق الغامض: صندوق كُتب عليه «الكنز هنا» وصندوق كُتب عليه «الصندوق الآخر غامض». أيهما يحمل المكافأة الآمنة؟',
    options: ['الصندوق الذي يحمل عبارة الكنز هنا', 'الصندوق الذي يحمل عبارة الآخر غامض', 'كلاهما غامض بالكامل', 'لا يوجد كنز في أي منهما'],
    answer: 'الصندوق الذي يحمل عبارة الكنز هنا',
    hint: 'اقرأ العبارة المباشرة بوضوح',
  },
  {
    difficulty: 'صعب',
    question: 'إذا ظهر لك «ختم المفاجأة» في الصندوق الثالث، ما أفضل خطوة تكتيكية لفريقك؟',
    options: ['نقل النقاط للفريق الآمن ثم كسر الختم', 'فتح أربعة صناديق دفعة واحدة', 'تصفير النقاط عمداً', 'تجاهل الخيارات نهائياً'],
    answer: 'نقل النقاط للفريق الآمن ثم كسر الختم',
    hint: 'حافظ على رصيدك قبل المجازفة',
  },
  {
    difficulty: 'سهل',
    question: 'صندوق مغلق يصدر صوت رنين فضي خفيف، بينما صندوق آخر يخرج منه دخان بنفسجي. أيهما يرمز للمفاجأة؟',
    options: ['الصندوق ذو الرنين الفضي', 'الصندوق ذو الدخان البنفسجي', 'كلاهما فارغ', 'الصندوق الخشبي القديم'],
    answer: 'الصندوق ذو الرنين الفضي',
    hint: 'الرنين الفضي علامة على المفاجأة اللامعة',
  },
  {
    difficulty: 'سهل',
    question: 'في تحدي «المفتاح المفقود»: لديك 4 مفاتيح (أزرق، ذهبي، فضي، رمادي) والصندوق محاط بإطار ذهبي. أي مفتاح يطابقه؟',
    options: ['المفتاح الذهبي', 'المفتاح الأزرق', 'المفتاح الفضي', 'المفتاح الرمادي'],
    answer: 'المفتاح الذهبي',
    hint: 'اللون الذهبي يطابق الإطار الذهبي',
  },
  {
    difficulty: 'صعب',
    question: 'إذا كان الصندوق يضاعف النقاط إذا فتحته في الجولة الثانية، فما قيمة 100 نقطة بعد المضاعفة؟',
    options: ['200 نقطة', '150 نقطة', '250 نقطة', '300 نقطة'],
    answer: '200 نقطة',
    hint: 'المضاعفة تعني الضرب في 2',
  },
  {
    difficulty: 'صعب',
    question: 'صندوق عليه قفل مزدوج ومفتاح واحد فقط متاح، كيف تتصرف بحكمة؟',
    options: ['أختبر القفل الأول أولاً', 'أكسر الصندوق بقوة', 'أتركه للفريق المنافس', 'أبدله بصندوق فارغ'],
    answer: 'أختبر القفل الأول أولاً',
    hint: 'الخطوات المنظمة تحفظ النقاط',
  },
  {
    difficulty: 'صعب',
    question: 'صندوق يظهر داخله رقم 300 ومؤشر خطر 20%، ما القرار الأفضل عند التقدم بفارق مريح؟',
    options: ['فتح الصندوق بحذر', 'الانسحاب من الجولة', 'مضاعفة الخطر بلا سبب', 'تغيير الفريق'],
    answer: 'فتح الصندوق بحذر',
    hint: 'احتمال النجاح أعلى بكثير من الخطر',
  },
  {
    difficulty: 'سهل',
    question: 'ما معنى «بطاقة الحماية» في تحدي الصناديق؟',
    options: ['تمنع خصم النقاط في محاولة واحدة', 'تزيد النقاط ألف ضعف', 'تنهي اللعبة فوراً', 'تحذف جميع الخيارات'],
    answer: 'تمنع خصم النقاط في محاولة واحدة',
    hint: 'وظيفتها حماية رصيد الفريق',
  },
  {
    difficulty: 'سهل',
    question: 'إذا كان الصندوق الأول يحتوي على 75 نقطة والثاني على 125 نقطة، فما مجموعهما؟',
    options: ['200 نقطة', '190 نقطة', '210 نقطة', '180 نقطة'],
    answer: '200 نقطة',
    hint: '75 + 125 = 200',
  },
];

const ISLAMIC_BANK: RawQuestion[] = [
  {
    difficulty: 'سهل',
    question: 'ما هي أطول سورة في القرآن الكريم؟',
    options: ['سورة البقرة', 'سورة آل عمران', 'سورة النساء', 'سورة المائدة'],
    answer: 'سورة البقرة',
    hint: 'تقع في بداية المصحف الشريف',
  },
  {
    difficulty: 'سهل',
    question: 'ما هي أقصر سورة في القرآن الكريم؟',
    options: ['سورة الكوثر', 'سورة الإخلاص', 'سورة الفلق', 'سورة الناس'],
    answer: 'سورة الكوثر',
    hint: 'تتكون من ثلاث آيات فقط',
  },
  {
    difficulty: 'سهل',
    question: 'من هو الصحابي الذي لُقّب بـ «سيف الله المسلول»؟',
    options: ['خالد بن الوليد', 'عمر بن الخطاب', 'علي بن أبي طالب', 'سعد بن أبي وقاص'],
    answer: 'خالد بن الوليد',
    hint: 'قائد عسكري بارز في عهد النبوة والخلافة',
  },
  {
    difficulty: 'سهل',
    question: 'كم عدد أركان الإسلام؟',
    options: ['5 أركان', '4 أركان', '6 أركان', '7 أركان'],
    answer: '5 أركان',
    hint: 'تبدأ بالشهادتين وتنتهي بالحج لمن استطاع',
  },
  {
    difficulty: 'سهل',
    question: 'في أي شهر هجري أُنزل القرآن الكريم؟',
    options: ['شهر رمضان', 'شهر شوال', 'شهر رجب', 'شهر محرم'],
    answer: 'شهر رمضان',
    hint: 'شهر الصيام والقيام',
  },
  {
    difficulty: 'سهل',
    question: 'ما هي السورة التي تُسمى «قلب القرآن»؟',
    options: ['سورة يس', 'سورة الملك', 'سورة الرحمن', 'سورة الكهف'],
    answer: 'سورة يس',
    hint: 'تبدأ بحرفي ياء وسين',
  },
  {
    difficulty: 'صعب',
    question: 'كم عدد السور المكية في القرآن الكريم بحسب الترتيب المشهور؟',
    options: ['86 سورة', '90 سورة', '78 سورة', '94 سورة'],
    answer: '86 سورة',
    hint: 'أغلب سور القرآن نزلت في مكة',
  },
  {
    difficulty: 'صعب',
    question: 'من هو الصحابي الذي لُقّب بـ «ذي النورين»؟',
    options: ['عثمان بن عفان', 'علي بن أبي طالب', 'الزبير بن العوام', 'طلحة بن عبيد الله'],
    answer: 'عثمان بن عفان',
    hint: 'تزوج ابنتي النبي ﷺ رقية وأم كلثوم',
  },
  {
    difficulty: 'صعب',
    question: 'ما هي السورة التي تخلو من حرف الميم؟',
    options: ['سورة الكوثر', 'سورة الإخلاص', 'سورة الفلق', 'سورة المسد'],
    answer: 'سورة الكوثر',
    hint: 'أقصر سور القرآن الكريم',
  },
  {
    difficulty: 'صعب',
    question: 'في أي سنة هجرية فُرض صيام رمضان؟',
    options: ['السنة الثانية للهجرة', 'السنة الأولى للهجرة', 'السنة الثالثة للهجرة', 'السنة الرابعة للهجرة'],
    answer: 'السنة الثانية للهجرة',
    hint: 'نفس السنة التي وقعت فيها غزوة بدر الكبرى',
  },
];

const CELEBS_BANK: RawQuestion[] = [
  {
    difficulty: 'سهل',
    question: 'ما هو اللقب الفني الشهير للفنان عادل إمام؟',
    options: ['الزعيم', 'الإمبراطور', 'الفتى الأسمر', 'الأستاذ'],
    answer: 'الزعيم',
    hint: 'ارتبط بالعديد من المسرحيات والأفلام الكوميدية الشهيرة',
  },
  {
    difficulty: 'سهل',
    question: 'من هي المطربة التي عُرفت بلقب «كوكب الشرق»؟',
    options: ['أم كلثوم', 'فيروز', 'صباح', 'وردة الجزائرية'],
    answer: 'أم كلثوم',
    hint: 'من أبرز رموز الغناء العربي الكلاسيكي',
  },
  {
    difficulty: 'سهل',
    question: 'من هو اللاعب العربي الملقب بـ «الفخر العربي» في الدوري الإنجليزي؟',
    options: ['محمد صلاح', 'رياض محرز', 'أشرف حكيمي', 'سالم الدوسري'],
    answer: 'محمد صلاح',
    hint: 'تألق بقميص ليفربول وحقق بطولات كبرى',
  },
  {
    difficulty: 'سهل',
    question: 'من هي المطربة اللبنانية الملقبة بـ «جارة القمر»؟',
    options: ['فيروز', 'نانسي عجرم', 'إليسا', 'كارول سماحة'],
    answer: 'فيروز',
    hint: 'لها أغانٍ صباحية خالدة في المكتبة العربية',
  },
  {
    difficulty: 'سهل',
    question: 'ما هو اللقب الشهير للنجم الأرجنتيني ليونيل ميسي؟',
    options: ['البرغوث', 'الظاهرة', 'القيصر', 'الماتادور'],
    answer: 'البرغوث',
    hint: 'اشتهر بمهاراته السريعة ومراوغاته الدقيقة',
  },
  {
    difficulty: 'صعب',
    question: 'ما هو اللقب المعروف به النجم البرازيلي رونالدو نازاريو؟',
    options: ['الظاهرة', 'الجوهرة السوداء', 'الملك', 'الرسام'],
    answer: 'الظاهرة',
    hint: 'تألق مع منتخب البرازيل وكبرى الأندية الأوروبية',
  },
  {
    difficulty: 'صعب',
    question: 'من هو اللاعب البرازيلي الملقب بـ «الجوهرة السوداء»؟',
    options: ['بيليه', 'نيمار', 'رونالدينيو', 'كاكا'],
    answer: 'بيليه',
    hint: 'توج بكأس العالم ثلاث مرات مع البرازيل',
  },
  {
    difficulty: 'صعب',
    question: 'ما هو اللقب الشهير للأسطورة الألمانية فرانز بيكنباور؟',
    options: ['القيصر', 'العنكبوت', 'الذئب', 'الساحر'],
    answer: 'القيصر',
    hint: 'من أشهر المدافعين في تاريخ كرة القدم',
  },
  {
    difficulty: 'صعب',
    question: 'من هو الفنان المصري الملقب بـ «الفتى الأسمر»؟',
    options: ['أحمد زكي', 'رشدي أباظة', 'فريد شوقي', 'محمود ياسين'],
    answer: 'أحمد زكي',
    hint: 'قدم أدواراً سينمائية خالدة ومتنوعة',
  },
  {
    difficulty: 'صعب',
    question: 'من هو الممثل المصري الملقب بـ «وحش الشاشة»؟',
    options: ['فريد شوقي', 'حسين فهمي', 'نور الشريف', 'عادل أدهم'],
    answer: 'فريد شوقي',
    hint: 'اشتهر بأفلام الأكشن والدراما القوية',
  },
];

const RIDDLES_BANK: RawQuestion[] = [
  {
    difficulty: 'سهل',
    question: 'ما هو الشيء الذي يكتب ولا يقرأ؟',
    options: ['القلم', 'الكتاب', 'الدفتر', 'السبورة'],
    answer: 'القلم',
    hint: 'نستخدمه للكتابة بالحبر أو الرصاص',
  },
  {
    difficulty: 'سهل',
    question: 'شيء له أسنان ولا يعض، فما هو؟',
    options: ['المشط', 'المنشار', 'المفتاح', 'المقص'],
    answer: 'المشط',
    hint: 'نستخدمه لتصفيف الشعر',
  },
  {
    difficulty: 'سهل',
    question: 'ما هو الشيء الذي كلما زاد نقص؟',
    options: ['العمر', 'الماء', 'الرصيد', 'الظل'],
    answer: 'العمر',
    hint: 'يمضي مع مرور السنوات',
  },
  {
    difficulty: 'سهل',
    question: 'ما هو البيت الذي ليس فيه أبواب ولا نوافذ؟',
    options: ['بيت الشعر', 'بيت النمل', 'بيت العنكبوت', 'بيت الطير'],
    answer: 'بيت الشعر',
    hint: 'يُقال في الأدب والبلاغة',
  },
  {
    difficulty: 'سهل',
    question: 'ما هو الشيء الذي يمشي بلا أرجل ويدخل الأذنين بلا استئذان؟',
    options: ['الصوت', 'الهواء', 'الضوء', 'الخيال'],
    answer: 'الصوت',
    hint: 'نسمعه ولا نراه',
  },
  {
    difficulty: 'صعب',
    question: 'له رقبة وليس له رأس، فما هو؟',
    options: ['الزجاجة', 'القميص', 'السلم', 'الكوب'],
    answer: 'الزجاجة',
    hint: 'نضع فيها السوائل أو الماء',
  },
  {
    difficulty: 'صعب',
    question: 'ما هو الشيء الذي له عين ولا يرى؟',
    options: ['الإبرة', 'الساعة', 'المرآة', 'النافذة'],
    answer: 'الإبرة',
    hint: 'تُستخدم في الخياطة',
  },
  {
    difficulty: 'صعب',
    question: 'ما هو الشيء الذي يبدأ بحرف الميم وينتهي بحرف الميم وهو في السماء؟',
    options: ['نجم', 'قمر', 'غيم', 'برق'],
    answer: 'قمر',
    hint: 'يضيء في الليل',
  },
  {
    difficulty: 'صعب',
    question: 'شيء كلما أخذت منه كبر، فما هو؟',
    options: ['الحفرة', 'البالون', 'النار', 'الجبل'],
    answer: 'الحفرة',
    hint: 'كلما حفرت أكثر زاد حجمها',
  },
  {
    difficulty: 'صعب',
    question: 'ما هو الشهر الميلادي الذي إذا حذفت أول حرف منه أصبح فاكهة؟',
    options: ['تموز', 'مارس', 'أبريل', 'يونيو'],
    answer: 'تموز',
    hint: 'احذف حرف التاء من تموز',
  },
];

const NUMBERS_BANK: RawQuestion[] = [
  {
    difficulty: 'سهل',
    question: 'ما هو ناتج (15 × 4) + 10؟',
    options: ['70', '60', '75', '80'],
    answer: '70',
    hint: '15 × 4 يساوي 60 ثم أضف 10',
  },
  {
    difficulty: 'سهل',
    question: 'ما هو الرقم التالي في المتتابعة: 5، 10، 20، 40، ...؟',
    options: ['80', '60', '50', '100'],
    answer: '80',
    hint: 'نضرب كل عدد في 2',
  },
  {
    difficulty: 'سهل',
    question: 'كم دقيقة في ثلاث ساعات؟',
    options: ['180 دقيقة', '120 دقيقة', '150 دقيقة', '240 دقيقة'],
    answer: '180 دقيقة',
    hint: 'الساعة الواحدة تساوي 60 دقيقة',
  },
  {
    difficulty: 'سهل',
    question: 'إذا كان معك 500 نقطة وأعطيت فريقاً 175 نقطة، كم يتبقى معك؟',
    options: ['325 نقطة', '375 نقطة', '275 نقطة', '350 نقطة'],
    answer: '325 نقطة',
    hint: 'اطرح 175 من 500',
  },
  {
    difficulty: 'سهل',
    question: 'ما هو ناتج 12 × 12؟',
    options: ['144', '124', '132', '156'],
    answer: '144',
    hint: '12 ضرب 10 يساوي 120 ثم أضف 24',
  },
  {
    difficulty: 'صعب',
    question: 'معدل حسابي: إذا أنجز فريق 24 نقطة في الساعة الأولى و36 نقطة في الساعة الثانية، فما المعدل بالساعة؟',
    options: ['30 نقطة/ساعة', '28 نقطة/ساعة', '32 نقطة/ساعة', '35 نقطة/ساعة'],
    answer: '30 نقطة/ساعة',
    hint: 'المجموع 60 مقسوماً على ساعتين يساوي 30',
  },
  {
    difficulty: 'صعب',
    question: 'معدل سرعة: سيارة تقطع 180 كم خلال 3 ساعات، ما معدل سرعتها في الساعة الواحدة؟',
    options: ['60 كم/ساعة', '55 كم/ساعة', '65 كم/ساعة', '70 كم/ساعة'],
    answer: '60 كم/ساعة',
    hint: 'اقسم 180 على 3',
  },
  {
    difficulty: 'صعب',
    question: 'معدل إنتاج: مصنع ينتج 450 قطعة في 5 أيام بمعدل ثابت، كم ينتج في اليوم الواحد؟',
    options: ['90 قطعة/يوم', '80 قطعة/يوم', '95 قطعة/يوم', '100 قطعة/يوم'],
    answer: '90 قطعة/يوم',
    hint: 'اقسم 450 على 5',
  },
  {
    difficulty: 'صعب',
    question: 'معدل حسابي: ما متوسط الأعداد 15 و25 و35؟',
    options: ['25', '20', '30', '28'],
    answer: '25',
    hint: 'المجموع 75 مقسوماً على 3 يساوي 25',
  },
  {
    difficulty: 'صعب',
    question: 'معدل زيادة: إذا ارتفع المعدل من 40 إلى 60 ثم أضفنا 20، فما المجموع الكلي؟',
    options: ['120', '100', '110', '130'],
    answer: '120',
    hint: '40 + 60 + 20 = 120',
  },
];

const GENERAL_BANK: RawQuestion[] = [
  {
    difficulty: 'سهل',
    question: 'ما هي أكبر قارة في العالم من حيث المساحة؟',
    options: ['آسيا', 'إفريقيا', 'أوروبا', 'أمريكا الشمالية'],
    answer: 'آسيا',
    hint: 'تضم أكبر دول العالم مساحة وسكاناً',
  },
  {
    difficulty: 'سهل',
    question: 'ما هو أسرع حيوان بري؟',
    options: ['الفهد', 'الحصان', 'الغزال', 'الأسد'],
    answer: 'الفهد',
    hint: 'يُعرف بسرعته الخاطفة في الانطلاق',
  },
  {
    difficulty: 'سهل',
    question: 'كم عدد أيام السنة الكبيسة؟',
    options: ['366 يوماً', '365 يوماً', '364 يوماً', '360 يوماً'],
    answer: '366 يوماً',
    hint: 'يزيد فيها شهر فبراير يوماً واحداً',
  },
  {
    difficulty: 'سهل',
    question: 'ما هي عاصمة المملكة العربية السعودية؟',
    options: ['الرياض', 'جدة', 'مكة المكرمة', 'الدمام'],
    answer: 'الرياض',
    hint: 'تقع في قلب نجد وسط المملكة',
  },
  {
    difficulty: 'سهل',
    question: 'ما هو أطول نهر في العالم؟',
    options: ['نهر النيل', 'نهر الأمازون', 'نهر الفرات', 'نهر الدانوب'],
    answer: 'نهر النيل',
    hint: 'يجري في شمال شرق قارة إفريقيا',
  },
  {
    difficulty: 'صعب',
    question: 'ما هو أصغر كوكب في المجموعة الشمسية؟',
    options: ['عطارد', 'المريخ', 'بلوتو', 'الزهرة'],
    answer: 'عطارد',
    hint: 'الأقرب إلى الشمس',
  },
  {
    difficulty: 'صعب',
    question: 'ما هي أعمق نقطة في محيطات الأرض؟',
    options: ['خندق ماريانا', 'خندق جاوة', 'خندق بورتوريكو', 'خندق تونغا'],
    answer: 'خندق ماريانا',
    hint: 'يقع في المحيط الهادئ',
  },
  {
    difficulty: 'صعب',
    question: 'ما هو العنصر الكيميائي الذي رمزه AU في الجدول الدوري؟',
    options: ['الذهب', 'الفضة', 'الألومنيوم', 'النحاس'],
    answer: 'الذهب',
    hint: 'معدن نفيس أصفر اللون',
  },
  {
    difficulty: 'صعب',
    question: 'كم عدد العظام في جسم الإنسان البالغ تقريباً؟',
    options: ['206 عظمة', '196 عظمة', '216 عظمة', '186 عظمة'],
    answer: '206 عظمة',
    hint: 'أكثر من مئتي عظمة بقليل',
  },
  {
    difficulty: 'صعب',
    question: 'ما هي الدولة التي تمتلك أكبر عدد من الجزر في العالم؟',
    options: ['السويد', 'إندونيسيا', 'الفلبين', 'النرويج'],
    answer: 'السويد',
    hint: 'تقع في شمال أوروبا',
  },
];

const GAMES: GameItem[] = [
  { id: 'g-1', title: 'عجلة الحظ', category: 'حظ وملكية', topic: 'cursed', badge: '1 / 33', reward: '+100 نقطة', description: 'عجلة حظ تدور بأسماء المشاركين حتى 50 اسماً وتختار الفائز.', isWheel: true },
  { id: 'g-2', title: 'الصندوق الغامض', category: 'حظ وملكية', topic: 'cursed', badge: '2 / 33', reward: '+150 نقطة', description: 'تحدي الصناديق والمفاجآت والرهانات.' },
  { id: 'g-3', title: 'أسرع إجابة', category: 'ثقافة', topic: 'general', badge: '3 / 33', reward: '+100 نقطة', description: 'سرعة بديهة وأسئلة ثقافية متنوعة للبث.' },
  { id: 'g-4', title: 'أسئلة إسلامية', category: 'إسلاميات', topic: 'islamic', badge: '4 / 33', reward: '+100 نقطة', description: 'أسئلة إسلامية متنوعة من القرآن والسيرة والصحابة.' },
  { id: 'g-5', title: 'تحدي المشاهير', category: 'مشاهير', topic: 'celebs', badge: '5 / 33', reward: '+100 نقطة', description: 'ألغاز وألقاب وأعمال أشهر النجوم والشخصيات.' },
  { id: 'g-6', title: 'ألغاز ذكية', category: 'ألغاز', topic: 'riddles', badge: '6 / 33', reward: '+100 نقطة', description: 'ألغاز تفكير وذكاء تحرك الحماس في الجولة.' },
  { id: 'g-7', title: 'تحدي الأرقام', category: 'أرقام ومعدلات', topic: 'numbers', badge: '7 / 33', reward: '+100 نقطة', description: 'مسائل حسابية ومعدلات رياضية وسرعة أرقام.' },
  { id: 'g-8', title: 'تحدي الاختيارات', category: 'ثقافة', topic: 'general', badge: '8 / 33', reward: '+100 نقطة', description: 'أربعة خيارات واضحة لاختبار سرعة الحسم.' },
  { id: 'g-9', title: 'خمن الرقم', category: 'أرقام ومعدلات', topic: 'numbers', badge: '9 / 33', reward: '+100 نقطة', description: 'تحديات أرقام ومعدلات وتقديرات ذهنية سريعة.' },
  { id: 'g-10', title: '4 فرق', category: 'حظ وملكية', topic: 'cursed', badge: '10 / 33', reward: '+100 نقطة', description: 'منافسة مفتوحة بين 4 فرق ببطاقات وحظ.' },
  { id: 'g-11', title: 'فريقين', category: 'ثقافة', topic: 'general', badge: '11 / 33', reward: '+100 نقطة', description: 'مواجهة مباشرة بين فريقين في جولات متتالية.' },
  { id: 'g-12', title: 'معلومات عامة', category: 'ثقافة', topic: 'general', badge: '12 / 33', reward: '+100 نقطة', description: 'جغرافيا وعلوم وطبيعة وعواصم العالم.' },
  { id: 'g-13', title: 'صح أو خطأ', category: 'ثقافة', topic: 'general', badge: '13 / 33', reward: '+100 نقطة', description: 'حسم سريع بين الخيارات بدقة وتركيز.' },
  { id: 'g-14', title: 'من هو؟', category: 'مشاهير', topic: 'celebs', badge: '14 / 33', reward: '+100 نقطة', description: 'تعرّف على الشخصية من خلال اللقب أو الإنجاز.' },
  { id: 'g-15', title: 'فوازير سريعة', category: 'ألغاز', topic: 'riddles', badge: '15 / 33', reward: '+100 نقطة', description: 'فوازير خفيفة وسريعة لا تحتاج وقتاً طويلاً.' },
  { id: 'g-16', title: 'سؤال وجواب', category: 'ثقافة', topic: 'general', badge: '16 / 33', reward: '+100 نقطة', description: 'أسئلة تفاعلية مباشرة للجمهور والمشاركين.' },
  { id: 'g-17', title: 'تحدي الكلمات', category: 'ألغاز', topic: 'riddles', badge: '17 / 33', reward: '+100 نقطة', description: 'ألغاز لغوية وحروف وملاحظة دقيقة.' },
  { id: 'g-18', title: 'المليون نقطة', category: 'حظ وملكية', topic: 'cursed', badge: '18 / 33', reward: '+200 نقطة', description: 'صناديق ومضاعفات ونقاط كبرى للمتصدرين.' },
  { id: 'g-19', title: 'جولة الأبطال', category: 'أرقام ومعدلات', topic: 'numbers', badge: '19 / 33', reward: '+100 نقطة', description: 'معدلات حسابية وسرعة أرقام للأبطال.' },
  { id: 'g-20', title: 'تحدي العباقرة', category: 'ألغاز', topic: 'riddles', badge: '20 / 33', reward: '+100 نقطة', description: 'ألغاز أعمق لمحبي التحدي الذهني.' },
  { id: 'g-21', title: 'أسرع تعليق', category: 'مشاهير', topic: 'celebs', badge: '21 / 33', reward: '+100 نقطة', description: 'أسئلة سريعة عن النجوم والرياضة والفن.' },
  { id: 'g-22', title: 'أسئلة السيرة', category: 'إسلاميات', topic: 'islamic', badge: '22 / 33', reward: '+100 نقطة', description: 'محطات ومواقف من السيرة النبوية الشريفة.' },
  { id: 'g-23', title: 'نجوم الشاشة', category: 'مشاهير', topic: 'celebs', badge: '23 / 33', reward: '+100 نقطة', description: 'ألقاب وبصمات أشهر نجوم الشاشة.' },
  { id: 'g-24', title: 'شفرة الغموض', category: 'ألغاز', topic: 'riddles', badge: '24 / 33', reward: '+100 نقطة', description: 'فك الألغاز والرموز الذكية خطوة بخطوة.' },
  { id: 'g-25', title: 'سباق الحساب', category: 'أرقام ومعدلات', topic: 'numbers', badge: '25 / 33', reward: '+100 نقطة', description: 'معدلات وعمليات حسابية سريعة أمام الجمهور.' },
  { id: 'g-26', title: 'الاختيار الذكي', category: 'ثقافة', topic: 'general', badge: '26 / 33', reward: '+100 نقطة', description: 'أسئلة متنوعة تحتاج تركيزاً قبل الاختيار.' },
  { id: 'g-27', title: 'صندوق المفاجآت', category: 'حظ وملكية', topic: 'cursed', badge: '27 / 33', reward: '+100 نقطة', description: 'مفاجآت الصناديق وتبديل الحظ في البث.' },
  { id: 'g-28', title: 'ديربي الفرق', category: 'أرقام ومعدلات', topic: 'numbers', badge: '28 / 33', reward: '+100 نقطة', description: 'تحديات أرقام ومعدلات حماسية بين الفرق.' },
  { id: 'g-29', title: 'عواصم وبلدان', category: 'ثقافة', topic: 'general', badge: '29 / 33', reward: '+100 نقطة', description: 'اختبر معلوماتك في العواصم والمعالم العالمية.' },
  { id: 'g-30', title: 'نبض التفاعل', category: 'مشاهير', topic: 'celebs', badge: '30 / 33', reward: '+100 نقطة', description: 'أسئلة سريعة وممتعة عن أبرز الشخصيات.' },
  { id: 'g-31', title: 'معلومات دينية', category: 'إسلاميات', topic: 'islamic', badge: '31 / 33', reward: '+100 نقطة', description: 'أسئلة دينية مفيدة في أجواء هادئة ومرتبة.' },
  { id: 'g-32', title: 'ختام التحدي', category: 'حظ وملكية', topic: 'cursed', badge: '32 / 33', reward: '+200 نقطة', description: 'جولة الختام وصناديق الحسم الكبرى.' },
  { id: 'g-33', title: 'أعلام', category: 'أعلام', topic: 'flags', badge: '33 / 33', reward: '+150 نقطة', description: 'تظهر صورة العلم ورموزه وتخمن اسم الدولة.' },
];

function getBaseBankForTopic(topic: TopicKey): RawQuestion[] {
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
    case 'flags':
    case 'general':
    default:
      return GENERAL_BANK;
  }
}

function build100QuestionsForGame(game: GameItem, gameIdx: number): QuestionItem[] {
  const result: QuestionItem[] = [];
  const base = getBaseBankForTopic(game.topic);

  for (let i = 0; i < QUESTIONS_PER_GAME; i++) {
    const difficulty: DifficultyLevel = i % 2 === 0 ? 'سهل' : 'صعب';

    if (game.topic === 'flags') {
      const flag = FLAGS_CATALOG[i % FLAGS_CATALOG.length];
      const distractors = FLAGS_CATALOG.filter((item) => item.country !== flag.country);
      const opts = [
        flag.country,
        distractors[(i * 3 + 1) % distractors.length].country,
        distractors[(i * 5 + 2) % distractors.length].country,
        distractors[(i * 7 + 4) % distractors.length].country,
      ];
      result.push({
        id: `${game.id}-q-${i + 1}`,
        difficulty: i < 12 ? 'سهل' : 'صعب',
        question: `علم أي دولة يظهر أمامك الآن؟`,
        options: opts,
        answer: flag.country,
        hint: flag.accentLabel,
        flagVisual: flag,
      });
      continue;
    }

    if (game.topic === 'numbers') {
      const a = 6 + ((gameIdx * 3 + i * 2) % 24);
      const b = 4 + ((gameIdx * 5 + i * 3) % 19);
      const rateHours = 2 + (i % 6);

      if (difficulty === 'سهل') {
        const sumAns = a + b;
        result.push({
          id: `${game.id}-q-${i + 1}`,
          difficulty: 'سهل',
          question: `ما ناتج الجمع المباشر: ${a} + ${b}؟`,
          options: [`${sumAns}`, `${sumAns + 5}`, `${Math.max(1, sumAns - 4)}`, `${sumAns + 9}`],
          answer: `${sumAns}`,
          hint: `اجمع ${a} مع ${b}`,
        });
      } else {
        const rateAns = Math.round(((a * rateHours) + b) / rateHours);
        const totalVal = a * rateHours + b;
        result.push({
          id: `${game.id}-q-${i + 1}`,
          difficulty: 'صعب',
          question: `معدل حسابي: إذا كان المجموع ${totalVal} موزّعاً على ${rateHours} ساعات مع إضافة ${b}، فاحسب المعدل بدقة؟`,
          options: [`${rateAns}`, `${rateAns + 6}`, `${Math.max(1, rateAns - 5)}`, `${rateAns + 11}`],
          answer: `${rateAns}`,
          hint: `احسب المعدل من خلال القسمة على ${rateHours}`,
        });
      }
      continue;
    }

    const src = base[i % base.length];
    const variantNum = Math.floor(i / base.length) + 1;
    const questionText =
      variantNum === 1
        ? src.question
        : `${src.question} (نسخة ${variantNum})`;

    result.push({
      id: `${game.id}-q-${i + 1}`,
      difficulty,
      question: questionText,
      options: [...src.options],
      answer: src.answer,
      hint: src.hint,
    });
  }

  return result;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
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
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [customDeltaInput, setCustomDeltaInput] = useState<string[]>(['100', '100', '100', '100']);
  const [soloScore, setSoloScore] = useState<number>(0);

  const [seenQuestionIdsByGame, setSeenQuestionIdsByGame] = useState<Record<string, string[]>>({});
  const [shuffledDeck, setShuffledDeck] = useState<QuestionItem[]>([]);
  const [qIndex, setQIndex] = useState<number>(0);
  const [optionSeed, setOptionSeed] = useState<number>(() => Math.floor(Math.random() * 100000));
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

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
        if (parsed.seenQuestionIdsByGame && typeof parsed.seenQuestionIdsByGame === 'object') {
          setSeenQuestionIdsByGame(parsed.seenQuestionIdsByGame);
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
        JSON.stringify({
          config,
          teamNames,
          teamColors,
          scores,
          soloScore,
          wheelNames,
          seenQuestionIdsByGame,
        })
      );
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, [config, teamNames, teamColors, scores, soloScore, wheelNames, seenQuestionIdsByGame]);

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

  const fullGameQuestions = useMemo(() => {
    const built = build100QuestionsForGame(activeGame, gameNumber);
    return [...built, ...(addedQs[activeGame.id] || [])];
  }, [activeGame, gameNumber, addedQs]);

  const buildFreshShuffledDeck = (
    gameId: string,
    pool: QuestionItem[],
    seenMap: Record<string, string[]>
  ): { deck: QuestionItem[]; nextSeen: Record<string, string[]> } => {
    const seenSet = new Set(seenMap[gameId] || []);
    let unseen = pool.filter((q) => !seenSet.has(q.id));
    let updatedSeenIds = seenMap[gameId] || [];

    if (unseen.length === 0) {
      unseen = [...pool];
      updatedSeenIds = [];
    }

    const shuffled = shuffleArray(unseen);
    const firstId = shuffled[0]?.id;
    const mergedSeen = firstId
      ? Array.from(new Set([...updatedSeenIds, firstId]))
      : updatedSeenIds;

    return {
      deck: shuffled,
      nextSeen: {
        ...seenMap,
        [gameId]: mergedSeen,
      },
    };
  };

  useEffect(() => {
    const { deck, nextSeen } = buildFreshShuffledDeck(
      activeGame.id,
      fullGameQuestions,
      seenQuestionIdsByGame
    );
    setShuffledDeck(deck);
    setSeenQuestionIdsByGame(nextSeen);
    setQIndex(0);
    setOptionSeed(Math.floor(Math.random() * 100000));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGame.id]);

  const questionsList = shuffledDeck.length > 0 ? shuffledDeck : fullGameQuestions;
  const currentQ = questionsList[qIndex % questionsList.length] || questionsList[0];

  const markQuestionSeen = (gameId: string, qId: string) => {
    setSeenQuestionIdsByGame((prev) => {
      const existing = prev[gameId] || [];
      if (existing.includes(qId)) return prev;
      return {
        ...prev,
        [gameId]: [...existing, qId],
      };
    });
  };

  const reshuffleGameQuestions = () => {
    const fresh = shuffleArray(fullGameQuestions);
    setShuffledDeck(fresh);
    setQIndex(0);
    setOptionSeed(Math.floor(Math.random() * 100000));
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    if (fresh[0]) {
      markQuestionSeen(activeGame.id, fresh[0].id);
    }
    setStatusNote('تمت إعادة خلط الأسئلة');
  };

  const resetSeenAndReshuffle = () => {
    const fresh = shuffleArray(fullGameQuestions);
    setSeenQuestionIdsByGame((prev) => ({
      ...prev,
      [activeGame.id]: fresh[0] ? [fresh[0].id] : [],
    }));
    setShuffledDeck(fresh);
    setQIndex(0);
    setOptionSeed(Math.floor(Math.random() * 100000));
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    setStatusNote('تمت إعادة ضبط السجل وخلط 100 سؤال');
  };

  const displayedOptions = useMemo(() => {
    const arr = [...currentQ.options];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.abs(optionSeed * 7 + i * 13 + qIndex * 3) % (i + 1);
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
    return arr;
  }, [currentQ.options, optionSeed, qIndex]);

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
    const targetGame = GAMES.find((g) => g.id === id) || GAMES[0];
    const targetIdx = GAMES.findIndex((g) => g.id === targetGame.id);
    const pool = [
      ...build100QuestionsForGame(targetGame, targetIdx >= 0 ? targetIdx + 1 : 1),
      ...(addedQs[targetGame.id] || []),
    ];

    const { deck, nextSeen } = buildFreshShuffledDeck(
      targetGame.id,
      pool,
      seenQuestionIdsByGame
    );

    setSelectedGameId(targetGame.id);
    setShuffledDeck(deck);
    setSeenQuestionIdsByGame(nextSeen);
    setQIndex(0);
    setOptionSeed(Math.floor(Math.random() * 100000));
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    setSecondsLeft(30);
    setTimerRunning(false);
    setWheelWinner(null);
    setWheelResult('أضف الأسماء ثم اضغط «لف العجلة»');
    setStatusNote('جاهز للجولة • أسئلة مخلوطة');
    setStage('play');
  };

  const goToNextQuestion = () => {
    const nextIdx = (qIndex + 1) % questionsList.length;
    setQIndex(nextIdx);
    setOptionSeed(Math.floor(Math.random() * 100000));
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    const nextQ = questionsList[nextIdx];
    if (nextQ) {
      markQuestionSeen(activeGame.id, nextQ.id);
    }
  };

  const goToPrevQuestion = () => {
    const prevIdx = (qIndex - 1 + questionsList.length) % questionsList.length;
    setQIndex(prevIdx);
    setOptionSeed(Math.floor(Math.random() * 100000));
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
  };

  const addScore = (index: number, delta: number) => {
    if (teamMode === 'solo') {
      setSoloScore((s) => s + delta);
      return;
    }
    setScores((prev) => prev.map((v, i) => (i === index ? v + delta : v)));
  };

  const applyCustomDelta = (teamIndex: number) => {
    const parsed = Number(customDeltaInput[teamIndex]);
    if (!Number.isFinite(parsed) || parsed === 0) return;
    setActiveTeamIdx(teamIndex);
    addScore(teamIndex, parsed);
    const label = teamNames[teamIndex] || (teamIndex === 0 ? 'فريق يمين' : 'فريق يسار');
    setStatusNote(`${parsed > 0 ? `+${parsed}` : parsed} لـ ${label}`);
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

  const handleSelectOption = (opt: string) => {
    if (pickedOption === opt) return;
    setPickedOption(opt);
    const correct = opt === currentQ.answer;

    if (autoScoreOnPick && pickedOption === null) {
      if (correct) {
        addScore(activeTeamIdx, 100);
        setStatusNote(
          teamMode === 'solo' ? '+100 نقطة صحيحة' : `+100 لـ ${currentTeamLabel}`
        );
      } else {
        setStatusNote('إجابة خاطئة');
      }
    }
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
      id: `${activeGame.id}-custom-${Date.now()}`,
      difficulty: 'سهل',
      question: customQ.trim(),
      options: validOpts,
      answer: customAns.trim() || validOpts[0],
      hint: 'سؤال إضافي من مقدم البث',
    };
    setAddedQs((prev) => ({
      ...prev,
      [activeGame.id]: [...(prev[activeGame.id] || []), created],
    }));
    setShuffledDeck((prev) => [created, ...prev]);
    setQIndex(0);
    setOptionSeed(Math.floor(Math.random() * 100000));
    setPickedOption(null);
    setShowAnswer(false);
    setShowHint(false);
    setCustomQ('');
  };

  const currentTeamLabel =
    teamMode === 'solo' ? 'فردي' : teamNames[activeTeamIdx] || `فريق ${activeTeamIdx + 1}`;
  const singleGameTone = config.primaryColor;
  const seenCountForActiveGame = (seenQuestionIdsByGame[activeGame.id] || []).length;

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
              الألعاب (33)
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex w-full flex-1 flex-col px-3 sm:px-6 py-6">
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
                  LIVE ARENA • 33 GAMES • 100 QUESTIONS EACH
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
                <p className="mt-1 text-sm font-bold text-slate-300">
                  33 لعبة • 100 سؤال لكل لعبة
                </p>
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
                      {game.reward} • 100 سؤال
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
                  <>
                    <span className="rounded-xl bg-white/[0.06] px-3.5 py-1 text-xs sm:text-sm font-bold text-slate-200">
                      سؤال {(qIndex % questionsList.length) + 1} / {questionsList.length}
                    </span>
                    <span
                      className={`rounded-xl px-3 py-1 text-xs font-black ${
                        currentQ.difficulty === 'صعب'
                          ? 'bg-rose-500/20 text-rose-200'
                          : 'bg-emerald-500/20 text-emerald-200'
                      }`}
                    >
                      المستوى: {currentQ.difficulty}
                    </span>
                    <span className="rounded-xl bg-sky-500/15 px-3 py-1 text-xs font-black text-sky-200">
                      ظهرت سابقاً: {seenCountForActiveGame} / {fullGameQuestions.length}
                    </span>
                  </>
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

            {teamMode !== 'solo' && (
              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                {[0, 1].map((idx) => {
                  const tColor = teamColors[idx] || singleGameTone;
                  const sideTitle = idx === 0 ? 'فريق يمين' : 'فريق يسار';
                  const deltaVal = customDeltaInput[idx] ?? '100';

                  return (
                    <div
                      key={idx}
                      onClick={() => setActiveTeamIdx(idx)}
                      style={{
                        backgroundColor: `${config.surfaceColor}f2`,
                        borderColor: `${tColor}85`,
                      }}
                      className={`cursor-pointer rounded-3xl border-2 px-5 py-4 text-center transition ${
                        activeTeamIdx === idx ? 'ring-2 ring-white' : 'opacity-95'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          style={{ backgroundColor: `${tColor}26`, color: tColor }}
                          className="rounded-xl px-3 py-1 text-xs font-black"
                        >
                          {sideTitle}
                        </span>
                        <span style={{ color: tColor }} className="text-3xl font-black">
                          {scores[idx] || 0} نقطة
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                        <input
                          type="number"
                          value={deltaVal}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const copy = [...customDeltaInput];
                            copy[idx] = e.target.value;
                            setCustomDeltaInput(copy);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              applyCustomDelta(idx);
                            }
                          }}
                          placeholder="100 / 50 / 20"
                          className="w-28 rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-center text-base font-black text-white"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            applyCustomDelta(idx);
                          }}
                          style={{ backgroundColor: tColor }}
                          className="rounded-xl px-4 py-2 text-sm font-black text-slate-950 hover:opacity-95"
                        >
                          إضافة للعداد
                        </button>
                        {[100, 50, 20].map((quick) => (
                          <button
                            key={quick}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveTeamIdx(idx);
                              addScore(idx, quick);
                            }}
                            className="rounded-xl bg-white/[0.08] px-3 py-2 text-xs font-black text-white hover:bg-white/[0.15]"
                          >
                            +{quick}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid w-full flex-1 grid-cols-1 gap-5 xl:grid-cols-12">
              <div
                style={{
                  backgroundColor: `${config.surfaceColor}f5`,
                  borderColor: `${singleGameTone}34`,
                }}
                className="soft-sheen-layer flex flex-col items-center justify-center rounded-[2.2rem] border px-5 py-8 sm:px-10 sm:py-10 shadow-2xl xl:col-span-8"
              >
                {activeGame.isWheel ? (
                  <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center">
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
                        <div className="mt-3 flex max-h-24 flex-wrap justify-center gap-2 overflow-y-auto">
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

                    <div
                      style={{
                        background: `radial-gradient(circle, ${singleGameTone}24 0%, transparent 72%)`,
                      }}
                      className="relative my-2 flex h-96 w-96 sm:h-[28rem] sm:w-[28rem] items-center justify-center rounded-full p-2"
                    >
                      <div
                        style={{ borderTopColor: '#ffffff' }}
                        className="absolute -top-4 z-20 h-0 w-0 border-x-[18px] border-t-[32px] border-x-transparent drop-shadow-xl"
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

                    {currentQ.flagVisual && (
                      <div className="mx-auto mb-6 flex w-full max-w-md flex-col items-center rounded-3xl border-2 border-white/25 bg-black/45 p-5 shadow-2xl">
                        <div className="mb-3 flex h-32 w-56 flex-col overflow-hidden rounded-2xl border-2 border-white/60 shadow-lg">
                          <div
                            style={{ backgroundColor: currentQ.flagVisual.topColor }}
                            className="flex-1"
                          />
                          <div
                            style={{ backgroundColor: currentQ.flagVisual.midColor }}
                            className="flex flex-1 items-center justify-center"
                          >
                            <span className="rounded-lg bg-black/55 px-3 py-1 text-lg font-black tracking-widest text-white">
                              {currentQ.flagVisual.code}
                            </span>
                          </div>
                          <div
                            style={{ backgroundColor: currentQ.flagVisual.botColor }}
                            className="flex-1"
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-300">
                          راية رسمية • خمّن الدولة
                        </span>
                      </div>
                    )}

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
                        const chosen = pickedOption === opt;
                        const right = opt === currentQ.answer;

                        let stateStyle = 'border-white/15 bg-white/[0.05] hover:bg-white/[0.1]';
                        let statusTag = '';
                        if (chosen && right) {
                          stateStyle = 'border-emerald-400 ring-2 ring-emerald-400 bg-emerald-500/20';
                          statusTag = 'صحيحة ✓';
                        } else if (chosen && !right) {
                          stateStyle = 'border-rose-400 ring-2 ring-rose-400 bg-rose-500/20';
                          statusTag = 'خاطئة ✕';
                        } else if (showAnswer && right) {
                          stateStyle = 'border-emerald-400/70 ring-2 ring-emerald-400/70 bg-emerald-500/15';
                          statusTag = 'الإجابة ✓';
                        }

                        return (
                          <button
                            key={`${opt}-${idx}`}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className={`flex min-h-[104px] flex-col items-center justify-center gap-2 rounded-3xl border-2 px-6 py-6 text-center transition ${stateStyle}`}
                          >
                            <span className="text-2xl sm:text-3xl font-black text-white">
                              {opt}
                            </span>
                            {statusTag && (
                              <span className="rounded-full bg-black/40 px-3.5 py-1 text-xs sm:text-sm font-black text-white">
                                {statusTag}
                              </span>
                            )}
                          </button>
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

                    <div className="mt-9 flex w-full flex-wrap items-center justify-center gap-3 pt-4">
                      <button
                        type="button"
                        onClick={reshuffleGameQuestions}
                        className="rounded-2xl bg-white/[0.08] px-5 py-3.5 text-lg font-black text-white hover:bg-white/[0.14]"
                      >
                        🔀 خربط الأسئلة
                      </button>
                      <button
                        type="button"
                        onClick={resetSeenAndReshuffle}
                        className="rounded-2xl bg-white/[0.06] px-4 py-3.5 text-sm font-black text-slate-200 hover:bg-white/[0.12]"
                      >
                        ↻ إعادة دورة 100 سؤال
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
                        onClick={goToPrevQuestion}
                        className="rounded-2xl bg-white/[0.07] px-6 py-3.5 text-lg font-black text-white hover:bg-white/[0.12]"
                      >
                        السابق
                      </button>
                      <button
                        type="button"
                        onClick={goToNextQuestion}
                        style={{ backgroundColor: singleGameTone }}
                        className="rounded-2xl px-9 py-4 text-xl sm:text-2xl font-black text-slate-950 hover:opacity-95"
                      >
                        التالي ←
                      </button>
                    </div>
                  </div>
                )}
              </div>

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