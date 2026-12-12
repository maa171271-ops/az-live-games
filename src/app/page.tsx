'use client';

import React, { useEffect, useMemo, useState } from 'react';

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
  category: string;
  topic: TopicKey;
  badge: string;
  code: string;
  reward: string;
  accent: string;
  glow: string;
  description: string;
}

interface BrandConfig {
  siteTitle: string;
  subtitle: string;
  welcomeTitle: string;
  welcomeBody: string;
  welcomeButton: string;
  platinumBannerText: string;
  silverColor: string;
  purpleColor: string;
  blueColor: string;
  goldColor: string;
  grayColor: string;
  bgColor: string;
  panelColor: string;
  fontScale: number;
}

const STORAGE_KEY = 'az_live_games_v5_state';

const DEFAULT_CONFIG: BrandConfig = {
  siteTitle: 'منصة AZ التفاعلية للبث المباشر',
  subtitle: 'تناغم الفضي والبنفسجي والأزرق والذهبي والرمادي • جولات حية ولمعات ملكية وبنوك أسئلة مستقلة',
  welcomeTitle: 'مرحباً بكم في منصة AZ للبث المباشر',
  welcomeBody:
    'تجربة بث تفاعلية متكاملة بلمعات فخمة وتوزيع مريح على كامل الشاشة: أحداث جولات حية، مؤقت فوري، فرق مرنة، و33 لعبة بأسئلة مستقلة بدون تكرار.',
  welcomeButton: 'الدخول إلى قاعة الألعاب ←',
  platinumBannerText: 'AZ PLATINUM CHROME • إصدار البث الملكي',
  silverColor: '#cbd5e1',
  purpleColor: '#8b5cf6',
  blueColor: '#3b82f6',
  goldColor: '#eab308',
  grayColor: '#64748b',
  bgColor: '#070912',
  panelColor: '#111627',
  fontScale: 1.05,
};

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
  {
    question: 'ليش الواحد إذا قال «خمس دقائق وأطلع» يطلع بعد 45 دقيقة؟',
    options: ['دقائقه مطاطية', 'يلقى شغلة ثانية بالطريق', 'يودع الجدار والحذاء', 'الزمن يتمدد عند الباب'],
    answer: 'دقائقه مطاطية',
    hint: 'الخمس دقائق عند البعض ساعة كاملة',
  },
  {
    question: 'إذا فتحت الثلاجة وطالعت فيها بدون ما تاخذ شيء، وش الهدف؟',
    options: ['تحديث البيانات البصرية', 'التأكد إن الأكل بمكانه', 'تبريد الوجه شوي', 'مراجعة المخزون'],
    answer: 'تحديث البيانات البصرية',
    hint: 'نظرة تفقدية سريعة وبدون سبب واضح',
  },
  {
    question: 'لو ضحكت في وقت ما ينفع تضحك فيه، وش ردة فعلك؟',
    options: ['أحول الضحكة إلى كحة مفاجئة', 'أطالع السقف بتركيز', 'أغطي وجهي كأني أفكر', 'أقول دخلت بعيني غبرة'],
    answer: 'أحول الضحكة إلى كحة مفاجئة',
    hint: 'الكحة الوهمية أقدم حيلة في التاريخ',
  },
  {
    question: 'وش أكثر جملة تسمعها إذا ضاع شيء وهو بيدك؟',
    options: ['وين راح؟ توه كان هنا!', 'أحد ماخذ غرضي؟', 'أكيد وقع خلف الكنبة', 'طيب هو بيدي أصلاً'],
    answer: 'وين راح؟ توه كان هنا!',
    hint: 'تكتشف الحقيقة بعد دقيقتين بحث',
  },
  {
    question: 'لو فريقك خسر 50 نقطة وجيت تعوضها، وش شعار الجولة؟',
    options: ['الخسارة بروفة للعودة', 'نقاطنا في إجازة قصيرة', 'الجاي أقوى وأضحك', 'اللعبة لسه في بدايتها'],
    answer: 'الخسارة بروفة للعودة',
    hint: 'روح رياضية وضحك قبل كل شيء',
  },
  {
    question: 'وش يصير لو قلت للبطارية «خليك صامدة» وهي على 2%؟',
    options: ['تتحمس وتصمد دقيقة إضافية', 'تطفي فور التحدي', 'تطلب شاحن مستعجل', 'تقول أبشر بس لا تطول'],
    answer: 'تتحمس وتصمد دقيقة إضافية',
    hint: 'الدقيقة الأخيرة دايم فيها أكشن',
  },
  {
    question: 'إذا سألك أحد «صاحي؟» وأنت مغمض ومغطى بالبطانية، وش الجواب؟',
    options: ['لا، أكلمك في الحلم', 'إيه بس عيوني نايمة', 'نص صاحي ونص نايم', 'مين يسأل؟'],
    answer: 'لا، أكلمك في الحلم',
    hint: 'جواب كلاسيكي لكل نايم',
  },
  {
    question: 'وش أكثر شيء يختبر أعصابك وقت البث المباشر؟',
    options: ['اللي يكتب «وش اللعبة؟» وهي مكتوبة', 'التعليقات السريعة ورا بعض', 'نسيان فكرة كنت بقولها', 'كلها تزيد الحماس'],
    answer: 'اللي يكتب «وش اللعبة؟» وهي مكتوبة',
    hint: 'موقف مألوف لكل صاحب بث',
  },
  {
    question: 'لو صرت حكم مباراة كوميدية، وش أول قرار تسويه؟',
    options: ['بطاقة صفراء للي يجاوب ببطء', 'ركلة جزاء ضاحكة', 'إعادة اللقطة بالحركة البطيئة', 'نقاط إضافية لأفضل نكتة'],
    answer: 'بطاقة صفراء للي يجاوب ببطء',
    hint: 'القانون كوميدي والضحك مضمون',
  },
  {
    question: 'وش تسوي لو طاح منك الجوال على وجهك وأنت مستلقي؟',
    options: ['أقول الحمد لله خفيف', 'أتأكد إن الشاشة سليمة أولاً', 'أقوم أجلس فوراً', 'أعتبره تنبيه أصحى'],
    answer: 'أتأكد إن الشاشة سليمة أولاً',
    hint: 'سلامة الشاشة أولوية قصوى',
  },
  {
    question: 'لو قال لك صاحبك «عندي لك سر بس لا تقول لأحد»، وش تتوقع؟',
    options: ['شيء الكل يعرفه قبلي', 'معلومة خفيفة جداً', 'مقلب بسيط', 'قصة طويلة بلا نهاية'],
    answer: 'شيء الكل يعرفه قبلي',
    hint: 'الأسرار أحياناً تكون مكشوفة',
  },
  {
    question: 'وش أحسن وصف للي يجاوب بسرعة ويطلع غلط؟',
    options: ['صاروخ بدون رادار', 'أسرع خطأ في التاريخ', 'حماس سابق للواقع', 'محاولة شجاعة جداً'],
    answer: 'صاروخ بدون رادار',
    hint: 'السرعة حلوة بس الدقة أحلى',
  },
  {
    question: 'إذا طلبت قهوة وقلت «بدون سكر» وطلعت حالية، وش تقول؟',
    options: ['هذي قهوة متفائلة', 'الباريستا كريم زيادة', 'أشربها وأعديها', 'مفاجأة حلوة غير متوقعة'],
    answer: 'هذي قهوة متفائلة',
    hint: 'خليها تعدي بابتسامة',
  },
  {
    question: 'وش أكثر كلمة تطلع منك إذا نسيت كلمة السر؟',
    options: ['أكيد هذي هي... لا مو هي', 'طيب وش حطيت المرة اللي فاتت؟', 'خلني أجرب رقم قديم', 'أخيراً ضبطت!'],
    answer: 'أكيد هذي هي... لا مو هي',
    hint: 'رحلة البحث عن كلمة السر',
  },
  {
    question: 'لو شاركت في سباق الجري، وش مركزك المثالي؟',
    options: ['الأول من الأخير بابتسامة', 'المركز الأول أكيد', 'المهم أوصل للنهاية', 'اللي يوقف يرتاح'],
    answer: 'المهم أوصل للنهاية',
    hint: 'الوصول بروح حلوة هو المكسب',
  },
  {
    question: 'وش تسوي إذا قال لك المذيع «باقي 3 ثواني» وأنت لسه تفكر؟',
    options: ['أختار أسرع خيار وأضحك', 'أرفع صوتي بالحماس', 'أقول اخترت خلاص', 'أضغط بثقة مطلقة'],
    answer: 'أختار أسرع خيار وأضحك',
    hint: 'الثواني الأخيرة دايم ممتعة',
  },
  {
    question: 'ليش الكيس اللي جوا الكيس نحتفظ فيه «للاحتياط»؟',
    options: ['عشان يصير عندنا أكياس أكثر', 'ثقافة الاحتياط العالمية', 'ممكن نحتاجه بعد عشر سنين', 'عشان نحطه جوا كيس ثالث'],
    answer: 'عشان نحطه جوا كيس ثالث',
    hint: 'الأكياس تتكاثر في الدرج',
  },
  {
    question: 'لو جاك مقلب كوميدي في الجولة، وش أفضل رد فعل؟',
    options: ['أضحك وأكمل اللعب', 'أردها بمقلب أذكى', 'أحسبها نقطة ضحك', 'أرفع راية الاستسلام الكوميدي'],
    answer: 'أضحك وأكمل اللعب',
    hint: 'الضحك يكسب الجولة',
  },
  {
    question: 'وش أكثر شيء يبين إنك مستعد للنوم فعلاً؟',
    options: ['الجوال يطيح من يدك', 'تقرأ السطر ثلاث مرات', 'ترد بكلمة واحدة بس', 'كل ما سبق'],
    answer: 'كل ما سبق',
    hint: 'علامات النوم الواضحة',
  },
  {
    question: 'لو اخترت إجابة خطأ في «مقلب الكوميديا»، وش الجائزة المعنوية؟',
    options: ['صفقة تحفيز وضحكة جماعية', 'لقب مستكشف الأخطاء', 'نقاط خبرة في المقالب', 'فرصة ثانية للتعويض'],
    answer: 'صفقة تحفيز وضحكة جماعية',
    hint: 'حتى الغلط هنا له طعم ثاني',
  },
  {
    question: 'وش تقول لو سألوك «ليش تأخرت؟» وأنت جاهز من بدري؟',
    options: ['كنت أضبط الهيبة', 'أراجع الخطة الأخيرة', 'أستنى اللحظة المناسبة', 'جيت بالوقت المثالي'],
    answer: 'أستنى اللحظة المناسبة',
    hint: 'التوقيت الدرامي مطلوب',
  },
  {
    question: 'إذا شفت سؤال طويل جداً في لعبة كوميدية، وش تتوقع؟',
    options: ['الجواب أبسط مما أتخيل', 'مقلب مخفي بين السطور', 'خيار يضحك أكثر من الباقي', 'كل الاحتمالات واردة'],
    answer: 'خيار يضحك أكثر من الباقي',
    hint: 'دقق في الخيارات بابتسامة',
  },
  {
    question: 'وش أكثر حركة تسويها وقت التفكير العميق؟',
    options: ['أطالع فوق كأن الجواب مكتوب', 'أحرك القلم أو إصبعي', 'أعيد قراءة السؤال بصوت عالٍ', 'أبتسم وأختار'],
    answer: 'أطالع فوق كأن الجواب مكتوب',
    hint: 'النظرة العلوية الشهيرة',
  },
  {
    question: 'لو فريقك جمع نقاط كثيرة، وش يقول الخصم عادةً؟',
    options: ['الحظ وقف معكم اليوم', 'الجولة الجاية لنا', 'تستاهلون بس انتظروا', 'المنافسة لسه مشتعلة'],
    answer: 'الجولة الجاية لنا',
    hint: 'التحدي مستمر بين الفرق',
  },
  {
    question: 'وش أطرف سبب يخليك تغير اختيارك في آخر ثانية؟',
    options: ['إحساس مفاجئ بدون سبب', 'سمعت صوت أو تعليق', 'قلت أجرب الثاني أحسن', 'لأن الرقم عجبني'],
    answer: 'إحساس مفاجئ بدون سبب',
    hint: 'تغيير الرأي في آخر لحظة',
  },
  {
    question: 'لو صرت ضيف شرف في برنامج كوميدي، وش أول كلمة تقولها؟',
    options: ['أهلاً بالضحك والوناسة', 'جهزوا نفسكم للمقالب', 'اليوم ما فيه إجابات مملة', 'بسم الله ونبدأ اللعب'],
    answer: 'اليوم ما فيه إجابات مملة',
    hint: 'عنوان الحلقة الكوميدية',
  },
  {
    question: 'ليش لعبة «مقلب الكوميديا» رقم 33 مميزة في القائمة؟',
    options: ['تجمع الضحك والسرعة والوناسة', 'تخلي الغلط يضحك بدل ما يزعل', 'تحرك جو البث فوراً', 'كل الأسباب صحيحة'],
    answer: 'كل الأسباب صحيحة',
    hint: 'ختام مسك بثلاثة وثلاثين لعبة',
  },
];

const CURSED_BOX_QS: QuestionItem[] = [
  {
    question: 'أمامك 3 صناديق: صندوق ذهبي (+150)، صندوق فضي (+100)، وصندوق ملعون (خصم -50). أي صندوق تختار في الجولة الأولى؟',
    options: ['الصندوق الذهبي الملكي', 'الصندوق الفضي اللامع', 'الصندوق الملعون الغامض', 'أفتح الصندوقين معاً'],
    answer: 'الصندوق الذهبي الملكي',
    hint: 'الذهب الملكي يمنح أعلى نقاط آمنة في الصندوق الملعون',
  },
  {
    question: 'في لغز الصندوق الملعون: صندوق كُتب عليه «الكنز هنا» وصندوق كُتب عليه «الصندوق الآخر ملعون». أيهما يحمل المكافأة الآمنة؟',
    options: ['الصندوق الذي يحمل عبارة الكنز هنا', 'الصندوق الذي يحمل عبارة الآخر ملعون', 'كلاهما ملعون بالكامل', 'لا يوجد كنز في أي منهما'],
    answer: 'الصندوق الذي يحمل عبارة الكنز هنا',
    hint: 'اقرأ العبارة المباشرة بوضوح',
  },
  {
    question: 'إذا ظهر لك «ختم اللعنة» في الصندوق الثالث، ما أفضل خطوة تكتيكية لفريقك؟',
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
    question: 'إذا كان الصندوق الملعون يضاعف النقاط إذا فتحته في الجولة الثانية، فما قيمة 100 نقطة بعد المضاعفة؟',
    options: ['200 نقطة', '150 نقطة', '250 نقطة', '300 نقطة'],
    answer: '200 نقطة',
    hint: 'المضاعفة تعني الضرب في 2',
  },
  {
    question: 'أي من هذه الصناديق يُعد «صندوق النجاة» في تحديات البث؟',
    options: ['صندوق الدرع الفضي', 'صندوق الفخ المظلم', 'صندوق العاصفة', 'صندوق الخسارة'],
    answer: 'صندوق الدرع الفضي',
    hint: 'الدرع يحمي نقاطك من الخصم',
  },
  {
    question: 'صندوق يحتوي على 3 بطاقات: بطاقة +120، بطاقة +80، وبطاقة تبديل المراكز. متى تكون بطاقة التبديل الأفضل؟',
    options: ['عندما تكون في المركز الأخير وتبدّل مع الأول', 'عندما تكون في المركز الأول بفارق كبير', 'في بداية الجولة قبل جمع النقاط', 'عندما تكون نقاط الجميع صفراً'],
    answer: 'عندما تكون في المركز الأخير وتبدّل مع الأول',
    hint: 'استغل التبديل لصالحك عندما تكون متأخراً',
  },
  {
    question: 'ما هو الشرط الأساسي لفتح «الصندوق الماسي الأزرق» في الجولة النهائية؟',
    options: ['الإجابة الصحيحة أولاً', 'الانسحاب من الجولة', 'اختيار أضعف خيار', 'عدم استخدام التلميح أبداً'],
    answer: 'الإجابة الصحيحة أولاً',
    hint: 'الدقة والسرعة تفتح الصندوق الأزرق',
  },
  {
    question: 'إذا وضعت 50 نقطة رهاناً على الصندوق الملعون وربحت ضعف الرهان، كم يصبح ربحك الصافي؟',
    options: ['100 نقطة', '50 نقطة', '150 نقطة', '75 نقطة'],
    answer: '100 نقطة',
    hint: 'ضعف 50 هو 100',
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
  {
    question: 'من هو أول الخلفاء الراشدين؟',
    options: ['أبو بكر الصديق', 'عمر بن الخطاب', 'عثمان بن عفان', 'علي بن أبي طالب'],
    answer: 'أبو بكر الصديق',
    hint: 'صاحب النبي ﷺ في الهجرة إلى المدينة',
  },
  {
    question: 'كم عدد الصلوات المفروضة في اليوم والليلة؟',
    options: ['5 صلوات', '3 صلوات', '6 صلوات', '7 صلوات'],
    answer: '5 صلوات',
    hint: 'الفجر والظهر والعصر والمغرب والعشاء',
  },
  {
    question: 'ما اسم الغار الذي كان يتحنث فيه النبي محمد ﷺ قبل البعثة؟',
    options: ['غار حراء', 'غار ثور', 'غار أحد', 'غار الصفاء'],
    answer: 'غار حراء',
    hint: 'يقع في جبل النور بمكة المكرمة',
  },
  {
    question: 'ما هي السورة التي لا تبدأ بالبسملة؟',
    options: ['سورة التوبة', 'سورة النمل', 'سورة الفاتحة', 'سورة الحشر'],
    answer: 'سورة التوبة',
    hint: 'تقع في الجزء الحادي عشر من القرآن الكريم',
  },
  {
    question: 'من هو النبي الذي ابتلاه الله في جسده ثم صبر فكشف الله ضره؟',
    options: ['أيوب عليه السلام', 'يوسف عليه السلام', 'موسى عليه السلام', 'إبراهيم عليه السلام'],
    answer: 'أيوب عليه السلام',
    hint: 'يُضرب به المثل في الصبر',
  },
  {
    question: 'ما هو أول مسجد بُني في الإسلام؟',
    options: ['مسجد قباء', 'المسجد النبوي', 'مسجد القبلتين', 'مسجد الجمعة'],
    answer: 'مسجد قباء',
    hint: 'بناه النبي ﷺ في المدينة المنورة عند وصوله مهاجراً',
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
    question: 'من هو الممثل الذي اشتهر بشخصية «ناظر المدرسة» في الكوميديا المصرية؟',
    options: ['علاء ولي الدين', 'محمد هنيدي', 'أحمد حلمي', 'هاني رمزي'],
    answer: 'علاء ولي الدين',
    hint: 'من أبرز أفلامه الكوميدية الشهيرة الناظر',
  },
  {
    question: 'ما هو اللقب المعروف به النجم البرازيلي رونالدو نازاريو؟',
    options: ['الظاهرة', 'الجوهرة السوداء', 'الملك', 'الرسام'],
    answer: 'الظاهرة',
    hint: 'تألق مع منتخب البرازيل وكبرى الأندية الأوروبية',
  },
  {
    question: 'من هو الفنان الذي لُقّب بـ «فنان العرب»؟',
    options: ['محمد عبده', 'كاظم الساهر', 'صابر الرباعي', 'ماجد المهندس'],
    answer: 'محمد عبده',
    hint: 'من أعلام الأغنية الخليجية والعربية',
  },
  {
    question: 'من هو المخرج العالمي صاحب فيلم «تايتانيك» و«أفاتار»؟',
    options: ['جيمس كاميرون', 'كريستوفر نولان', 'ستيفن سبيلبرغ', 'ريدلي سكوت'],
    answer: 'جيمس كاميرون',
    hint: 'مخرج كندي اشتهر بأفلام المغامرات والخيال العلمي',
  },
  {
    question: 'ما هو اللقب الذي أُطلق على أسطورة كرة القدم البرازيلية بيليه؟',
    options: ['الجوهرة السوداء', 'العنكبوت', 'الثعلب', 'السلطان'],
    answer: 'الجوهرة السوداء',
    hint: 'تُوّج بكأس العالم ثلاث مرات مع البرازيل',
  },
  {
    question: 'من هو الفنان الكوميدي الذي اشتهر بمسرحية «مدرسة المشاغبين» بدور بهجت الأباصيري؟',
    options: ['عادل إمام', 'سعيد صالح', 'يونس شلبي', 'أحمد زكي'],
    answer: 'عادل إمام',
    hint: 'بطل المسرحية الأشهر في الكوميديا العربية',
  },
  {
    question: 'من هو اللاعب المغربي الذي تألق كظهير أيمن مع باريس سان جيرمان ومنتخب المغرب؟',
    options: ['أشرف حكيمي', 'حكيم زياش', 'ياسين بونو', 'سفيان أمرابط'],
    answer: 'أشرف حكيمي',
    hint: 'كان من أبرز نجوم المغرب في مونديال 2022',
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
  {
    question: 'ما هو الشيء الذي يُرى في الليل ثلاث مرات وفي النهار مرة واحدة؟',
    options: ['حرف اللام', 'القمر', 'النجم', 'الظل'],
    answer: 'حرف اللام',
    hint: 'انظر إلى حروف كلمة «الليل» وكلمة «النهار»',
  },
  {
    question: 'ما هو الشيء الذي يقرصك ولا تراه؟',
    options: ['الجوع', 'البرد', 'الهواء', 'النعاس'],
    answer: 'الجوع',
    hint: 'نشعر به عندما يحين وقت الطعام',
  },
  {
    question: 'شيء كلما أخذت منه كبر، فما هو؟',
    options: ['الحفرة', 'الدين', 'النار', 'الجبل'],
    answer: 'الحفرة',
    hint: 'كلما حفرت أكثر زاد حجمها',
  },
  {
    question: 'ما هو الشهر الميلادي الذي إذا حذفت أول حرف منه أصبح فاكهة؟',
    options: ['تموز', 'مارس', 'أبريل', 'يونيو'],
    answer: 'تموز',
    hint: 'احذف حرف التاء من «تموز» يصبح «موز»',
  },
  {
    question: 'ما هو الشيء الذي يرافقك في كل مكان ولا يمكنك لمسه؟',
    options: ['ظلك', 'اسمك', 'صوتك', 'نفسك'],
    answer: 'ظلك',
    hint: 'يظهر مع وجود الضوء ويتحرك بحركتك',
  },
  {
    question: 'له عين ولا يرى، فما هو؟',
    options: ['الإبرة', 'التمثال', 'المرآة', 'النافذة'],
    answer: 'الإبرة',
    hint: 'نُدخل الخيط في ثقبها الصغير',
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
  {
    question: 'ما هو الرقم التالي في المتتابعة: 3، 6، 12، 24، ...؟',
    options: ['48', '36', '42', '54'],
    answer: '48',
    hint: 'كل حد يساوي ضعف السابق له',
  },
  {
    question: 'كم يساوي ربع العدد 400؟',
    options: ['100', '200', '50', '150'],
    answer: '100',
    hint: 'اقسم 400 على 4',
  },
  {
    question: 'ما هو ناتج (9 × 9) - 21؟',
    options: ['60', '62', '58', '64'],
    answer: '60',
    hint: '9 × 9 يساوي 81',
  },
  {
    question: 'إذا بدأت الجولة الساعة 8:15 واستمرت 45 دقيقة، متى تنتهي؟',
    options: ['9:00', '8:50', '9:15', '8:45'],
    answer: '9:00',
    hint: '15 دقيقة + 45 دقيقة = 60 دقيقة (ساعة كاملة)',
  },
  {
    question: 'ما هو مجموع زوايا المثلث بالدرجات؟',
    options: ['180 درجة', '90 درجة', '270 درجة', '360 درجة'],
    answer: '180 درجة',
    hint: 'نصف الزاوية المستقيمة',
  },
  {
    question: 'ما هو ناتج 1000 تقسيم 8؟',
    options: ['125', '120', '150', '100'],
    answer: '125',
    hint: '8 × 125 يساوي 1000',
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
  {
    question: 'كم عدد ألوان قوس المطر الأساسية الشائعة؟',
    options: ['7 ألوان', '5 ألوان', '6 ألوان', '8 ألوان'],
    answer: '7 ألوان',
    hint: 'تظهر بعد المطر مع أشعة الشمس',
  },
  {
    question: 'ما هو أكبر محيط على سطح الأرض؟',
    options: ['المحيط الهادئ', 'المحيط الأطلسي', 'المحيط الهندي', 'المحيط المتجمد الشمالي'],
    answer: 'المحيط الهادئ',
    hint: 'يغطي مساحة واسعة بين آسيا والأمريكتين',
  },
  {
    question: 'ما هو أعمق خندق بحري في العالم؟',
    options: ['خندق ماريانا', 'خندق سوندا', 'خندق بورتوريكو', 'خندق جاوة'],
    answer: 'خندق ماريانا',
    hint: 'يقع في غرب المحيط الهادئ',
  },
  {
    question: 'ما هي عاصمة اليابان؟',
    options: ['طوكيو', 'كيوتو', 'أوساكا', 'هيروشيما'],
    answer: 'طوكيو',
    hint: 'من أكبر المدن الحضرية في العالم',
  },
  {
    question: 'ما هو الغاز الأكثر وفرة في الغلاف الجوي للأرض؟',
    options: ['النيتروجين', 'الأكسجين', 'ثاني أكسيد الكربون', 'الهيليوم'],
    answer: 'النيتروجين',
    hint: 'يشكل نحو 78% من الهواء الجاف',
  },
  {
    question: 'ما هو الحيوان البحري الذي يملك ثلاثة قلوب؟',
    options: ['الأخطبوط', 'الدلفين', 'الحوت الأزرق', 'القرش'],
    answer: 'الأخطبوط',
    hint: 'يتميز بالذكاء والقدرة على التمويه',
  },
];

const GAMES: GameItem[] = [
  { id: 'g-1', title: 'عجلة الحظ', category: 'حظ وملكية', topic: 'cursed', badge: '1 / 33', code: 'AZ • FORTUNE', reward: '+100 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.28)', description: 'اختيارات حظ ومفاجآت سريعة لجمهور البث.' },
  { id: 'g-2', title: 'الصندوق الملعون', category: 'حظ وملكية', topic: 'cursed', badge: '2 / 33', code: 'CURSED • BOX', reward: '+150 نقطة', accent: '#8b5cf6', glow: 'rgba(139,92,246,0.32)', description: 'تحدي الصناديق والمفاجآت والرهانات بدون أسئلة دينية.' },
  { id: 'g-3', title: 'أسرع إجابة', category: 'ثقافة', topic: 'general', badge: '3 / 33', code: 'FAST • LIVE', reward: '+100 نقطة', accent: '#3b82f6', glow: 'rgba(59,130,246,0.28)', description: 'سرعة بديهة وأسئلة ثقافية متنوعة للبث.' },
  { id: 'g-4', title: 'أسئلة إسلامية', category: 'إسلاميات', topic: 'islamic', badge: '4 / 33', code: 'ISLAMIC • Q', reward: '+100 نقطة', accent: '#cbd5e1', glow: 'rgba(203,213,225,0.25)', description: 'أسئلة إسلامية متنوعة من القرآن والسيرة والصحابة.' },
  { id: 'g-5', title: 'تحدي المشاهير', category: 'مشاهير', topic: 'celebs', badge: '5 / 33', code: 'STARS • LIVE', reward: '+100 نقطة', accent: '#8b5cf6', glow: 'rgba(139,92,246,0.28)', description: 'ألغاز وألقاب وأعمال أشهر النجوم والشخصيات.' },
  { id: 'g-6', title: 'ألغاز ذكية', category: 'ألغاز', topic: 'riddles', badge: '6 / 33', code: 'RIDDLE • PRO', reward: '+100 نقطة', accent: '#3b82f6', glow: 'rgba(59,130,246,0.28)', description: 'ألغاز تفكير وذكاء تحرك الحماس في الجولة.' },
  { id: 'g-7', title: 'تحدي الأرقام', category: 'أرقام', topic: 'numbers', badge: '7 / 33', code: 'NUMBERS • AZ', reward: '+100 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.28)', description: 'مسائل حسابية ومتتابعات وسرعة أرقام.' },
  { id: 'g-8', title: 'تحدي الاختيارات', category: 'ثقافة', topic: 'general', badge: '8 / 33', code: 'CHOICE • 4X', reward: '+100 نقطة', accent: '#cbd5e1', glow: 'rgba(203,213,225,0.25)', description: 'أربعة خيارات واضحة لاختبار سرعة الحسم.' },
  { id: 'g-9', title: 'خمن الرقم', category: 'أرقام', topic: 'numbers', badge: '9 / 33', code: 'GUESS • NUM', reward: '+100 نقطة', accent: '#3b82f6', glow: 'rgba(59,130,246,0.28)', description: 'تحديات أرقام وتقديرات ذهنية سريعة.' },
  { id: 'g-10', title: '4 فرق', category: 'حظ وملكية', topic: 'cursed', badge: '10 / 33', code: 'TEAMS • 4', reward: '+100 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.28)', description: 'منافسة مفتوحة بين 4 فرق ببطاقات وحظ.' },
  { id: 'g-11', title: 'فريقين', category: 'ثقافة', topic: 'general', badge: '11 / 33', code: 'TEAMS • 2', reward: '+100 نقطة', accent: '#3b82f6', glow: 'rgba(59,130,246,0.28)', description: 'مواجهة مباشرة بين فريقين في جولات متتالية.' },
  { id: 'g-12', title: 'معلومات عامة', category: 'ثقافة', topic: 'general', badge: '12 / 33', code: 'GENERAL • Q', reward: '+100 نقطة', accent: '#cbd5e1', glow: 'rgba(203,213,225,0.25)', description: 'جغرافيا وعلوم وطبيعة وعواصم العالم.' },
  { id: 'g-13', title: 'صح أو خطأ', category: 'ثقافة', topic: 'general', badge: '13 / 33', code: 'TRUE / FALSE', reward: '+100 نقطة', accent: '#8b5cf6', glow: 'rgba(139,92,246,0.28)', description: 'حسم سريع بين الخيارات بدقة وتركيز.' },
  { id: 'g-14', title: 'من هو؟', category: 'مشاهير', topic: 'celebs', badge: '14 / 33', code: 'WHO IS IT', reward: '+100 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.28)', description: 'تعرّف على الشخصية من خلال اللقب أو الإنجاز.' },
  { id: 'g-15', title: 'فوازير سريعة', category: 'ألغاز', topic: 'riddles', badge: '15 / 33', code: 'FLASH • Q', reward: '+100 نقطة', accent: '#8b5cf6', glow: 'rgba(139,92,246,0.28)', description: 'فوازير خفيفة وسريعة لا تحتاج وقتاً طويلاً.' },
  { id: 'g-16', title: 'سؤال وجواب', category: 'ثقافة', topic: 'general', badge: '16 / 33', code: 'Q & A • LIVE', reward: '+100 نقطة', accent: '#3b82f6', glow: 'rgba(59,130,246,0.28)', description: 'أسئلة تفاعلية مباشرة للجمهور والمشاركين.' },
  { id: 'g-17', title: 'تحدي الكلمات', category: 'ألغاز', topic: 'riddles', badge: '17 / 33', code: 'WORDS • AZ', reward: '+100 نقطة', accent: '#cbd5e1', glow: 'rgba(203,213,225,0.25)', description: 'ألغاز لغوية وحروف وملاحظة دقيقة.' },
  { id: 'g-18', title: 'المليون نقطة', category: 'حظ وملكية', topic: 'cursed', badge: '18 / 33', code: 'MILLION • PTS', reward: '+200 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.32)', description: 'صناديق ومضاعفات ونقاط كبرى للمتصدرين.' },
  { id: 'g-19', title: 'جولة الأبطال', category: 'أرقام', topic: 'numbers', badge: '19 / 33', code: 'CHAMPS • LIVE', reward: '+100 نقطة', accent: '#8b5cf6', glow: 'rgba(139,92,246,0.28)', description: 'تحديات أرقام وسرعة حساب للأبطال.' },
  { id: 'g-20', title: 'تحدي العباقرة', category: 'ألغاز', topic: 'riddles', badge: '20 / 33', code: 'GENIUS • Q', reward: '+100 نقطة', accent: '#3b82f6', glow: 'rgba(59,130,246,0.28)', description: 'ألغاز أعمق لمحبي التحدي الذهني.' },
  { id: 'g-21', title: 'أسرع تعليق', category: 'مشاهير', topic: 'celebs', badge: '21 / 33', code: 'CHAT • SPEED', reward: '+100 نقطة', accent: '#cbd5e1', glow: 'rgba(203,213,225,0.25)', description: 'أسئلة سريعة عن النجوم والرياضة والفن.' },
  { id: 'g-22', title: 'أسئلة السيرة', category: 'إسلاميات', topic: 'islamic', badge: '22 / 33', code: 'SEERAH • Q', reward: '+100 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.28)', description: 'محطات ومواقف من السيرة النبوية الشريفة.' },
  { id: 'g-23', title: 'نجوم الشاشة', category: 'مشاهير', topic: 'celebs', badge: '23 / 33', code: 'SCREEN • VIP', reward: '+100 نقطة', accent: '#8b5cf6', glow: 'rgba(139,92,246,0.28)', description: 'ألقاب وبصمات أشهر نجوم الشاشة.' },
  { id: 'g-24', title: 'شفرة الغموض', category: 'ألغاز', topic: 'riddles', badge: '24 / 33', code: 'CODE • MYSTERY', reward: '+100 نقطة', accent: '#3b82f6', glow: 'rgba(59,130,246,0.28)', description: 'فك الألغاز والرموز الذكية خطوة بخطوة.' },
  { id: 'g-25', title: 'سباق الحساب', category: 'أرقام', topic: 'numbers', badge: '25 / 33', code: 'MATH • RACE', reward: '+100 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.28)', description: 'سرعة ضرب وقسمة وجمع وطرح أمام الجمهور.' },
  { id: 'g-26', title: 'الاختيار الذكي', category: 'ثقافة', topic: 'general', badge: '26 / 33', code: 'SMART • PICK', reward: '+100 نقطة', accent: '#cbd5e1', glow: 'rgba(203,213,225,0.25)', description: 'أسئلة متنوعة تحتاج تركيزاً قبل الاختيار.' },
  { id: 'g-27', title: 'صندوق المفاجآت', category: 'حظ وملكية', topic: 'cursed', badge: '27 / 33', code: 'SURPRISE • BOX', reward: '+100 نقطة', accent: '#8b5cf6', glow: 'rgba(139,92,246,0.28)', description: 'مفاجآت الصناديق وتبديل الحظ في البث.' },
  { id: 'g-28', title: 'ديربي الفرق', category: 'أرقام', topic: 'numbers', badge: '28 / 33', code: 'DERBY • TEAMS', reward: '+100 نقطة', accent: '#3b82f6', glow: 'rgba(59,130,246,0.28)', description: 'تحديات أرقام حماسية بين الفرق.' },
  { id: 'g-29', title: 'عواصم وبلدان', category: 'ثقافة', topic: 'general', badge: '29 / 33', code: 'WORLD • MAPS', reward: '+100 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.28)', description: 'اختبر معلوماتك في العواصم والمعالم العالمية.' },
  { id: 'g-30', title: 'نبض التفاعل', category: 'مشاهير', topic: 'celebs', badge: '30 / 33', code: 'PULSE • LIVE', reward: '+100 نقطة', accent: '#cbd5e1', glow: 'rgba(203,213,225,0.25)', description: 'أسئلة سريعة وممتعة عن أبرز الشخصيات.' },
  { id: 'g-31', title: 'معلومات دينية', category: 'إسلاميات', topic: 'islamic', badge: '31 / 33', code: 'DEEN • LIGHT', reward: '+100 نقطة', accent: '#8b5cf6', glow: 'rgba(139,92,246,0.28)', description: 'أسئلة دينية مفيدة في أجواء هادئة ومرتبة.' },
  { id: 'g-32', title: 'ختام التحدي', category: 'حظ وملكية', topic: 'cursed', badge: '32 / 33', code: 'FINALE • AZ', reward: '+200 نقطة', accent: '#eab308', glow: 'rgba(234,179,8,0.32)', description: 'جولة الختام وصناديق الحسم الكبرى.' },
  {
    id: 'g-33',
    title: 'مقلب الكوميديا',
    category: 'كوميديا',
    topic: 'comedy',
    badge: '33 / 33',
    code: 'COMEDY • PRANK',
    reward: '+150 نقطة',
    accent: '#eab308',
    glow: 'rgba(234,179,8,0.34)',
    description: '35 سؤالاً كوميدياً ومواقف مضحكة إذا جاوب الواحد غلط أو استعجل.',
  },
];

const STAGE_EVENTS = [
  'حدث الجولة: نبض الجمهور مشتعل — الإجابة الصحيحة تمنح +100 نقطة',
  'حدث الجولة: مقلب اللحظة — الإجابة الغلط تكسب تصفيقاً وضحكاً جماعياً',
  'حدث الجولة: سباق الثواني — اضغط المؤقت واختبر سرعة البديهة',
  'حدث الجولة: بريق البلاتين والذهب — ركّز قبل اختيارك الأخير',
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

const TEAM_COLORS = ['#3b82f6', '#8b5cf6', '#eab308', '#cbd5e1'];
const INITIAL_TEAMS = ['الفريق الفضي', 'الفريق البنفسجي', 'الفريق الذهبي', 'الفريق الأزرق'];

export default function HomePage() {
  const [config, setConfig] = useState<BrandConfig>(DEFAULT_CONFIG);
  const [stage, setStage] = useState<Stage>('welcome');
  const [selectedGameId, setSelectedGameId] = useState<string>('g-33');
  const [categoryFilter, setCategoryFilter] = useState<string>('الكل');
  const [topBarOpen, setTopBarOpen] = useState<boolean>(false);

  const [teamMode, setTeamMode] = useState<TeamMode>('solo');
  const [teamNames, setTeamNames] = useState<string[]>(INITIAL_TEAMS);
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [soloScore, setSoloScore] = useState<number>(0);

  const [qIndex, setQIndex] = useState<number>(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [hypeCount, setHypeCount] = useState<number>(0);
  const [lastReaction, setLastReaction] = useState<string>('لمعان البث جاهز');
  const [stageEvent, setStageEvent] = useState<string>(STAGE_EVENTS[0]);
  const [eventSpinning, setEventSpinning] = useState<boolean>(false);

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

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setLastReaction('انتهى وقت الجولة!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const activeGame = useMemo(
    () => GAMES.find((g) => g.id === selectedGameId) || GAMES[GAMES.length - 1],
    [selectedGameId]
  );

  const questionsList = useMemo(() => {
    const base = getBankForTopic(activeGame.topic);
    return [...base, ...(addedQs[activeGame.id] || [])];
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
    setSecondsLeft(30);
    setTimerRunning(false);
    setStage('play');
  };

  const triggerReaction = (label: string) => {
    setHypeCount((c) => c + 1);
    setLastReaction(label);
  };

  const spinStageEvent = () => {
    setEventSpinning(true);
    const next = STAGE_EVENTS[Math.floor(Math.random() * STAGE_EVENTS.length)];
    setStageEvent(next);
    setHypeCount((c) => c + 1);
    setLastReaction('تحديث حدث الجولة ✨');
    window.setTimeout(() => setEventSpinning(false), 650);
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

  return (
    <div
      dir="rtl"
      style={{
        backgroundColor: config.bgColor,
        color: '#f1f5f9',
        fontSize: `${Math.round(16 * config.fontScale)}px`,
        minHeight: '100vh',
        width: '100%',
      }}
      className="relative flex flex-col overflow-x-hidden"
    >
      <style>{`
        @keyframes platinumSweep {
          0% { transform: translateX(-160%) skewX(-24deg); }
          100% { transform: translateX(280%) skewX(-24deg); }
        }
        @keyframes ringRotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes auraPulse {
          0%, 100% { opacity: 0.34; transform: scale(1); }
          50% { opacity: 0.52; transform: scale(1.04); }
        }
        .platinum-shine {
          position: relative;
          overflow: hidden;
        }
        .platinum-shine::after {
          content: "";
          position: absolute;
          top: -35%;
          bottom: -35%;
          width: 40%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.62),
            rgba(226, 232, 240, 0.35),
            transparent
          );
          animation: platinumSweep 2.7s linear infinite;
          pointer-events: none;
        }
        .chrome-text {
          background: linear-gradient(
            120deg,
            #ffffff 0%,
            #cbd5e1 28%,
            #f8fafc 50%,
            #94a3b8 75%,
            #ffffff 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          text-shadow: 0 0 18px rgba(255, 255, 255, 0.25);
        }
        .az-circle-orbit {
          animation: ringRotate 14s linear infinite;
        }
        .ambient-aura {
          animation: auraPulse 6s ease-in-out infinite;
        }
      `}</style>

      {/* لمعات خلفية موحدة ومتناسقة */}
      <div
        className="ambient-aura pointer-events-none fixed inset-0 z-0"
        style={{
          background: `radial-gradient(circle at 50% 14%, ${config.purpleColor}33 0%, transparent 46%), radial-gradient(circle at 18% 78%, ${config.blueColor}2c 0%, transparent 45%), radial-gradient(circle at 84% 76%, ${config.goldColor}26 0%, transparent 45%)`,
        }}
      />

      <header
        style={{
          backgroundColor: `${config.panelColor}f2`,
          borderColor: `${config.grayColor}55`,
        }}
        className="sticky top-0 z-30 w-full border-b backdrop-blur-md"
      >
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3">
          <button
            type="button"
            onClick={() => setStage('welcome')}
            className="flex items-center gap-3 text-right"
          >
            <span
              style={{
                background: `linear-gradient(135deg, ${config.silverColor}, ${config.purpleColor}, ${config.blueColor})`,
              }}
              className="platinum-shine flex h-11 w-11 items-center justify-center rounded-full border-2 border-slate-200 text-base font-black text-slate-950 shadow-md"
            >
              AZ
            </span>
            <div>
              <div className="text-base sm:text-lg font-black text-slate-100">
                {config.siteTitle}
              </div>
              <div className="text-xs font-bold text-slate-400">
                فضي • بنفسجي • أزرق • ذهبي • رمادي
              </div>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStage('welcome')}
              className="rounded-xl border border-slate-600/70 bg-slate-800/80 px-4 py-2 text-sm font-extrabold text-slate-100 hover:bg-slate-700"
            >
              الترحيب
            </button>
            <button
              type="button"
              onClick={() => setStage('games')}
              style={{
                background: `linear-gradient(135deg, ${config.blueColor}, ${config.purpleColor})`,
              }}
              className="platinum-shine rounded-xl px-4 py-2 text-sm font-black text-white shadow hover:opacity-95"
            >
              الألعاب (33)
            </button>
            <button
              type="button"
              onClick={() => enterGame('g-33')}
              style={{ borderColor: config.goldColor, color: config.goldColor }}
              className="rounded-xl border bg-slate-900/90 px-4 py-2 text-sm font-black hover:bg-slate-800"
            >
              مقلب الكوميديا (33)
            </button>
            <button
              type="button"
              onClick={() => setTopBarOpen((o) => !o)}
              className="rounded-xl border border-slate-600 bg-slate-900 px-4 py-2 text-sm font-black text-slate-200 hover:bg-slate-800"
            >
              تحكم علوي ⚙
            </button>
          </div>
        </div>

        {topBarOpen && (
          <div
            style={{ backgroundColor: '#0c101d', borderColor: `${config.silverColor}44` }}
            className="border-t px-4 sm:px-8 py-4"
          >
            <div className="grid w-full grid-cols-1 gap-4 text-right text-sm md:grid-cols-4">
              <div>
                <label className="mb-1 block font-bold text-slate-300">عنوان الترحيب</label>
                <input
                  type="text"
                  value={config.welcomeTitle}
                  onChange={(e) => setConfig({ ...config, welcomeTitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-300">
                  حجم الخط ({Math.round(config.fontScale * 100)}%)
                </label>
                <input
                  type="range"
                  min={0.95}
                  max={1.35}
                  step={0.05}
                  value={config.fontScale}
                  onChange={(e) => setConfig({ ...config, fontScale: parseFloat(e.target.value) })}
                  className="mt-2 w-full accent-purple-400"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="flex flex-1 items-center justify-between rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-bold">
                  <span>بنفسجي</span>
                  <input
                    type="color"
                    value={config.purpleColor}
                    onChange={(e) => setConfig({ ...config, purpleColor: e.target.value })}
                    className="h-7 w-9 cursor-pointer bg-transparent"
                  />
                </label>
                <label className="flex flex-1 items-center justify-between rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-bold">
                  <span>أزرق</span>
                  <input
                    type="color"
                    value={config.blueColor}
                    onChange={(e) => setConfig({ ...config, blueColor: e.target.value })}
                    className="h-7 w-9 cursor-pointer bg-transparent"
                  />
                </label>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex flex-1 items-center justify-between rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-bold">
                  <span>ذهبي</span>
                  <input
                    type="color"
                    value={config.goldColor}
                    onChange={(e) => setConfig({ ...config, goldColor: e.target.value })}
                    className="h-7 w-9 cursor-pointer bg-transparent"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setConfig(DEFAULT_CONFIG)}
                  className="rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 font-bold text-slate-200 hover:bg-slate-700"
                >
                  افتراضي
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 flex w-full flex-1 flex-col px-4 sm:px-8 py-6">
        {stage === 'welcome' && (
          <section className="flex w-full flex-1 flex-col items-center justify-center text-center">
            <div
              style={{
                backgroundColor: `${config.panelColor}f5`,
                borderColor: `${config.silverColor}66`,
                boxShadow: `0 24px 64px rgba(0,0,0,0.58), 0 0 42px ${config.purpleColor}30`,
              }}
              className="platinum-shine w-full max-w-4xl rounded-[2.25rem] border-2 p-8 sm:p-11"
            >
              {/* الشريط البلاتيني الكروم المتحرك فوق اللوجو الدائري */}
              <div
                style={{
                  background: `linear-gradient(90deg, ${config.grayColor}33, ${config.silverColor}48, ${config.purpleColor}33)`,
                  borderColor: `${config.silverColor}99`,
                }}
                className="platinum-shine mx-auto mb-7 inline-flex items-center justify-center rounded-full border px-6 py-2 text-sm sm:text-base font-black tracking-wide"
              >
                <span className="chrome-text">{config.platinumBannerText}</span>
              </div>

              {/* الشعار الدائري AZ */}
              <div className="relative mx-auto mb-7 flex h-40 w-40 items-center justify-center">
                <div
                  style={{
                    borderTopColor: config.silverColor,
                    borderRightColor: config.purpleColor,
                    borderBottomColor: config.blueColor,
                    borderLeftColor: config.goldColor,
                  }}
                  className="az-circle-orbit absolute inset-0 rounded-full border-4"
                />
                <div
                  style={{
                    background: `radial-gradient(circle at 30% 25%, #ffffff 0%, ${config.silverColor} 42%, ${config.grayColor} 100%)`,
                    boxShadow: `0 0 32px ${config.silverColor}66`,
                  }}
                  className="platinum-shine relative flex h-32 w-32 items-center justify-center rounded-full border-2 border-white text-5xl font-black text-slate-950"
                >
                  AZ
                </div>
              </div>

              <h1 className="mb-4 text-3xl sm:text-5xl font-black leading-tight text-white">
                {config.welcomeTitle}
              </h1>

              <p className="mx-auto mb-8 max-w-3xl text-lg sm:text-xl font-semibold leading-relaxed text-slate-300">
                {config.welcomeBody}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setStage('games')}
                  style={{
                    background: `linear-gradient(135deg, ${config.blueColor}, ${config.purpleColor})`,
                  }}
                  className="platinum-shine rounded-2xl border border-slate-200/60 px-9 py-4 text-xl font-black text-white shadow-lg transition hover:scale-[1.02]"
                >
                  {config.welcomeButton}
                </button>

                <button
                  type="button"
                  onClick={() => enterGame('g-33')}
                  style={{
                    borderColor: config.goldColor,
                    color: config.goldColor,
                  }}
                  className="rounded-2xl border-2 bg-slate-900/90 px-7 py-4 text-lg font-black hover:bg-slate-800"
                >
                  تشغيل مقلب الكوميديا (33)
                </button>
              </div>
            </div>
          </section>
        )}

        {stage === 'games' && (
          <section className="w-full space-y-6 text-right">
            <div
              style={{
                backgroundColor: `${config.panelColor}f5`,
                borderColor: `${config.grayColor}66`,
              }}
              className="platinum-shine flex w-full flex-wrap items-center justify-between gap-4 rounded-3xl border-2 p-6"
            >
              <div>
                <div className="mb-2 inline-flex rounded-full border border-slate-500/50 bg-slate-800/80 px-4 py-1 text-xs sm:text-sm font-black">
                  <span className="chrome-text">{config.platinumBannerText}</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black text-white">
                  قاعة الألعاب التفاعلية (33 لعبة)
                </h1>
                <p className="mt-1 text-base font-medium text-slate-300">{config.subtitle}</p>
              </div>

              <div className="flex flex-wrap gap-2">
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
                              background: `linear-gradient(135deg, ${config.purpleColor}, ${config.blueColor})`,
                              color: '#ffffff',
                            }
                          : undefined
                      }
                      className={`rounded-xl px-4 py-2 text-sm font-black transition ${
                        active
                          ? 'shadow-md'
                          : 'border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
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
                    borderColor: `${game.accent}aa`,
                    boxShadow: `0 12px 30px ${game.glow}`,
                  }}
                  className="platinum-shine group flex flex-col justify-between rounded-3xl border-2 p-5 text-right transition hover:-translate-y-1"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span
                        style={{
                          backgroundColor: `${game.accent}22`,
                          color: game.accent,
                          borderColor: `${game.accent}55`,
                        }}
                        className="rounded-xl border px-3 py-1 text-xs font-black"
                      >
                        {game.badge} • {game.category}
                      </span>
                      <span className="text-xs font-extrabold text-slate-400">{game.code}</span>
                    </div>

                    <h2 className="mb-2 text-2xl font-black text-white group-hover:text-slate-200">
                      {game.title}
                    </h2>

                    <div
                      style={{ color: config.goldColor }}
                      className="mb-3 text-sm font-extrabold"
                    >
                      {game.reward}
                    </div>

                    <p className="text-sm leading-relaxed text-slate-300">{game.description}</p>
                  </div>

                  <div
                    style={{ color: game.accent }}
                    className="mt-5 flex items-center justify-between border-t border-slate-700/70 pt-3 text-sm font-black"
                  >
                    <span>دخول الجولة</span>
                    <span>←</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {stage === 'play' && (
          <section className="w-full space-y-5 text-right">
            {/* شريط علوي لامع للعبة مع خروج صريح */}
            <div
              style={{
                backgroundColor: `${config.panelColor}f8`,
                borderColor: `${activeGame.accent}bb`,
                boxShadow: `0 14px 36px ${activeGame.glow}`,
              }}
              className="platinum-shine flex w-full flex-wrap items-center justify-between gap-4 rounded-3xl border-2 p-5"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span
                  style={{
                    backgroundColor: `${activeGame.accent}26`,
                    color: activeGame.accent,
                  }}
                  className="rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-black"
                >
                  {activeGame.badge} • {activeGame.category}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black text-white">
                  {activeGame.title}
                </h1>
                <span
                  style={{ color: config.goldColor }}
                  className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-3.5 py-1.5 text-xs sm:text-sm font-black"
                >
                  {activeGame.reward}
                </span>
                <span className="rounded-xl bg-slate-800 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-slate-200">
                  سؤال {(qIndex % questionsList.length) + 1} من {questionsList.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setStage('games')}
                className="rounded-2xl border border-rose-400/60 bg-rose-600/90 px-6 py-3 text-base font-black text-white shadow transition hover:bg-rose-500"
              >
                ✕ خروج من اللعبة
              </button>
            </div>

            {/* ساحة الجولة التفاعلية (مؤقت + حدث جولة حي + ردود فعل) */}
            <div
              style={{
                backgroundColor: config.panelColor,
                borderColor: `${config.purpleColor}77`,
              }}
              className="grid w-full grid-cols-1 gap-4 rounded-3xl border-2 p-5 lg:grid-cols-12"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/80 p-4 lg:col-span-4">
                <div>
                  <div className="text-xs font-bold text-slate-400">مؤقت الجولة</div>
                  <div
                    style={{ color: secondsLeft <= 7 ? '#f43f5e' : config.goldColor }}
                    className="text-3xl font-black"
                  >
                    {secondsLeft} ثانية
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    style={{
                      background: `linear-gradient(135deg, ${config.blueColor}, ${config.purpleColor})`,
                    }}
                    className="rounded-xl px-4 py-2 text-sm font-black text-white"
                  >
                    {timerRunning ? 'إيقاف' : 'بدء'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(30);
                    }}
                    className="rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-sm font-bold text-slate-200"
                  >
                    30ث
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-700/80 bg-slate-900/80 p-4 lg:col-span-5">
                <div
                  className={`text-sm font-black transition ${
                    eventSpinning ? 'scale-[1.02] text-yellow-300' : 'text-slate-100'
                  }`}
                >
                  {stageEvent}
                </div>
                <button
                  type="button"
                  onClick={spinStageEvent}
                  style={{
                    background: `linear-gradient(90deg, ${config.goldColor}, ${config.silverColor})`,
                  }}
                  className="platinum-shine mt-1 w-fit rounded-xl px-4 py-1.5 text-xs sm:text-sm font-black text-slate-950 hover:opacity-95"
                >
                  توليد حدث جولة جديد ✨
                </button>
              </div>

              <div className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-700/80 bg-slate-900/80 p-4 lg:col-span-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span>{lastReaction}</span>
                  <span style={{ color: config.silverColor }}>{hypeCount}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => triggerReaction('ضحكة ومقلب 😂')}
                    className="flex-1 rounded-xl border border-yellow-500/40 bg-yellow-500/15 py-2 text-xs font-black text-yellow-200"
                  >
                    😂 مقلب
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerReaction('تصفيق وحماس 👏')}
                    className="flex-1 rounded-xl border border-blue-500/40 bg-blue-500/15 py-2 text-xs font-black text-sky-200"
                  >
                    👏 حماس
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerReaction('لمعة البث 🔥')}
                    className="flex-1 rounded-xl border border-purple-500/40 bg-purple-500/15 py-2 text-xs font-black text-purple-200"
                  >
                    🔥 لمعان
                  </button>
                </div>
              </div>
            </div>

            {/* شريط الفرق والنقاط */}
            <div
              style={{
                backgroundColor: config.panelColor,
                borderColor: `${config.grayColor}66`,
              }}
              className="w-full rounded-3xl border-2 p-5"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-black text-slate-200">الفرق:</span>
                  <button
                    type="button"
                    onClick={() => setTeamMode('solo')}
                    className={`rounded-xl px-4 py-2 text-sm font-black ${
                      teamMode === 'solo'
                        ? 'bg-slate-200 text-slate-950'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    فردي
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamMode('two')}
                    style={
                      teamMode === 'two'
                        ? { backgroundColor: config.blueColor, color: '#ffffff' }
                        : undefined
                    }
                    className={`rounded-xl px-4 py-2 text-sm font-black ${
                      teamMode === 'two'
                        ? ''
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    فريقان
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamMode('four')}
                    style={
                      teamMode === 'four'
                        ? { backgroundColor: config.purpleColor, color: '#ffffff' }
                        : undefined
                    }
                    className={`rounded-xl px-4 py-2 text-sm font-black ${
                      teamMode === 'four'
                        ? ''
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    4 فرق
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetAllScores}
                  className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-xs sm:text-sm font-bold text-slate-200 hover:bg-slate-700"
                >
                  تصفير النقاط
                </button>
              </div>

              {teamMode === 'solo' ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-700 bg-slate-900/80 px-5 py-3.5">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-slate-400">رصيد النقاط:</span>
                    <span className="text-3xl font-black text-white">{soloScore} نقطة</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addScore(0, 100)}
                      style={{ backgroundColor: config.goldColor }}
                      className="rounded-xl px-5 py-2 text-sm font-black text-slate-950 hover:opacity-95"
                    >
                      +100 نقطة
                    </button>
                    <button
                      type="button"
                      onClick={() => addScore(0, -50)}
                      className="rounded-xl border border-rose-500/40 bg-rose-500/20 px-4 py-2 text-sm font-bold text-rose-200"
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
                      className="rounded-2xl border-2 bg-slate-900/85 p-4"
                    >
                      <input
                        type="text"
                        value={teamNames[idx]}
                        onChange={(e) => {
                          const copy = [...teamNames];
                          copy[idx] = e.target.value;
                          setTeamNames(copy);
                        }}
                        className="mb-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm font-black text-white"
                      />
                      <div
                        className="mb-3 text-2xl font-black"
                        style={{ color: TEAM_COLORS[idx] }}
                      >
                        {scores[idx] || 0} نقطة
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => addScore(idx, 100)}
                          style={{ backgroundColor: TEAM_COLORS[idx] }}
                          className="flex-1 rounded-xl py-2 text-xs sm:text-sm font-black text-slate-950 hover:opacity-95"
                        >
                          +100
                        </button>
                        <button
                          type="button"
                          onClick={() => addScore(idx, -50)}
                          className="rounded-xl border border-rose-500/40 bg-rose-500/20 px-3 py-2 text-xs sm:text-sm font-bold text-rose-200"
                        >
                          -50
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* بطاقة السؤال والخيارات */}
            <div
              style={{
                backgroundColor: config.panelColor,
                borderColor: `${activeGame.accent}aa`,
              }}
              className="platinum-shine w-full rounded-3xl border-2 p-6 sm:p-8"
            >
              <div className="mb-2 text-xs sm:text-sm font-black text-slate-400">
                {activeGame.title} • {activeGame.category}
              </div>
              <h2 className="mb-6 text-2xl sm:text-4xl font-black leading-snug text-white">
                {currentQ.question}
              </h2>

              {showHint && currentQ.hint && (
                <div
                  style={{
                    borderColor: `${config.blueColor}88`,
                    backgroundColor: `${config.blueColor}22`,
                  }}
                  className="mb-6 rounded-2xl border px-4 py-3 text-base sm:text-lg font-bold text-sky-200"
                >
                  تلميح: {currentQ.hint}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {currentQ.options.map((opt, idx) => {
                  const chosen = pickedOption === opt;
                  const right = opt === currentQ.answer;
                  let styleClass =
                    'border-slate-700 bg-slate-900/75 text-slate-100 hover:border-slate-500 hover:bg-slate-800';
                  let badgeText = '';

                  if (chosen && right) {
                    styleClass = 'border-emerald-400 bg-emerald-500/25 text-emerald-100';
                    badgeText = 'إجابة صحيحة ✓';
                  } else if (chosen && !right) {
                    styleClass = 'border-rose-400 bg-rose-500/25 text-rose-100';
                    badgeText = 'إجابة خاطئة ✕';
                  } else if (showAnswer && right) {
                    styleClass = 'border-emerald-400/80 bg-emerald-500/20 text-emerald-100';
                    badgeText = 'الصحيحة ✓';
                  }

                  return (
                    <button
                      key={`${opt}-${idx}`}
                      type="button"
                      onClick={() => setPickedOption(opt)}
                      className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-5 py-4 text-right text-lg sm:text-xl font-black transition ${styleClass}`}
                    >
                      <span>
                        <span className="ml-2 text-slate-400">{idx + 1}.</span>
                        {opt}
                      </span>
                      {badgeText && (
                        <span className="shrink-0 rounded-lg bg-black/35 px-2.5 py-1 text-xs sm:text-sm font-black">
                          {badgeText}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedOption !== null && (
                <div
                  className={`mt-6 rounded-2xl border-2 p-4 text-lg sm:text-xl font-black ${
                    isPickedCorrect
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-rose-400 bg-rose-500/20 text-rose-200'
                  }`}
                >
                  {isPickedCorrect
                    ? `نتيجة الاختيار: إجابة صحيحة ✓ (${pickedOption})`
                    : `نتيجة الاختيار: إجابة خاطئة ✕ — اخترت: (${pickedOption})`}
                </div>
              )}

              {showAnswer && (
                <div
                  style={{
                    borderColor: config.goldColor,
                    backgroundColor: `${config.goldColor}22`,
                    color: '#fef08a',
                  }}
                  className="mt-4 rounded-2xl border-2 p-4 text-lg sm:text-xl font-black"
                >
                  الإجابة المعتمدة: {currentQ.answer}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/80 pt-5">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAnswer((v) => !v)}
                    style={{ backgroundColor: config.goldColor }}
                    className="rounded-2xl px-6 py-3 text-base font-black text-slate-950 hover:opacity-95"
                  >
                    {showAnswer ? 'إخفاء الإجابة' : 'كشف الإجابة'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    style={{
                      borderColor: config.blueColor,
                      backgroundColor: `${config.blueColor}22`,
                    }}
                    className="rounded-2xl border px-5 py-3 text-base font-bold text-sky-200 hover:opacity-90"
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
                    className="rounded-2xl border border-slate-600 bg-slate-800 px-5 py-3 text-base font-black text-white hover:bg-slate-700"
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
                    style={{
                      background: `linear-gradient(135deg, ${config.purpleColor}, ${config.blueColor})`,
                    }}
                    className="platinum-shine rounded-2xl px-6 py-3 text-base font-black text-white hover:opacity-95"
                  >
                    السؤال التالي ←
                  </button>
                </div>
              </div>
            </div>

            {/* إضافة سؤال سريع */}
            <form
              onSubmit={handleAddQuestion}
              style={{
                backgroundColor: config.panelColor,
                borderColor: `${config.grayColor}66`,
              }}
              className="w-full rounded-3xl border-2 p-6"
            >
              <h3 className="mb-3 text-xl font-black text-slate-100">
                إضافة سؤال جديد إلى «{activeGame.title}»
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <input
                  type="text"
                  placeholder="اكتب السؤال هنا..."
                  value={customQ}
                  onChange={(e) => setCustomQ(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-base text-white"
                />
                <input
                  type="text"
                  placeholder="الخيارات مفصولة بفاصلة"
                  value={customOpts}
                  onChange={(e) => setCustomOpts(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-base text-white"
                />
                <input
                  type="text"
                  placeholder="الإجابة الصحيحة"
                  value={customAns}
                  onChange={(e) => setCustomAns(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-base text-white"
                />
              </div>
              <button
                type="submit"
                style={{ backgroundColor: config.silverColor }}
                className="mt-4 rounded-xl px-6 py-2.5 text-base font-black text-slate-950 hover:opacity-95"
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