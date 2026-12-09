# Builds three more job packs (one JSON file each in content-packs/):
# job-ac (AC technician), job-carpenter, job-painter.
# Run from this folder:  python jobs3.py
# Rows: (type, arabic, bangla, bn_tr, english, en_tr[, note_bn, note_en]).
# New phrases use the white dialect (إيش, أبغى); rows whose Arabic already
# exists in another course are copied word for word, so the import reuses them.
from build import W, P, make_pack


def job(file_name, course_id, prefix, title_bn, title_en, desc_bn, desc_en, lessons):
    # make_pack wants rows of 6 or 8 fields
    lessons = [(c, i, tb, te, [r if len(r) == 8 else (*r, "", "") for r in rows])
               for c, i, tb, te, rows in lessons]
    make_pack(file_name, {
        "id": course_id, "title_bn": title_bn, "title_en": title_en,
        "description_bn": desc_bn, "description_en": desc_en,
        "type": "topic", "is_free": True,
    }, lessons, prefix)


# ---------------------------------------------------------------- AC technician
job("job-ac.json", "job-ac", "jac",
    "চাকরির প্যাক: এসি টেকনিশিয়ান", "Job pack: AC technician",
    "এসি টেকনিশিয়ানের জন্য: এসির ধরন ও যন্ত্রাংশ, কাস্টমারের সমস্যা, সার্ভিস ও লাগানো, আর দাম ও ওয়ারেন্টি।",
    "For AC technicians: AC types and parts, the customer's problem, servicing and installing, and price and warranty.", [
  ("ac", "ac-1", "পাঠ ১: এসির ধরন ও যন্ত্রাংশ", "Lesson 1: AC types and parts", [
    (P, "مكيف سبليت", "স্প্লিট এসি", "মুকাইয়িফ সিবলিত", "Split AC", "mukayyif split"),
    (P, "مكيف شباك", "উইন্ডো এসি", "মুকাইয়িফ শুব্বাক", "Window AC", "mukayyif shubbāk"),
    (P, "مكيف مركزي", "সেন্ট্রাল এসি", "মুকাইয়িফ মারকাযি", "Central AC", "mukayyif markazi"),
    (W, "الكمبروسر", "কম্প্রেসর", "আল-কোমবরেসর", "The compressor", "al-kombrēsar"),
    (P, "فلتر المكيف", "এসির ফিল্টার", "ফিলতার আল-মুকাইয়িফ", "The AC filter", "filtar al-mukayyif"),
    (W, "الفريون", "ফ্রিয়ন গ্যাস", "আল-ফ্রেয়ন", "Freon (refrigerant gas)", "al-frēyōn"),
    (P, "الوحدة الخارجية", "আউটডোর ইউনিট", "আল-ওয়াহদা আল-খারিজিইয়া", "The outdoor unit", "al-waḥda al-khārijiyya"),
    (W, "الريموت", "রিমোট", "আর-রিমোত", "The remote", "ar-rimōt"),
    (P, "ماسورة التصريف", "পানি বের হওয়ার পাইপ", "মাসূরাত আত-তাসরীফ", "The drain pipe", "māsūrat at-taṣrīf"),
    (P, "كم طن؟", "কত টনের?", "কাম তান্ন?", "How many tons? (AC size)", "kam ṭann?"),
  ]),
  ("ac", "ac-2", "পাঠ ২: এসির সমস্যা", "Lesson 2: AC problems", [
    (P, "المكيف يقطر موية", "এসি থেকে পানি পড়ছে", "আল-মুকাইয়িফ ইগাত্তির মোয়া", "The AC is dripping water", "al-mukayyif ygaṭṭir moya"),
    (P, "صوته عالي", "আওয়াজ বেশি", "সোতাহ আলি", "It's noisy", "ṣōtah ʿāli"),
    (P, "ريحته مو زينة", "গন্ধ ভালো না", "রীহতাহ মূ যেইনা", "It smells bad", "rīḥtah mū zēna"),
    (P, "يطفي لحاله", "নিজে নিজে বন্ধ হয়ে যায়", "ইতাফফি লিহালাহ", "It turns off by itself", "yṭaffi liḥālah"),
    (P, "ما يشتغل أبد", "একদম চলে না", "মা ইশতাগিল আবাদ", "It doesn't work at all", "mā yishtaghil abad"),
    (P, "الفريون ناقص", "ফ্রিয়ন কম", "আল-ফ্রেয়ন নাগিস", "The freon is low", "al-frēyōn nāgiṣ"),
    (P, "الكمبروسر خربان", "কম্প্রেসর নষ্ট", "আল-কোমবরেসর খারবান", "The compressor is broken", "al-kombrēsar kharbān"),
    (P, "فيه تسريب", "লিক আছে", "ফি তাসরীব", "There's a leak", "fīh tasrīb"),
  ]),
  ("ac", "ac-3", "পাঠ ৩: সার্ভিস ও লাগানো", "Lesson 3: Servicing and installing", [
    (P, "غسيل مكيفات", "এসি ওয়াশ (সার্ভিস)", "গাসীল মুকাইয়িফাত", "AC cleaning service", "ghasīl mukayyifāt",
     "গরম আসার আগে (মার্চ-এপ্রিল) এসি ওয়াশের কাজ সবচেয়ে বেশি।", "AC cleaning is busiest before the summer, in March and April."),
    (P, "أغسل المكيف", "এসি ওয়াশ করব", "আগসিল আল-মুকাইয়িফ", "I'll clean the AC", "aghsil al-mukayyif"),
    (P, "أعبي فريون", "ফ্রিয়ন ভরব", "আআব্বি ফ্রেয়ন", "I'll refill the freon", "aʿabbi frēyōn"),
    (P, "أفك المكيف", "এসি খুলে নামাব", "আফুক্ক আল-মুকাইয়িফ", "I'll take the AC down", "afukk al-mukayyif"),
    (P, "أركب المكيف", "এসি লাগাব", "আরাক্কিব আল-মুকাইয়িফ", "I'll install the AC", "arakkib al-mukayyif"),
    (P, "غط الكنب", "সোফা ঢেকে দিন", "গাত্ত আল-কানাব", "Cover the sofa", "ghaṭṭ al-kanab"),
    (P, "جرب الحين", "এখন চালিয়ে দেখুন", "জাররিব আল-হীন", "Try it now", "jarrib al-ḥīn"),
    (P, "برجع أشيك بكرة", "কাল আবার চেক করতে আসব", "বারজা আশাইয়িক বুকরা", "I'll come back to check tomorrow", "barjaʿ ashayyik bukra"),
  ]),
  ("ac", "ac-4", "পাঠ ৪: কাস্টমার ও দাম", "Lesson 4: The customer and the price", [
    (P, "كم مكيف عندك؟", "আপনার কয়টা এসি?", "কাম মুকাইয়িফ ইনদাক?", "How many ACs do you have?", "kam mukayyif ʿindak?"),
    (P, "كم غسيل المكيف الواحد؟", "একটা এসি ওয়াশ কত?", "কাম গাসীল আল-মুকাইয়িফ আল-ওয়াহিদ?", "How much to clean one AC?", "kam ghasīl al-mukayyif al-wāḥid?"),
    (P, "الحرارة على كم؟", "কত ডিগ্রিতে রেখেছেন?", "আল-হারারা আলা কাম?", "What temperature is it set to?", "al-ḥarāra ʿala kam?"),
    (P, "خله على أربعة وعشرين", "২৪ ডিগ্রিতে রাখুন", "খাল্লিহ আলা আরবাআ ও ইশরীন", "Keep it on 24", "khallih ʿala arbaʿa w-ʿishrīn",
     "২৪ ডিগ্রিতে রাখলে বিদ্যুৎ বিল কম আসে।", "Keeping it at 24 degrees lowers the power bill."),
    (P, "القطعة غالية", "পার্টসের দাম বেশি", "আল-গিতআ গালিয়া", "The part is expensive", "al-giṭʿa ghālya"),
    (P, "أنصحك تغيره", "বদলে ফেলার পরামর্শ দিচ্ছি", "আনসাহাক তিগাইয়িরাহ", "I'd advise you to replace it", "anṣaḥak tghayyirah"),
    (P, "عليه ضمان ستة شهور", "ছয় মাসের ওয়ারেন্টি আছে", "আলেইহ দামান সিত্তা শুহূর", "It has a six-month warranty", "ʿalēh ḍamān sitta shuhūr"),
    (P, "رقمي عندك إذا احتجت", "দরকার হলে আমার নম্বর তো আছেই", "রাগমি ইনদাক ইযা ইহতাজত", "You have my number if you need me", "ragmi ʿindak idha iḥtajt"),
  ]),
])


# ---------------------------------------------------------------- Carpenter
job("job-carpenter.json", "job-carpenter", "jcp",
    "চাকরির প্যাক: কাঠমিস্ত্রি", "Job pack: Carpenter",
    "কাঠমিস্ত্রির জন্য: কাঠ ও মালামাল, যন্ত্রপাতি, দরজা-আলমারি-কেবিনেটের কাজ, আর কাস্টমারের সাথে কথা।",
    "For carpenters: wood and materials, tools, doors, wardrobes and cabinets, and talking to the customer.", [
  ("carpentry", "carpentry-1", "পাঠ ১: কাঠ ও মালামাল", "Lesson 1: Wood and materials", [
    (W, "خشب", "কাঠ", "খাশাব", "Wood", "khashab"),
    (P, "لوح خشب", "কাঠের তক্তা", "লোহ খাশাব", "A wooden board", "lōḥ khashab"),
    (W, "أبلكاش", "প্লাইউড", "আবলাকাশ", "Plywood", "ablakāsh"),
    (W, "غراء", "আঠা", "গিরা", "Glue", "ghirāʾ"),
    (W, "مفصلات", "কব্জা", "মাফসালাত", "Hinges", "mafṣalāt"),
    (W, "مقبض", "হাতল", "মিগবাদ", "Handle", "migbaḍ"),
    (P, "ورق صنفرة", "শিরিষ কাগজ", "ওয়ারাগ সানফারা", "Sandpaper", "warag ṣanfara"),
    (W, "ورنيش", "বার্নিশ", "ওয়ারনীশ", "Varnish", "warnīsh"),
  ]),
  ("carpentry", "carpentry-2", "পাঠ ২: যন্ত্রপাতি", "Lesson 2: Tools", [
    (W, "متر", "মাপার ফিতা", "মিতির", "Tape measure, metre", "mitir"),
    (W, "مسطرة", "স্কেল (রুলার)", "মাসতারা", "Ruler", "masṭara"),
    (P, "قلم رصاص", "পেন্সিল", "গালাম রাসাস", "Pencil", "galam raṣāṣ"),
    (W, "فارة", "রান্দা", "ফারা", "Plane (tool)", "fāra"),
    (W, "صاروخ", "কাটার মেশিন (গ্রাইন্ডার)", "সারূখ", "Cutting machine (grinder)", "ṣārūkh",
     "কাটার মেশিনকে মিস্ত্রিরা মজা করে 'সারূখ' (রকেট) বলে।", "Workers call the cutting machine ṣārūkh (rocket)."),
    (W, "زاوية", "কোণ মাপার স্কেল", "যাউইয়া", "Set square", "zāwya"),
  ]),
  ("carpentry", "carpentry-3", "পাঠ ৩: কাজ", "Lesson 3: The jobs", [
    (P, "الباب يحك", "দরজা ঘষা খাচ্ছে", "আল-বাব ইহিক্ক", "The door is rubbing", "al-bāb yḥikk"),
    (P, "الباب ما يتسكر", "দরজা বন্ধ হয় না", "আল-বাব মা ইতসাক্কার", "The door won't close", "al-bāb mā yitsakkar"),
    (P, "القفل خربان", "তালা নষ্ট", "আল-গিফল খারবান", "The lock is broken", "al-gifl kharbān"),
    (P, "أركب دولاب", "আলমারি লাগাব", "আরাক্কিব দূলাব", "I'll fit a wardrobe", "arakkib dūlāb"),
    (W, "رفوف", "তাক (কয়েকটা)", "রুফূফ", "Shelves", "rufūf"),
    (P, "كبت مطبخ", "রান্নাঘরের কেবিনেট", "কাবাত মাতবাখ", "Kitchen cabinets", "kabat maṭbakh"),
    (W, "تفصيل", "মাপমতো বানানো", "তাফসীল", "Made to measure", "tafṣīl"),
    (P, "أصلح الكرسي", "চেয়ারটা ঠিক করব", "আসাল্লিহ আল-কুরসি", "I'll fix the chair", "aṣalliḥ al-kursi"),
  ]),
  ("carpentry", "carpentry-4", "পাঠ ৪: কাস্টমারের সাথে", "Lesson 4: With the customer", [
    (P, "آخذ المقاسات", "মাপ নিচ্ছি", "আখুদ আল-মাগাসাত", "I'm taking the measurements", "ākhudh al-magāsāt"),
    (P, "إيش اللون اللي تبغاه؟", "কোন রঙ চান?", "এশ আল-লোন ইল্লি তাবগাহ?", "What colour do you want?", "ēsh al-lōn illi tabghāh?"),
    (P, "خشب طبيعي ولا صناعي؟", "আসল কাঠ না বোর্ড?", "খাশাব তাবীঈ ওয়াল্লা সিনাঈ?", "Natural wood or engineered board?", "khashab ṭabīʿi walla ṣināʿi?"),
    (P, "يحتاج أسبوع", "এক সপ্তাহ লাগবে", "ইহতাজ উসবূ", "It needs a week", "yiḥtāj usbūʿ"),
    (P, "نص المبلغ مقدم", "অর্ধেক টাকা আগে", "নুস আল-মাবলাগ মুগাদ্দাম", "Half the amount up front", "nuṣṣ al-mablagh mugaddam"),
    (P, "فيه غبار شوي", "একটু ধুলা হবে", "ফি গুবার শুওয়াই", "There'll be a bit of dust", "fīh ghubār shway"),
    (P, "نظفت كل شي", "সব পরিষ্কার করেছি", "নাযযাফত কুল্ল শাই", "I've cleaned everything up", "naẓẓaft kill shay"),
    (P, "عجبك الشغل؟", "কাজ পছন্দ হয়েছে?", "আজাবাক আশ-শুগল?", "Do you like the work?", "ʿajabak ash-shughl?"),
  ]),
])


# ---------------------------------------------------------------- Painter
job("job-painter.json", "job-painter", "jpt",
    "চাকরির প্যাক: রংমিস্ত্রি", "Job pack: Painter",
    "রংমিস্ত্রির জন্য: রং ও মালামাল, যন্ত্রপাতি, রং করার ধাপ, আর রঙ বাছাই ও দাম নিয়ে কাস্টমারের সাথে কথা।",
    "For painters: paint and materials, tools, the steps of the job, and choosing colours and prices with the customer.", [
  ("painting", "painting-1", "পাঠ ১: রং ও মালামাল", "Lesson 1: Paint and materials", [
    (W, "بوية", "রং (পেইন্ট)", "বোইয়া", "Paint", "bōya",
     "সৌদিরা পেইন্টকে 'বোইয়া' বলে।", "Saudis call paint bōya."),
    (P, "سطل بوية", "রঙের বালতি", "সাতল বোইয়া", "A bucket of paint", "saṭl bōya"),
    (W, "أساس", "প্রাইমার (নিচের কোট)", "আসাস", "Primer (base coat)", "asās"),
    (W, "معجون", "পুটি", "মা'জূন", "Filler (putty)", "maʿjūn"),
    (W, "مطفي", "ম্যাট", "মিতাফফি", "Matt", "miṭaffi"),
    (W, "لامع", "চকচকে (গ্লস)", "লামি", "Gloss", "lāmiʿ"),
    (W, "مائي", "পানি-ভিত্তিক", "মাঈ", "Water-based", "māʾi"),
    (W, "زيتي", "তেল-ভিত্তিক", "যেইতি", "Oil-based", "zēti"),
    (W, "تنر", "থিনার", "তিনার", "Thinner", "tinar"),
  ]),
  ("painting", "painting-2", "পাঠ ২: যন্ত্রপাতি", "Lesson 2: Tools", [
    (W, "رول", "রোলার", "রোল", "Roller", "rōl"),
    (W, "فرشة", "ব্রাশ", "ফুরশা", "Brush", "fursha"),
    (P, "سكينة معجون", "পুটি ছুরি", "সিক্কীনাত মা'জূন", "Putty knife", "sikkīnat maʿjūn"),
    (P, "شريط ورق", "মাস্কিং টেপ", "শারীত ওয়ারাগ", "Masking tape", "sharīṭ warag"),
    (W, "نايلون", "পলিথিন শিট", "নাইলোন", "Plastic sheet", "nāylōn"),
    (P, "مكينة رش", "স্প্রে মেশিন", "মাকীনাত রাশশ", "Spray machine", "makīnat rashsh"),
  ]),
  ("painting", "painting-3", "পাঠ ৩: রং করার ধাপ", "Lesson 3: The steps of the job", [
    (P, "غط الأرض", "মেঝে ঢেকে দাও", "গাত্ত আল-আরদ", "Cover the floor", "ghaṭṭ al-arḍ"),
    (P, "أعبي الشقوق", "ফাটল ভরাট করব", "আআব্বি আশ-শুগূগ", "I'll fill the cracks", "aʿabbi ash-shugūg"),
    (W, "وجهين", "দুই কোট", "ওয়াজহেইন", "Two coats", "wajhēn"),
    (P, "الوجه الثاني", "দ্বিতীয় কোট", "আল-ওয়াজহ আস-সানি", "The second coat", "al-wajh ath-thāni"),
    (P, "لازم ينشف", "শুকাতে হবে", "লাযিম ইনশাফ", "It has to dry", "lāzim yinshaf"),
    (P, "الجدار فيه رطوبة", "দেয়ালে স্যাঁতসেঁতে ভাব", "আল-জিদার ফীহ রুতূবা", "The wall is damp", "al-jidār fīh ruṭūba",
     "ভেজা দেয়ালে রং করলে উঠে যায়। আগে শুকাতে দিন।", "Paint on a damp wall peels. Let it dry first."),
    (W, "السقف", "ছাদ (ভেতরের)", "আস-সাগফ", "The ceiling", "as-sagf"),
    (P, "افتح الشبابيك للريحة", "গন্ধের জন্য জানালা খোলো", "ইফতাহ আশ-শাবাবীক লির-রীহা", "Open the windows for the smell", "iftaḥ ash-shabābīk lir-rīḥa"),
  ]),
  ("painting", "painting-4", "পাঠ ৪: কাস্টমারের সাথে", "Lesson 4: With the customer", [
    (P, "شوف الكتالوج", "ক্যাটালগ দেখুন", "শূফ আল-কাতালোগ", "Look at the catalogue", "shūf al-katālōg"),
    (P, "رقم اللون", "রঙের নম্বর", "রাগম আল-লোন", "Colour code", "ragm al-lōn"),
    (P, "كم غرفة؟", "কয়টা রুম?", "কাম গুরফা?", "How many rooms?", "kam ghurfa?"),
    (P, "كم متر؟", "কত মিটার?", "কাম মিতর?", "How many metres?", "kam mitr?"),
    (P, "السعر بالمتر", "মিটার হিসেবে দাম", "আস-সি'র বিল-মিতর", "The price is per metre", "as-siʿr bil-mitr"),
    (P, "البوية عليك ولا علي؟", "রং আপনি কিনবেন না আমি?", "আল-বোইয়া আলেইক ওয়াল্লা আলাইয়া?", "Will you buy the paint or shall I?", "al-bōya ʿalēk walla ʿalayy?"),
    (P, "أخلص في ثلاث أيام", "তিন দিনে শেষ করব", "আখাল্লিস ফি সালাস আইয়াম", "I'll finish in three days", "akhalliṣ fi thalāth ayyām"),
  ]),
])
