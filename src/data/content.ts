import { img } from "../config";

export const NAV_ITEMS = [
  { id: "message", label: "الرسالة" },
  { id: "guardians", label: "حماة الديار" },
  { id: "vigil", label: "عيون لا تنام" },
  { id: "letters", label: "رسائل وفاء" },
  { id: "quiz", label: "المسابقة" },
  { id: "share", label: "شاركنا الفخر" },
  { id: "gallery", label: "معرض العز" },
] as const;

export const SECTION_IDS = ["home", ...NAV_ITEMS.map((n) => n.id), "finale"];

export const VALUES = [
  { title: "التضحية", text: "أن يُقدَّم الوطن على الراحة، ويُقدَّم الواجب على الرغبة." },
  { title: "الواجب", text: "عهدٌ يُؤدّى بصمت، وأمانة تُحمل بشرف في كل حال." },
  { title: "الوفاء", text: "كلمة شكر تصل، ودعاء يُرفع، وذكرٌ طيب لا يغيب." },
  { title: "الانتماء", text: "أن نشعر أن هذه الأرض بيتنا، وأن حمايتها شرف لكل من يعيش عليها." },
];

export type Sector = {
  id: string;
  title: string;
  tag: string;
  text: string;
  image: string;
  position?: string;
};

export const SECTORS: Sector[] = [
  {
    id: "land",
    title: "القوات البرية",
    tag: "ثبات",
    text: "ثباتٌ على الأرض وحضورٌ يمنح الوطن طمأنينته. رجالٌ يحملون أمانة الدفاع عن تراب المملكة بانضباط وإخلاص.",
    image: img("land.jpg"),
    position: "60% 50%",
  },
  {
    id: "air",
    title: "القوات الجوية",
    tag: "سموّ",
    text: "عيونٌ في السماء وحرصٌ على سلامة الأجواء. حضورٌ يعلو بالوطن، ويجسّد معاني الدقة والانضباط والاستعداد.",
    image: img("air.jpg"),
    position: "50% 50%",
  },
  {
    id: "navy",
    title: "القوات البحرية",
    tag: "صبر",
    text: "على امتداد السواحل والمياه، رجالٌ يصونون البحر الذي يصل الوطن بالعالم، بصبر الملّاحين وعزيمتهم.",
    image: img("navy.jpg"),
    position: "55% 50%",
  },
  {
    id: "airdefense",
    title: "الدفاع الجوي",
    tag: "يقظة",
    text: "يقظةٌ لا تنقطع تحرس سماء الوطن وتحمي الناس والمدن. عملٌ هادئ في ظاهره، عظيم في أثره.",
    image: img("airdefense.jpg"),
    position: "50% 50%",
  },
  {
    id: "border",
    title: "حرس الحدود",
    tag: "رباط",
    text: "على أطراف الوطن حيث تلتقي الرمال بالأفق، رجالٌ يقفون على الثغور، يحفظون حدود المملكة وأمن أهلها.",
    image: img("border.jpg"),
    position: "50% 50%",
  },
];

export const VIGIL_STAGES = [
  { word: "عيون لا تنام", line: "لتنام الأوطان آمنة.", kicker: "حين يهدأ كل شيء" },
  { word: "اليقظة", line: "حين ينام الناس مطمئنين، تبقى عيونٌ ساهرة لا تعرف الغفلة.", kicker: "الأولى" },
  { word: "الاستعداد", line: "جاهزيةٌ دائمة لا تنتظر إعلانًا، وقلبٌ حاضر قبل أن يُطلب.", kicker: "الثانية" },
  { word: "المسؤولية", line: "أمانة وطنٍ بأكمله، يحملها جندي بثبات وصمت وإيمان.", kicker: "الثالثة" },
];

export type LetterKind = "thanks" | "respect" | "dua";

export const LETTER_KINDS: { id: LetterKind; label: string; glyph: string }[] = [
  { id: "thanks", label: "شكر", glyph: "❝" },
  { id: "respect", label: "تقدير", glyph: "✦" },
  { id: "dua", label: "دعاء", glyph: "☾" },
];

export type Letter = {
  id: string;
  kind: LetterKind;
  text: string;
  from: string;
  mine?: boolean;
};

export const SEED_LETTERS: Letter[] = [
  { id: "s1", kind: "thanks", from: "من أمٍّ", text: "شكرًا لأنكم تتركون دفء بيوتكم لنبقى نحن في دفء بيوتنا. لن تفي الكلمات حقكم، لكنها أقلّ ما نقدّمه." },
  { id: "s2", kind: "dua", from: "من جدّة", text: "اللهم احفظ جنود بلادنا، وثبّت أقدامهم، وسدّد خطاهم، وردّهم إلى أهلهم سالمين غانمين." },
  { id: "s3", kind: "respect", from: "من معلّمة", text: "تقديرنا لكم لا يُقاس بالكلمات؛ هو في صمتنا حين نراكم، وفي ابتسامتنا حين نذكركم." },
  { id: "s4", kind: "thanks", from: "من شابّ", text: "كبرتُ وأنا أرى في عيني أبي احترامًا خاصًا لكل من يرتدي الزي العسكري. اليوم فهمتُ معناه. شكرًا لأنكم تحمون طفولتنا." },
  { id: "s5", kind: "respect", from: "من طالب جامعي", text: "أنتم الجبل الذي يستند إليه الوطن. ثباتكم يعلّمنا أن الشموخ موقفٌ قبل أن يكون كلمة." },
  { id: "s6", kind: "dua", from: "من أخت", text: "يا رب كما حفظوا لنا أمننا فاحفظهم، وكما أسهروا عيونهم فاجعل لهم من كل خوفٍ أمانًا." },
  { id: "s7", kind: "thanks", from: "من مقيمٍ يحب هذه الأرض", text: "عشتُ في هذه الأرض سنوات، وشعرتُ فيها بالأمان. شكرًا لمن يصنعون هذا الأمان بسهرهم." },
  { id: "s8", kind: "respect", from: "من أب", text: "في الأعياد يجتمع الناس، وتغيبون أنتم عن موائد أهلكم. تقديرنا لتلك المقاعد التي ننظر إليها بعين الامتنان." },
  { id: "s9", kind: "dua", from: "من شابة", text: "اللهم اجعل الأمن والأمان في وطننا، واحفظ من يسهرون لحمايته، وأقرّ أعينهم بمن يحبّون." },
];

export const PHRASES = [
  "يا مال العز.. فخرٌ لا ينتهي",
  "رجالٌ صدقوا ما عاهدوا الوطن عليه",
  "حماة الديار.. عزٌّ وأمان",
  "بكم نطمئن وبكم نفخر",
  "دمتم سندًا للوطن",
];

export type QuizItem = {
  q: string;
  options: string[];
  answer: number; // index of correct option in `options`
  note: string;
};

export const QUIZ: QuizItem[] = [
  {
    q: "ما عاصمة المملكة العربية السعودية؟",
    options: ["الرياض", "جدة", "الدمام", "المدينة المنورة"],
    answer: 0,
    note: "الرياض هي عاصمة المملكة ومقرّ الحكم فيها.",
  },
  {
    q: "ما اللون الأساسي للعلم السعودي؟",
    options: ["الأبيض", "الأخضر", "الأحمر", "الأزرق"],
    answer: 1,
    note: "العلم السعودي أخضر، وعليه كلمة التوحيد وسيفٌ مسلول.",
  },
  {
    q: "لماذا لا يُنكَّس العلم السعودي؟",
    options: [
      "لأنه مصنوع من قماش خاص",
      "لأنه يحمل كلمة التوحيد",
      "لأنه يرفرف في الأماكن العالية فقط",
      "لأن ذلك غير معروف عالميًا",
    ],
    answer: 1,
    note: "يحمل العلم كلمة التوحيد، ولذلك لا يُنكَّس إجلالًا لها.",
  },
  {
    q: "ما الرمزان اللذان يظهران في شعار المملكة؟",
    options: ["نخلة وسيفان متقاطعان", "نجمة وهلال", "صقر ونخلة", "جبل وبحر"],
    answer: 0,
    note: "يتضمن شعار المملكة نخلةً وسيفين متقاطعين.",
  },
  {
    q: "أي قيمة تعبّر عن بذل الجندي نفسه وراحته من أجل وطنه؟",
    options: ["التضحية", "المنافسة", "التمهّل", "الاستراحة"],
    answer: 0,
    note: "التضحية هي أسمى صور الانتماء؛ تقديم الوطن على كل شيء.",
  },
  {
    q: "أي جهة يرتبط عملها بحفظ الحدود والثغور؟",
    options: ["حرس الحدود", "المتاحف الوطنية", "الأرصاد الجوية", "هيئة الاتصالات"],
    answer: 0,
    note: "يقف رجال حرس الحدود على أطراف الوطن حافظين لحدوده وأمن أهله.",
  },
  {
    q: "ما البحران اللذان تطلّ عليهما المملكة؟",
    options: [
      "البحر المتوسط وبحر العرب",
      "البحر الأحمر والخليج العربي",
      "البحر الأسود وبحر قزوين",
      "بحر العرب والمحيط الهندي",
    ],
    answer: 1,
    note: "تطلّ المملكة على البحر الأحمر غربًا والخليج العربي شرقًا.",
  },
  {
    q: "أي مدينة من المدن التالية تقع على ساحل البحر الأحمر؟",
    options: ["بريدة", "أبها", "جدة", "الخرج"],
    answer: 2,
    note: "جدة مدينة ساحلية تطلّ على البحر الأحمر.",
  },
  {
    q: "ما الذي يعنيه الدفاع الجوي بصورة عامة؟",
    options: [
      "حماية الأجواء والمدن والسكان من الأخطار القادمة من السماء",
      "تنظيم الرحلات السياحية",
      "إدارة المطارات التجارية",
      "تقديم النشرات الجوية",
    ],
    answer: 0,
    note: "الدفاع الجوي يقظةٌ تحمي سماء الوطن وأهله.",
  },
  {
    q: "كيف يمكن لكل مواطن ومقيم أن يعبّر عن وفائه لجنود الوطن؟",
    options: [
      "بالشكر والدعاء والتقدير والمحافظة على أمن الوطن",
      "بتجاهل الأنظمة",
      "بنشر الشائعات",
      "بالتشكيك في الجهود",
    ],
    answer: 0,
    note: "الوفاء كلمةٌ طيبة، ودعاءٌ صادق، وحرصٌ على أمن الوطن واستقراره.",
  },
];

export type GalleryItem = {
  id: string;
  type: "image" | "video";
  src: string;
  poster?: string;
  title: string;
  user?: boolean;
  /** عناصر الجلسة (ملفات الجهاز) لا تُحفظ بعد إغلاق الصفحة */
  session?: boolean;
};

export const SEED_GALLERY: GalleryItem[] = [
  { id: "g1", type: "image", src: img("land.jpg"), title: "ثباتٌ على الأرض" },
  { id: "g2", type: "image", src: "https://images.pexels.com/photos/4533241/pexels-photo-4533241.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400", title: "عرضٌ وطني" },
  { id: "g3", type: "video", src: "https://videos.pexels.com/video-files/13786581/13786581-hd_1920_1080_25fps.mp4", poster: "https://images.pexels.com/videos/13786581/pexels-photo-13786581.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200", title: "راية المملكة" },
  { id: "g4", type: "image", src: img("air.jpg"), title: "في أجواء الوطن" },
  { id: "g5", type: "image", src: "https://images.pexels.com/photos/16136381/pexels-photo-16136381.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=900", title: "راية الوطن في ليل المدينة" },
  { id: "g6", type: "image", src: img("navy.jpg"), title: "على امتداد البحر" },
  { id: "g7", type: "image", src: img("border.jpg"), title: "على الثغور" },
  { id: "g8", type: "video", src: "https://videos.pexels.com/video-files/4607635/4607635-hd_1920_1080_30fps.mp4", poster: "https://images.pexels.com/videos/4607635/pexels-photo-4607635.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200", title: "راية تخفق في الريح" },
  { id: "g9", type: "image", src: "https://images.pexels.com/photos/12861279/pexels-photo-12861279.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400", title: "رايات خفّاقة" },
  { id: "g10", type: "image", src: img("airdefense.jpg"), title: "ليلٌ ساهر" },
];
