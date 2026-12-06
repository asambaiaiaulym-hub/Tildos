// TilDos — Сөздіктің көптілді аудармасы + сөздердің суреттері
// =========================================================================
// Қазақша мәтін -> [en, tr, uz, ky, zh]. Орысша аударма data.js / barys-ai.js ішінде тұр (ru).
// Жаңа сөз қосқанда осы тізімге бір жол қосыңыз: ["қазақша", "en", "tr", "uz", "ky", "zh"].
// Аудармасы жоқ жазба (мысалы, Барыс ИИ ұсынған жаңа фраза) орысша көрсетіледі.
// =========================================================================
const DICT_ROWS = [
  // --- Негізгі фразалар ---
  ["Сәлеметсіз бе!", "Hello!", "Merhaba!", "Assalomu alaykum!", "Саламатсызбы!", "您好！"],
  ["Рақмет!", "Thank you!", "Teşekkürler!", "Rahmat!", "Рахмат!", "谢谢！"],
  ["Кешіріңіз.", "Excuse me. / Sorry.", "Affedersiniz.", "Kechirasiz.", "Кечиресиз.", "对不起。/ 打扰一下。"],
  ["Қалыңыз қалай?", "How are you?", "Nasılsınız?", "Ahvolingiz qanday?", "Кандайсыз?", "您好吗？"],
  ["Жақсы, рақмет.", "Fine, thank you.", "İyiyim, teşekkürler.", "Yaxshi, rahmat.", "Жакшы, рахмат.", "很好，谢谢。"],
  ["Түсінбедім, қайталаңызшы.", "I didn't understand, please repeat.", "Anlamadım, tekrar eder misiniz?", "Tushunmadim, takrorlab bering.", "Түшүнгөн жокмун, кайталап коюңузчу.", "我没听懂，请再说一遍。"],
  ["Баяу сөйлеңізші.", "Please speak slowly.", "Lütfen yavaş konuşun.", "Sekinroq gapiring.", "Жайыраак сүйлөңүзчү.", "请说慢一点。"],
  ["Бұл қанша тұрады?", "How much is this?", "Bu ne kadar?", "Bu qancha turadi?", "Мунун баасы канча?", "这个多少钱？"],
  ["Менің атым Айым.", "My name is Aiym.", "Benim adım Ayım.", "Mening ismim Ayim.", "Менин атым Айым.", "我叫阿依姆。"],
  ["Сау болыңыз!", "Goodbye!", "Hoşça kalın!", "Xayr! Salomat bo'ling!", "Кош болуңуз!", "再见！"],

  // --- Жағдаят фразалары (Барыс ИИ) ---
  ["Сенбі күні кітапхана нешеде ашылады?", "What time does the library open on Saturday?", "Kütüphane cumartesi saat kaçta açılıyor?", "Kutubxona shanba kuni soat nechada ochiladi?", "Китепкана ишемби күнү саат канчада ачылат?", "图书馆周六几点开门？"],
  ["Кітапты үйге алуға бола ма?", "Can I take the book home?", "Kitabı eve götürebilir miyim?", "Kitobni uyga olib ketsam bo'ladimi?", "Китепти үйгө алып кетсем болобу?", "可以把书带回家吗？"],
  ["Неше күнге береді?", "For how many days do you lend it?", "Kaç günlüğüne veriyorsunuz?", "Necha kunga berasiz?", "Канча күнгө берилет?", "可以借几天？"],
  ["Түскі ас қанша тұрады?", "How much is lunch?", "Öğle yemeği ne kadar?", "Tushlik qancha turadi?", "Түшкү тамак канча турат?", "午餐多少钱？"],
  ["Студенттерге жеңілдік бар ма?", "Is there a student discount?", "Öğrenci indirimi var mı?", "Talabalarga chegirma bormi?", "Студенттерге арзандатуу барбы?", "学生有优惠吗？"],
  ["Маған бір палау беріңізші.", "One plov for me, please.", "Bana bir pilav verir misiniz?", "Menga bitta palov bering.", "Мага бир палоо бериңизчи.", "请给我一份抓饭。"],
  ["Баяндамаң өте қызықты болды!", "Your presentation was very interesting!", "Sunumun çok ilginçti!", "Ma'ruzang juda qiziqarli bo'ldi!", "Баяндамаң абдан кызыктуу болду!", "你的报告非常有趣！"],
  ["Слайдтарың қандай әдемі!", "How beautiful your slides are!", "Slaytların ne kadar güzel!", "Slaydlaring qanday chiroyli!", "Слайддарың кандай кооз!", "你的幻灯片真漂亮！"],
  ["Оны қай бағдарламада жасадың?", "Which program did you make it in?", "Bunu hangi programda yaptın?", "Buni qaysi dasturda qilding?", "Муну кайсы программада жасадың?", "你是用什么软件做的？"],
  ["Менің бөлмем 214-ші.", "My room is number 214.", "Benim odam 214 numara.", "Mening xonam 214-chi.", "Менин бөлмөм 214-чү.", "我的房间是214号。"],
  ["Бөлмемде шам жанбай тұр.", "The light in my room doesn't work.", "Odamdaki lamba yanmıyor.", "Xonamda chiroq yonmayapti.", "Бөлмөмдө лампа күйбөй жатат.", "我房间的灯不亮。"],
  ["Кір жуатын бөлме нешеге дейін ашық?", "Until what time is the laundry room open?", "Çamaşırhane saat kaça kadar açık?", "Kir yuvish xonasi soat nechagacha ochiq?", "Кир жуучу бөлмө саат канчага чейин ачык?", "洗衣房开到几点？"],
  ["Кешіріңіз, ең жақын аялдама қайда?", "Excuse me, where is the nearest bus stop?", "Affedersiniz, en yakın durak nerede?", "Kechirasiz, eng yaqin bekat qayerda?", "Кечиресиз, эң жакын аялдама кайда?", "请问，最近的车站在哪里？"],
  ["Университетке қай автобус барады?", "Which bus goes to the university?", "Üniversiteye hangi otobüs gidiyor?", "Universitetga qaysi avtobus boradi?", "Университетке кайсы автобус барат?", "哪路公交车去大学？"],
  ["Жаяу қанша уақыт кетеді?", "How long does it take on foot?", "Yürüyerek ne kadar sürer?", "Piyoda qancha vaqt ketadi?", "Жөө канча убакыт кетет?", "步行要多久？"],
  ["Маған бір капучино беріңізші.", "One cappuccino for me, please.", "Bana bir kapuçino verir misiniz?", "Menga bitta kapuchino bering.", "Мага бир капучино бериңизчи.", "请给我一杯卡布奇诺。"],
  ["Орташа көлемін алайын.", "I'll take the medium size.", "Orta boy alayım.", "O'rtacha hajmini olay.", "Орточо өлчөмүн алайын.", "我要中杯。"],
  ["Картамен төлеуге бола ма?", "Can I pay by card?", "Kartla ödeyebilir miyim?", "Karta bilan to'lasam bo'ladimi?", "Карта менен төлөсөм болобу?", "可以刷卡吗？"],
  ["Бүгін күнім жақсы өтті.", "My day went well today.", "Bugün günüm iyi geçti.", "Bugun kunim yaxshi o'tdi.", "Бүгүн күнүм жакшы өттү.", "今天过得很好。"],
  ["Мен университетте оқимын.", "I study at a university.", "Üniversitede okuyorum.", "Men universitetda o'qiyman.", "Мен университетте окуйм.", "我在大学读书。"],
  ["Бос уақытымда кітап оқимын.", "I read books in my free time.", "Boş zamanlarımda kitap okurum.", "Bo'sh vaqtimda kitob o'qiyman.", "Бош убагымда китеп окуйм.", "我空闲时看书。"],

  // --- Сабақтан үйренген сөздер ---
  ["Менің атым...", "My name is...", "Benim adım...", "Mening ismim...", "Менин атым...", "我叫……"],
  ["Сенің атың кім?", "What's your name?", "Adın ne?", "Isming nima?", "Сенин атың ким?", "你叫什么名字？"],
  ["Жақсымын", "I'm fine", "İyiyim", "Yaxshiman", "Жакшымын", "我很好"],
  ["Шаршадым", "I'm tired", "Yoruldum", "Charchadim", "Чарчадым", "我累了"],
  ["Көңіл-күйім керемет", "My mood is great", "Ruh halim harika", "Kayfiyatim a'lo", "Маанайым эң сонун", "我心情很好"],
  ["Сау бол!", "Bye!", "Hoşça kal!", "Xayr!", "Кош!", "再见！"],
  ["Кездескенше!", "See you!", "Görüşürüz!", "Ko'rishguncha!", "Көрүшкөнчө!", "回头见！"],
  ["Қайырлы түн!", "Good night!", "İyi geceler!", "Xayrli tun!", "Түнүңүз тынч болсун!", "晚安！"],
  ["Бір, екі, үш", "One, two, three", "Bir, iki, üç", "Bir, ikki, uch", "Бир, эки, үч", "一、二、三"],
  ["Қанша тұрады?", "How much is it?", "Ne kadar?", "Qancha turadi?", "Канча турат?", "多少钱？"],
  ["Жеңілдік бар ма?", "Is there a discount?", "İndirim var mı?", "Chegirma bormi?", "Арзандатуу барбы?", "有优惠吗？"],
  ["Ыстық шай", "Hot tea", "Sıcak çay", "Issiq choy", "Ысык чай", "热茶"],
  ["Сағат неше?", "What time is it?", "Saat kaç?", "Soat necha?", "Саат канча?", "现在几点？"],
  ["Бүгін", "Today", "Bugün", "Bugun", "Бүгүн", "今天"],
  ["Ертең", "Tomorrow", "Yarın", "Ertaga", "Эртең", "明天"],
  ["Кеше", "Yesterday", "Dün", "Kecha", "Кечээ", "昨天"],
  ["Кітаптар", "Books", "Kitaplar", "Kitoblar", "Китептер", "书（复数）"],
  ["Мектептер", "Schools", "Okullar", "Maktablar", "Мектептер", "学校（复数）"],
  ["Мектепте", "At school", "Okulda", "Maktabda", "Мектепте", "在学校"],
  ["Үйге", "Home (to home)", "Eve", "Uyga", "Үйгө", "回家"],
  ["Қаладан", "From the city", "Şehirden", "Shahardan", "Шаардан", "从城里"],
  ["Қайда?", "Where?", "Nerede?", "Qayerda?", "Кайда?", "在哪里？"],
  ["Қашан?", "When?", "Ne zaman?", "Qachon?", "Качан?", "什么时候？"],
  ["Неге?", "Why?", "Neden?", "Nega?", "Эмне үчүн?", "为什么？"],
  ["Оңға", "To the right", "Sağa", "O'ngga", "Оңго", "向右"],
  ["Солға", "To the left", "Sola", "Chapga", "Солго", "向左"],
  ["Тура", "Straight", "Düz", "To'g'ri", "Түз", "直走"],
  ["Келесі аялдама", "Next stop", "Sonraki durak", "Keyingi bekat", "Кийинки аялдама", "下一站"],
  ["Жол ақысы", "Fare", "Yol ücreti", "Yo'l haqi", "Жол акысы", "车费"],
  ["Түсемін", "I'm getting off", "İniyorum", "Tushaman", "Түшөм", "我下车"],

  // --- Тақырып бойынша сөздер ---
  ["нан", "bread", "ekmek", "non", "нан", "面包"],
  ["су", "water", "su", "suv", "суу", "水"],
  ["шай", "tea", "çay", "choy", "чай", "茶"],
  ["алма", "apple", "elma", "olma", "алма", "苹果"],
  ["ет", "meat", "et", "go'sht", "эт", "肉"],
  ["сүт", "milk", "süt", "sut", "сүт", "牛奶"],
  ["қарбыз", "watermelon", "karpuz", "tarvuz", "дарбыз", "西瓜"],
  ["бал", "honey", "bal", "asal", "бал", "蜂蜜"],
  ["кітап", "book", "kitap", "kitob", "китеп", "书"],
  ["қалам", "pen", "kalem", "qalam", "калем", "笔"],
  ["дәптер", "notebook", "defter", "daftar", "дептер", "本子"],
  ["мұғалім", "teacher", "öğretmen", "o'qituvchi", "мугалим", "老师"],
  ["сабақ", "lesson", "ders", "dars", "сабак", "课"],
  ["сөмке", "bag", "çanta", "sumka", "сумка", "包"],
  ["сағат", "watch, clock", "saat", "soat", "саат", "钟表"],
  ["компьютер", "computer", "bilgisayar", "kompyuter", "компьютер", "电脑"],
  ["көше", "street", "sokak, cadde", "ko'cha", "көчө", "街道"],
  ["аялдама", "bus stop", "durak", "bekat", "аялдама", "车站"],
  ["автобус", "bus", "otobüs", "avtobus", "автобус", "公交车"],
  ["дүкен", "shop", "dükkân, mağaza", "do'kon", "дүкөн", "商店"],
  ["дәріхана", "pharmacy", "eczane", "dorixona", "дарыкана", "药店"],
  ["аурухана", "hospital", "hastane", "kasalxona", "оорукана", "医院"],
  ["саябақ", "park", "park", "park", "сейил бак", "公园"],
  ["үй", "house, home", "ev", "uy", "үй", "家，房子"],
  ["ана", "mother", "anne", "ona", "эне", "妈妈"],
  ["әке", "father", "baba", "ota", "ата", "爸爸"],
  ["әже", "grandmother", "büyükanne, nine", "buvi", "чоң эне", "奶奶"],
  ["ата", "grandfather", "büyükbaba, dede", "bobo", "чоң ата", "爷爷"],
  ["бала", "child", "çocuk", "bola", "бала", "孩子"],
  ["дос", "friend", "arkadaş, dost", "do'st", "дос", "朋友"],
  ["мысық", "cat", "kedi", "mushuk", "мышык", "猫"],
  ["ит", "dog", "köpek", "it, kuchuk", "ит", "狗"],
  ["күн", "sun", "güneş", "quyosh", "күн", "太阳"],
  ["жаңбыр", "rain", "yağmur", "yomg'ir", "жамгыр", "雨"],
  ["қар", "snow", "kar", "qor", "кар", "雪"],
  ["тау", "mountain", "dağ", "tog'", "тоо", "山"],
  ["өзен", "river", "nehir", "daryo", "дарыя", "河"],
  ["гүл", "flower", "çiçek", "gul", "гүл", "花"],
  ["ағаш", "tree", "ağaç", "daraxt", "дарак", "树"],
  ["ай", "moon", "ay", "oy", "ай", "月亮"]
];
const DICT_LANG_IDX = { en: 1, tr: 2, uz: 3, ky: 4, zh: 5 };
const DICT_TR = new Map(DICT_ROWS.map(r => [r[0], r]));

// Сөзді таңдалған тілде қайтарады (ru — деректегі аударма; жоқ болса — орысша)
function dictTr(o, lang) {
  if (!lang || lang === "ru") return o.ru;
  const r = DICT_TR.get(o.kz);
  const v = r && r[DICT_LANG_IDX[lang]];
  return v || o.ru;
}

// Сөздердің суреттері (тақырыптық сөздер). Фразаларға пайдаланушы өз фотосын қоса алады.
const WORD_PIC = {
  "нан": "🍞", "су": "💧", "шай": "🍵", "алма": "🍎", "ет": "🥩", "сүт": "🥛", "қарбыз": "🍉", "бал": "🍯",
  "кітап": "📖", "қалам": "🖊️", "дәптер": "📓", "мұғалім": "👩‍🏫", "сабақ": "🏫", "сөмке": "🎒", "сағат": "⏰", "компьютер": "💻",
  "көше": "🛣️", "аялдама": "🚏", "автобус": "🚌", "дүкен": "🛒", "дәріхана": "💊", "аурухана": "🏥", "саябақ": "🌳", "үй": "🏠",
  "ана": "👩", "әке": "👨", "әже": "👵", "ата": "👴", "бала": "🧒", "дос": "🤝", "мысық": "🐱", "ит": "🐶",
  "күн": "☀️", "жаңбыр": "🌧️", "қар": "❄️", "тау": "⛰️", "өзен": "🏞️", "гүл": "🌸", "ағаш": "🌲", "ай": "🌙",
  // Сабақ сөздері мен фразалар
  "Ыстық шай": "🍵", "Бүгін": "📅", "Ертең": "🗓️", "Кеше": "⏪", "Кітаптар": "📚", "Мектептер": "🏫", "Мектепте": "🏫", "Үйге": "🏠",
  "Қаладан": "🏙️", "Оңға": "➡️", "Солға": "⬅️", "Тура": "⬆️", "Келесі аялдама": "🚏", "Жол ақысы": "🎟️", "Түсемін": "🚪",
  "Сағат неше?": "⏰", "Қанша тұрады?": "💰", "Бұл қанша тұрады?": "💰", "Жеңілдік бар ма?": "🏷️", "Бір, екі, үш": "🔢",
  "Сәлеметсіз бе!": "👋", "Рақмет!": "🙏", "Сау бол!": "👋", "Сау болыңыз!": "👋", "Қайырлы түн!": "🌙", "Жақсымын": "😊", "Шаршадым": "😴",
  "Маған бір палау беріңізші.": "🍛", "Маған бір капучино беріңізші.": "☕", "Түскі ас қанша тұрады?": "🍽️", "Картамен төлеуге бола ма?": "💳",
  "Университетке қай автобус барады?": "🚌", "Кешіріңіз, ең жақын аялдама қайда?": "🚏", "Мен университетте оқимын.": "🎓", "Бос уақытымда кітап оқимын.": "📖"
};

// Нақты фотолар: Wikipedia мақалаларының басты суреті (браузер интернеттен өзі жүктейді).
// қазақша сөз -> ағылшынша Wikipedia мақаласының атауы. Суреті табылмаса, эмодзи көрсетіледі.
// Басқа фото қойғыңыз келсе, WORD_PHOTO_URL ішіне тікелей сілтеме жазыңыз: "нан": "https://.../nan.jpg"
const WORD_WIKI = {
  "нан": "Bread", "су": "Water", "шай": "Tea", "алма": "Apple", "ет": "Meat", "сүт": "Milk", "қарбыз": "Watermelon", "бал": "Honey",
  "кітап": "Book", "қалам": "Pen", "дәптер": "Notebook", "мұғалім": "Teacher", "сабақ": "Classroom", "сөмке": "Backpack", "сағат": "Clock", "компьютер": "Computer",
  "көше": "Street", "аялдама": "Bus stop", "автобус": "Bus", "дүкен": "Supermarket", "дәріхана": "Pharmacy", "аурухана": "Hospital", "саябақ": "Park", "үй": "House",
  "ана": "Mother", "әке": "Father", "әже": "Grandparent", "ата": "Grandparent", "бала": "Child", "дос": "Friendship", "мысық": "Cat", "ит": "Dog",
  "күн": "Sun", "жаңбыр": "Rain", "қар": "Snow", "тау": "Mountain", "өзен": "River", "гүл": "Flower", "ағаш": "Tree", "ай": "Moon"
};
const WORD_PHOTO_URL = {};

// --- Фразалар мен сабақ сөздеріне де фото: [нақты тақырып, қосалқы тақырып] ---
// Біріншісінде сурет болмаса, екіншісі алынады (бөлімнің жалпы суреті).
const _w = (fb, o) => Object.entries(o).forEach(([k, t]) => { WORD_WIKI[k] = [t, fb]; });
// Негізгі фразалар
_w("Conversation", {
  "Сәлеметсіз бе!": "Handshake", "Рақмет!": "Gratitude", "Кешіріңіз.": "Apology", "Қалыңыз қалай?": "Smile", "Жақсы, рақмет.": "Thumb signal",
  "Түсінбедім, қайталаңызшы.": "Confusion", "Баяу сөйлеңізші.": "Public speaking", "Бұл қанша тұрады?": "Price", "Менің атым Айым.": "Name tag", "Сау болыңыз!": "Farewell"
});
// Кітапханада
_w("Library", { "Сенбі күні кітапхана нешеде ашылады?": "Saturday", "Кітапты үйге алуға бола ма?": "Book", "Неше күнге береді?": "Calendar" });
// Асханада
_w("Cafeteria", { "Түскі ас қанша тұрады?": "Lunch", "Студенттерге жеңілдік бар ма?": "Student", "Маған бір палау беріңізші.": "Pilaf" });
// Курстаспен
_w("Lecture", { "Баяндамаң өте қызықты болды!": "Public speaking", "Слайдтарың қандай әдемі!": "Presentation program", "Оны қай бағдарламада жасадың?": "Software" });
// Жатақханада
_w("Dormitory", { "Менің бөлмем 214-ші.": "Room", "Бөлмемде шам жанбай тұр.": "Incandescent light bulb", "Кір жуатын бөлме нешеге дейін ашық?": "Laundry" });
// Көшеде
_w("Street", { "Кешіріңіз, ең жақын аялдама қайда?": "Bus stop", "Университетке қай автобус барады?": "Bus", "Жаяу қанша уақыт кетеді?": "Walking" });
// Кофеханада
_w("Coffeehouse", { "Маған бір капучино беріңізші.": "Cappuccino", "Орташа көлемін алайын.": "Coffee", "Картамен төлеуге бола ма?": "Credit card" });
// Еркін әңгіме
_w("Friendship", { "Бүгін күнім жақсы өтті.": "Sunshine", "Мен университетте оқимын.": "University", "Бос уақытымда кітап оқимын.": "Reading" });
// Сабақтан үйренген сөздер
_w("Language", {
  "Менің атым...": "Name tag", "Сенің атың кім?": "Question", "Жақсымын": "Happiness", "Шаршадым": "Fatigue", "Көңіл-күйім керемет": "Joy",
  "Сау бол!": "Farewell", "Кездескенше!": "Farewell", "Қайырлы түн!": "Night", "Бір, екі, үш": "Number", "Қанша тұрады?": "Price",
  "Жеңілдік бар ма?": "Discounts and allowances", "Ыстық шай": "Tea", "Сағат неше?": "Clock", "Бүгін": "Calendar", "Ертең": "Sunrise", "Кеше": "Sunset",
  "Кітаптар": "Book", "Мектептер": "School", "Мектепте": "Classroom", "Үйге": "House", "Қаладан": "City", "Қайда?": "Map", "Қашан?": "Clock",
  "Неге?": "Question mark", "Оңға": "Arrow (symbol)", "Солға": "Arrow (symbol)", "Тура": "Road", "Келесі аялдама": "Bus stop", "Жол ақысы": "Ticket", "Түсемін": "Bus"
});

// =========================================================================
// ӘЛІПБИ: 42 әріп, әрқайсысына мысал сөз. [әріп, қазақша сөз, орысша]
// Қазақ тіліне тән 9 әріп ALPHA_SPECIAL ішінде. Мысал сөз бұрыннан сөздікте болса, аудармасы сол жерден алынады.
// =========================================================================
const ALPHA = [
  ["А", "алма", "яблоко"], ["Ә", "әже", "бабушка"], ["Б", "бал", "мёд"], ["В", "вокзал", "вокзал"], ["Г", "гүл", "цветок"],
  ["Ғ", "ғарыш", "космос"], ["Д", "дос", "друг"], ["Е", "ет", "мясо"], ["Ё", "ёлка", "ёлка"], ["Ж", "жаңбыр", "дождь"],
  ["З", "зат", "вещь"], ["И", "ит", "собака"], ["Й", "йогурт", "йогурт"], ["К", "кітап", "книга"], ["Қ", "қар", "снег"],
  ["Л", "лимон", "лимон"], ["М", "мысық", "кошка"], ["Н", "нан", "хлеб"], ["Ң", "таң", "рассвет"], ["О", "ойын", "игра"],
  ["Ө", "өзен", "река"], ["П", "піл", "слон"], ["Р", "рақмет", "спасибо"], ["С", "су", "вода"], ["Т", "тау", "гора"],
  ["У", "уақыт", "время"], ["Ұ", "ұшақ", "самолёт"], ["Ү", "үй", "дом"], ["Ф", "футбол", "футбол"], ["Х", "хат", "письмо"],
  ["Һ", "һәм", "и, также"], ["Ц", "цирк", "цирк"], ["Ч", "чемпион", "чемпион"], ["Ш", "шай", "чай"], ["Щ", "борщ", "борщ"],
  ["Ъ", "объект", "объект"], ["Ы", "ыдыс", "посуда"], ["І", "іні", "младший брат"], ["Ь", "альбом", "альбом"], ["Э", "экран", "экран"],
  ["Ю", "юбка", "юбка"], ["Я", "ядро", "ядро"]
];
const ALPHA_SPECIAL = "ӘҒҚҢӨҰҮҺІ";
// Жаңа мысал сөздердің аудармасы: [kz, en, tr, uz, ky, zh]  (қалғандары жоғарыда бар)
[
  ["вокзал", "train station", "gar", "vokzal", "вокзал", "火车站"],
  ["ғарыш", "space", "uzay", "koinot", "космос", "太空"],
  ["ёлка", "fir tree", "yılbaşı ağacı", "archa", "арча", "圣诞树"],
  ["зат", "thing, object", "nesne", "narsa", "нерсе", "东西"],
  ["йогурт", "yogurt", "yoğurt", "yogurt", "йогурт", "酸奶"],
  ["лимон", "lemon", "limon", "limon", "лимон", "柠檬"],
  ["таң", "dawn", "şafak", "tong", "таң", "黎明"],
  ["ойын", "game", "oyun", "o'yin", "оюн", "游戏"],
  ["піл", "elephant", "fil", "fil", "пил", "大象"],
  ["рақмет", "thank you", "teşekkürler", "rahmat", "рахмат", "谢谢"],
  ["уақыт", "time", "zaman", "vaqt", "убакыт", "时间"],
  ["ұшақ", "airplane", "uçak", "samolyot", "учак", "飞机"],
  ["футбол", "football", "futbol", "futbol", "футбол", "足球"],
  ["хат", "letter", "mektup", "xat", "кат", "信"],
  ["һәм", "and, also", "ve, ayrıca", "va, hamda", "жана", "和，以及"],
  ["цирк", "circus", "sirk", "sirk", "цирк", "马戏团"],
  ["чемпион", "champion", "şampiyon", "chempion", "чемпион", "冠军"],
  ["борщ", "borscht", "borş", "borsh", "борщ", "罗宋汤"],
  ["объект", "object", "nesne, obje", "ob'yekt", "объект", "对象"],
  ["ыдыс", "dishes, vessel", "kap kacak", "idish", "идиш", "器皿"],
  ["іні", "younger brother", "küçük erkek kardeş", "uka", "ини", "弟弟"],
  ["альбом", "album", "albüm", "albom", "альбом", "相册"],
  ["экран", "screen", "ekran", "ekran", "экран", "屏幕"],
  ["юбка", "skirt", "etek", "yubka", "юбка", "裙子"],
  ["ядро", "nucleus, core", "çekirdek", "yadro", "ядро", "核"],
  ["Жақсы, рақмет!", "Fine, thank you!", "İyiyim, teşekkürler!", "Yaxshi, rahmat!", "Жакшы, рахмат!", "很好，谢谢！"],
  ["Танысқаныма қуаныштымын", "Nice to meet you", "Tanıştığıma memnun oldum", "Tanishganimdan xursandman", "Таанышканыма кубанычтамын", "很高兴认识你"],
  ["Бес жүз теңге", "Five hundred tenge", "Beş yüz tenge", "Besh yuz tenge", "Беш жүз теңге", "五百坚戈"],
  ["Мен қазақша сөйлеймін", "I speak Kazakh", "Ben Kazakça konuşuyorum", "Men qozoqcha gapiraman", "Мен казакча сүйлөймүн", "我说哈萨克语"],
  ["Кітаптар үстелде жатыр", "The books are on the table", "Kitaplar masanın üstünde", "Kitoblar stol ustida yotibdi", "Китептер үстөлдө жатат", "书在桌子上"],
  ["Кешіріңіз, аялдама қайда?", "Excuse me, where is the bus stop?", "Affedersiniz, durak nerede?", "Kechirasiz, bekat qayerda?", "Кечиресиз, аялдама кайда?", "请问，车站在哪里？"],
  ["Тура жүріңіз", "Go straight", "Düz gidin", "To'g'ri yuring", "Түз жүрүңүз", "请直走"],
  ["Оңға бұрылыңыз", "Turn right", "Sağa dönün", "O'ngga buriling", "Оңго бурулуңуз", "请右转"],
  ["Келесі аялдамада түсемін", "I'm getting off at the next stop", "Bir sonraki durakta ineceğim", "Keyingi bekatda tushaman", "Кийинки аялдамада түшөм", "我在下一站下车"],
  ["Сәлеметсіз бе! Кітапханаға қош келдіңіз. Сізге қалай көмектесе аламын?", "Hello! Welcome to the library. How can I help you?", "Merhaba! Kütüphaneye hoş geldiniz. Size nasıl yardımcı olabilirim?", "Assalomu alaykum! Kutubxonaga xush kelibsiz. Sizga qanday yordam bera olaman?", "Саламатсызбы! Китепканага кош келиңиз. Сизге кантип жардам берейин?", "您好！欢迎来到图书馆。有什么可以帮您的吗？"],
  ["Сенбі күні кітапхана сағат 10:00-ден 16:00-ге дейін жұмыс істейді.", "On Saturday the library is open from 10:00 to 16:00.", "Kütüphane cumartesi 10:00 ile 16:00 arasında açık.", "Shanba kuni kutubxona soat 10:00 dan 16:00 gacha ishlaydi.", "Ишемби күнү китепкана саат 10:00дөн 16:00гө чейин иштейт.", "周六图书馆开放时间为10:00到16:00。"],
  ["Иә, болады. Студенттік билетіңізді көрсетсеңіз, кітапты екі аптаға береміз.", "Yes, you can. Show your student card and we'll lend the book for two weeks.", "Evet, olur. Öğrenci kartınızı gösterirseniz kitabı iki haftalığına veririz.", "Ha, bo'ladi. Talaba biletingizni ko'rsatsangiz, kitobni ikki haftaga beramiz.", "Ооба, болот. Студенттик билетиңизди көрсөтсөңүз, китепти эки жумага беребиз.", "可以。出示学生证，我们可以把书借给您两周。"],
  ["Оқасы жоқ! Тағы келіңіз.", "No problem! Come again.", "Sorun değil! Yine gelin.", "Hechqisi yo'q! Yana keling.", "Эч нерсе эмес! Дагы келиңиз.", "不客气！欢迎再来。"],
  ["Сәлеметсіз бе! Бүгін ет, палау және жасымық сорпасы бар. Не аласыз?", "Hello! Today we have meat, plov and lentil soup. What will you have?", "Merhaba! Bugün et, pilav ve mercimek çorbası var. Ne alırsınız?", "Assalomu alaykum! Bugun go'sht, palov va yasmiq sho'rva bor. Nima olasiz?", "Саламатсызбы! Бүгүн эт, палоо жана жасмык шорпосу бар. Эмне аласыз?", "您好！今天有肉、手抓饭和扁豆汤。您要点什么？"],
  ["Кешенді түскі ас 1500 теңге тұрады: сорпа, палау және шай.", "The set lunch costs 1500 tenge: soup, plov and tea.", "Komple öğle yemeği 1500 tenge: çorba, pilav ve çay.", "Kompleks tushlik 1500 tenge turadi: sho'rva, palov va choy.", "Комплекстүү түшкү тамак 1500 теңге турат: шорпо, палоо жана чай.", "套餐午饭1500坚戈：汤、手抓饭和茶。"],
  ["Иә, студенттік билет болса, он пайыз жеңілдік бар.", "Yes, with a student card there's a ten percent discount.", "Evet, öğrenci kartıyla yüzde on indirim var.", "Ha, talaba bileti bo'lsa, o'n foiz chegirma bor.", "Ооба, студенттик билет болсо, он пайыз жеңилдик бар.", "有，出示学生证可享九折。"],
  ["Жақсы! Барлығы 1350 теңге. Ас болсын!", "Great! That's 1350 tenge in total. Enjoy your meal!", "Güzel! Toplam 1350 tenge. Afiyet olsun!", "Yaxshi! Hammasi 1350 tenge. Yoqimli ishtaha!", "Жакшы! Баары 1350 теңге. Ас болсун!", "好的！一共1350坚戈。请慢用！"],
  ["Уф, баяндамам бітті! Қалай болды, ұнады ма?", "Phew, my presentation is over! How was it, did you like it?", "Off, sunumum bitti! Nasıldı, beğendin mi?", "Uf, ma'ruzam tugadi! Qanday bo'ldi, yoqdimi?", "Уф, баяндамам бүттү! Кандай болду, жактыбы?", "呼，我的报告讲完了！怎么样，喜欢吗？"],
  ["Рақмет! Мен қатты толқыдым.", "Thank you! I was really nervous.", "Teşekkürler! Çok heyecanlandım.", "Rahmat! Men juda hayajonlandim.", "Рахмат! Мен катуу толкундандым.", "谢谢！我特别紧张。"],
  ["Шынымен бе? Слайдтарды Canva-да жасадым.", "Really? I made the slides in Canva.", "Gerçekten mi? Slaytları Canva'da yaptım.", "Rostdanmi? Slaydlarni Canva'da qildim.", "Чынбы? Слайддарды Canva'да жасадым.", "真的吗？幻灯片是我用Canva做的。"],
  ["Сен де жарайсың, қолдағаныңа рақмет!", "You're great too, thanks for the support!", "Sen de harikasın, desteğin için teşekkürler!", "Sen ham ajoyibsan, qo'llaganing uchun rahmat!", "Сен да мыктысың, колдогонуңа рахмат!", "你也很棒，谢谢你的支持！"],
  ["Иә, қарағым, тыңдап тұрмын. Не болды?", "Yes, dear, I'm listening. What happened?", "Evet canım, dinliyorum. Ne oldu?", "Ha, qarog'im, eshitaman. Nima bo'ldi?", "Ооба, карагым, угуп жатам. Эмне болду?", "是的，孩子，我在听。出什么事了？"],
  ["Қай бөлмеде тұрасың?", "Which room do you live in?", "Hangi odada kalıyorsun?", "Qaysi xonada turasan?", "Кайсы бөлмөдө турасың?", "你住哪个房间？"],
  ["Жарайды, ертең электрик келіп жөндейді.", "All right, an electrician will come and fix it tomorrow.", "Tamam, yarın elektrikçi gelip tamir edecek.", "Mayli, ertaga elektrik kelib tuzatadi.", "Макул, эртең электрик келип оңдойт.", "好的，明天电工会来修。"],
  ["Кір жуатын бөлме күн сайын сағат 8-ден 22-ге дейін ашық.", "The laundry room is open every day from 8:00 to 22:00.", "Çamaşırhane her gün 8:00 ile 22:00 arasında açık.", "Kir yuvish xonasi har kuni soat 8 dan 22 gacha ochiq.", "Кир жуучу бөлмө күн сайын саат 8ден 22ге чейин ачык.", "洗衣房每天8点到22点开放。"],
  ["Иә, айналайын, не керек еді?", "Yes, dear, what do you need?", "Evet evladım, ne lazımdı?", "Ha, aylanayin, nima kerak edi?", "Ооба, айланайын, эмне керек эле?", "是的，孩子，你需要什么？"],
  ["Тура жүріп, екінші бұрылыстан оңға бұрылыңыз. Аялдама дүкеннің жанында.", "Go straight and turn right at the second turn. The stop is next to the shop.", "Düz gidin, ikinci dönemeçten sağa dönün. Durak mağazanın yanında.", "To'g'ri yuring, ikkinchi burilishdan o'ngga buriling. Bekat do'konning yonida.", "Түз жүрүп, экинчи бурулуштан оңго бурулуңуз. Аялдама дүкөндүн жанында.", "直走，在第二个路口右转。车站就在商店旁边。"],
  ["Университетке 12-ші және 37-ші автобустар барады.", "Buses 12 and 37 go to the university.", "Üniversiteye 12 ve 37 numaralı otobüsler gidiyor.", "Universitetga 12- va 37-avtobuslar boradi.", "Университетке 12- жана 37-автобустар барат.", "12路和37路公交车开往大学。"],
  ["Оқасы жоқ, жолың болсын!", "You're welcome, have a good trip!", "Önemli değil, yolun açık olsun!", "Hechqisi yo'q, yo'ling bo'lsin!", "Эч нерсе эмес, жолуң болсун!", "不客气，一路顺风！"],
  ["Сәлеметсіз бе! Не ішесіз?", "Hello! What would you like to drink?", "Merhaba! Ne içersiniz?", "Assalomu alaykum! Nima ichasiz?", "Саламатсызбы! Эмне ичесиз?", "您好！您想喝点什么？"],
  ["Жақсы. Қандай көлемде: кіші, орташа әлде үлкен?", "Fine. Which size: small, medium or large?", "Tamam. Hangi boyutta: küçük, orta mı büyük mü?", "Yaxshi. Qaysi hajmda: kichik, o'rta yoki katta?", "Жакшы. Кандай көлөмдө: кичине, орто же чоң?", "好的。要哪种杯型：小杯、中杯还是大杯？"],
  ["Орташа капучино 1200 теңге тұрады.", "A medium cappuccino costs 1200 tenge.", "Orta boy kapuçino 1200 tenge.", "O'rta kapuchino 1200 tenge turadi.", "Орто капучино 1200 теңге турат.", "中杯卡布奇诺1200坚戈。"],
  ["Иә, әрине, картаны осында тигізіңіз. Рақмет!", "Yes, of course, tap your card here. Thank you!", "Evet, tabii, kartınızı buraya okutun. Teşekkürler!", "Ha, albatta, kartani shu yerga tekkizing. Rahmat!", "Ооба, албетте, картаны ушул жерге тийгизиңиз. Рахмат!", "当然可以，请把卡贴在这里。谢谢！"],
  ["Сәлем, досым! Мен Барыспын. Бүгін күнің қалай өтті?", "Hi, my friend! I'm Barys. How was your day today?", "Selam dostum! Ben Barıs. Bugün günün nasıl geçti?", "Salom, do'stim! Men Barisman. Bugun kuning qanday o'tdi?", "Салам, досум! Мен Барыспын. Бүгүн күнүң кандай өттү?", "你好，朋友！我是巴雷斯。今天过得怎么样？"],
  ["Тамаша! Сен не оқисың?", "Great! What are you studying?", "Harika! Ne okuyorsun?", "Ajoyib! Sen nima o'qiysan?", "Мыкты! Сен эмне окуйсуң?", "太好了！你学什么专业？"],
  ["Қызық екен! Бос уақытыңда не істегенді ұнатасың?", "Interesting! What do you like to do in your free time?", "İlginç! Boş zamanında ne yapmayı seversin?", "Qiziq ekan! Bo'sh vaqtingda nima qilishni yoqtirasan?", "Кызык экен! Бош убакытта эмне кылганды жактырасың?", "真有意思！你空闲时喜欢做什么？"],
  ["Жарайсың! Ертең тағы сөйлесейік.", "Well done! Let's talk again tomorrow.", "Aferin! Yarın yine konuşalım.", "Barakalla! Ertaga yana gaplashamiz.", "Азамат! Эртең дагы сүйлөшөлү.", "真棒！明天我们再聊。"],
  ["Танысқаныма қуаныштымын! Сен қайда тұрасың?", "Nice to meet you! Where do you live?", "Tanıştığıma memnun oldum! Nerede yaşıyorsun?", "Tanishganimdan xursandman! Sen qayerda yashaysan?", "Таанышканыма кубанычтамын! Сен кайда жашайсың?", "很高兴认识你！你住在哪里？"],
  ["Қош келдің! Қазақша сөйлегенің маған ұнайды. Бүгін не істедің?", "Welcome! I like that you speak Kazakh. What did you do today?", "Hoş geldin! Kazakça konuşmanı seviyorum. Bugün ne yaptın?", "Xush kelibsan! Qozoqcha gapirishing menga yoqadi. Bugun nima qilding?", "Кош келдиң! Казакча сүйлөгөнүң мага жагат. Бүгүн эмне кылдың?", "欢迎！我喜欢你说哈萨克语。你今天做了什么？"],
  ["Қандай жақсы! Сенің сүйікті пәнің қандай?", "How nice! What is your favourite subject?", "Ne güzel! En sevdiğin ders hangisi?", "Qanday yaxshi! Sevimli faning qaysi?", "Кандай жакшы! Сүйгөн сабагың кайсы?", "太好了！你最喜欢哪门课？"],
  ["Оқу қиын ба? Сабақтарың қалай өтіп жатыр?", "Is studying hard? How are your classes going?", "Okumak zor mu? Dersler nasıl gidiyor?", "O'qish qiyinmi? Darslaring qanday o'tyapti?", "Окуу кыйынбы? Сабактарың кандай өтүп жатат?", "学习难吗？课上得怎么样？"],
  ["Қызық екен! Мен де осыны ұнатамын. Оны қашаннан бастап істейсің?", "Interesting! I like that too. Since when have you been doing it?", "İlginç! Ben de bunu severim. Ne zamandır yapıyorsun?", "Qiziq ekan! Men ham buni yoqtiraman. Buni qachondan beri qilasan?", "Кызык экен! Мен да муну жактырам. Качантан бери кылып жатасың?", "真有意思！我也喜欢这个。你从什么时候开始的？"],
  ["Тамаша хобби! Достарыңмен бірге істейсің бе?", "A great hobby! Do you do it with your friends?", "Harika bir hobi! Arkadaşlarınla birlikte mi yapıyorsun?", "Ajoyib hobbi! Do'stlaring bilan birga qilasanmi?", "Эң сонун хобби! Досторуң менен бирге кыласыңбы?", "很棒的爱好！你和朋友一起做吗？"],
  ["Ммм, дәмді естіледі! Сенің сүйікті тағамың қандай?", "Mmm, sounds delicious! What is your favourite food?", "Mmm, lezzetli geliyor! En sevdiğin yemek ne?", "Mmm, mazali eshitiladi! Sevimli taoming qaysi?", "Ммм, даамдуу угулат! Сүйгөн тамагың кайсы?", "嗯，听起来真好吃！你最喜欢的食物是什么？"],
  ["Үйде өзің дайындайсың ба, әлде дәмханаға барасың ба?", "Do you cook at home or go to a café?", "Evde kendin mi pişiriyorsun, yoksa kafeye mi gidiyorsun?", "Uyda o'zing tayyorlaysanmi yoki kafega borasanmi?", "Үйдө өзүң бышырасыңбы же кафеге барасыңбы?", "你是在家做饭，还是去餐馆吃？"],
  ["Отбасың туралы айтқаның жақсы! Сенің отбасыңда неше адам бар?", "It's nice that you talk about your family! How many people are in your family?", "Ailenden bahsetmen güzel! Ailende kaç kişi var?", "Oilang haqida aytganing yaxshi! Oilangda necha kishi bor?", "Үй-бүлөң жөнүндө айтканың жакшы! Үй-бүлөңдө канча адам бар?", "你聊到家人真好！你家有几口人？"],
  ["Отбасы — ең басты байлық. Олармен бірге уақыт өткізесің бе?", "Family is the greatest wealth. Do you spend time with them?", "Aile en büyük zenginliktir. Onlarla vakit geçiriyor musun?", "Oila — eng katta boylik. Ular bilan birga vaqt o'tkazasanmi?", "Үй-бүлө — эң чоң байлык. Алар менен бирге убакыт өткөрөсүңбү?", "家人是最大的财富。你和他们一起度过时间吗？"],
  ["Ауа райы туралы айту — тамаша жаттығу! Бүгін далада қандай?", "Talking about the weather is great practice! What is it like outside today?", "Hava durumundan bahsetmek harika bir alıştırma! Bugün dışarısı nasıl?", "Ob-havo haqida gapirish — ajoyib mashq! Bugun tashqarida qanday?", "Аба ырайы жөнүндө сүйлөшүү — сонун көнүгүү! Бүгүн сыртта кандай?", "聊天气是很好的练习！今天外面怎么样？"],
  ["Қала туралы айтып берші. Онда не ұнайды?", "Tell me about the city. What do you like there?", "Bana şehirden bahset. Orada neyi seviyorsun?", "Shahar haqida aytib ber. U yerda nima yoqadi?", "Шаар жөнүндө айтып берчи. Ал жерде эмне жагат?", "跟我说说这座城市吧。你喜欢那里的什么？"],
  ["Түсіндім. Көңіл-күйіңді айтқаның жақсы! Толығырақ айтып берші.", "I see. It's good that you share your mood! Tell me more.", "Anladım. Ruh halini paylaşman güzel! Biraz daha anlat.", "Tushundim. Kayfiyatingni aytganing yaxshi! Batafsilroq aytib ber.", "Түшүндүм. Маанайыңды айтканың жакшы! Кеңирээк айтып берчи.", "明白了。愿意说说心情很好！多讲讲吧。"],
  ["Сенімен сөйлесу маған қуаныш! Бүгін ең жақсы не болды?", "It's a joy to talk with you! What was the best thing today?", "Seninle konuşmak bana mutluluk veriyor! Bugün en güzel şey neydi?", "Sen bilan gaplashish menga quvonch! Bugun eng yaxshi narsa nima bo'ldi?", "Сен менен сүйлөшүү мага кубаныч! Бүгүн эң жакшы эмне болду?", "和你聊天我很开心！今天最好的事是什么？"],
  ["Жақсы сұрақ! Қателессең де қорықпа, жаза бер. Мен түзетіп тұрамын.", "Good question! Don't be afraid of mistakes, keep writing. I'll correct you.", "Güzel soru! Hata yapmaktan korkma, yazmaya devam et. Ben düzeltirim.", "Yaxshi savol! Xato qilsang ham qo'rqma, yozaver. Men to'g'rilab turaman.", "Жакшы суроо! Ката кетирсең да коркпо, жаза бер. Мен оңдоп турам.", "好问题！别怕犯错，继续写。我会帮你纠正。"],
  ["Мысал келтіріп көрейік: қазақша бір сөйлем жазып жіберші.", "Let's try an example: write one sentence in Kazakh.", "Bir örnek deneyelim: Kazakça bir cümle yaz.", "Misol keltiraylik: qozoqcha bitta gap yozib yubor.", "Мисал келтирип көрөлү: казакча бир сүйлөм жазып жиберчи.", "我们来举个例子：用哈萨克语写一个句子。"],
  ["Қызық екен! Бұл туралы толығырақ айтып берші.", "Interesting! Tell me more about it.", "İlginç! Bunun hakkında biraz daha anlat.", "Qiziq ekan! Bu haqda batafsilroq aytib ber.", "Кызык экен! Бул жөнүндө кеңирээк айтып берчи.", "真有意思！多跟我讲讲吧。"],
  ["Түсіндім. Ал сен бұған қалай қарайсың?", "I see. And what do you think about it?", "Anladım. Peki sen buna nasıl bakıyorsun?", "Tushundim. Sen bunga qanday qaraysan?", "Түшүндүм. Ал сен буга кандай карайсың?", "明白了。那你怎么看？"],
  ["Жарайсың! Тағы бір сөйлем құрап көрші.", "Well done! Try making one more sentence.", "Aferin! Bir cümle daha kurmayı dene.", "Barakalla! Yana bitta gap tuzib ko'r.", "Азамат! Дагы бир сүйлөм түзүп көрчү.", "真棒！再造一个句子试试。"],
  ["Қандай қызық! Мұны қашан білдің?", "How interesting! When did you find that out?", "Ne kadar ilginç! Bunu ne zaman öğrendin?", "Qanday qiziq! Buni qachon bilding?", "Кандай кызык! Муну качан билдиң?", "太有趣了！你是什么时候知道的？"],
  ["Рақмет, айтқаның қызық болды. Енді мен сұрайын: ертең не істейсің?", "Thanks, that was interesting. Now let me ask: what will you do tomorrow?", "Teşekkürler, ilginçti. Şimdi ben sorayım: yarın ne yapacaksın?", "Rahmat, aytganing qiziq bo'ldi. Endi men so'rayin: ertaga nima qilasan?", "Рахмат, айтканың кызык болду. Эми мен сурайын: эртең эмне кыласың?", "谢谢，很有意思。现在换我问：你明天做什么？"],
  ["Тамаша! Қазақша сөйлеуің барған сайын жақсарып келеді.", "Great! Your Kazakh keeps getting better.", "Harika! Kazakça konuşman her geçen gün gelişiyor.", "Ajoyib! Qozoqcha gapirishing tobora yaxshilanyapti.", "Эң сонун! Казакча сүйлөшүүң барган сайын жакшырууда.", "太棒了！你的哈萨克语越来越好了。"]
].forEach(r => DICT_TR.set(r[0], r));

// Мысал сөздердің фотолары мен эмодзилері
Object.assign(WORD_WIKI, {
  "вокзал": ["Train station", "Railway station"], "ғарыш": ["Outer space", "Space"], "ёлка": ["Christmas tree", "Fir"], "зат": ["Box", "Object"],
  "йогурт": ["Yogurt", "Dairy product"], "лимон": ["Lemon", "Citrus"], "таң": ["Dawn", "Sunrise"], "ойын": ["Game", "Board game"],
  "піл": ["Elephant", "African elephant"], "рақмет": ["Gratitude"], "уақыт": ["Clock", "Hourglass"], "ұшақ": ["Airplane", "Aircraft"],
  "футбол": ["Association football", "Football"], "хат": ["Letter (message)", "Envelope"], "һәм": ["Conversation"],
  "цирк": ["Circus", "Big top"], "чемпион": ["Trophy", "Champion"], "борщ": ["Borscht", "Soup"], "объект": ["Cube", "Object"],
  "ыдыс": ["Tableware", "Plate (dishware)"], "іні": ["Brother", "Sibling"], "альбом": ["Photo album", "Album"], "экран": ["Computer monitor", "Display device"],
  "юбка": ["Skirt", "Clothing"], "ядро": ["Atomic nucleus", "Nucleus"]
});
Object.assign(WORD_PIC, {
  "вокзал": "🚉", "ғарыш": "🚀", "ёлка": "🎄", "зат": "📦", "йогурт": "🥛", "лимон": "🍋", "таң": "🌅", "ойын": "🎲", "піл": "🐘", "рақмет": "🙏",
  "уақыт": "⏳", "ұшақ": "✈️", "футбол": "⚽", "хат": "✉️", "һәм": "➕", "цирк": "🎪", "чемпион": "🏆", "борщ": "🍲", "объект": "🔷",
  "ыдыс": "🍽️", "іні": "👦", "альбом": "📸", "экран": "🖥️", "юбка": "👗", "ядро": "⚛️"
});
