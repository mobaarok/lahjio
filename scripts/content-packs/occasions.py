# Builds four life courses (one JSON file each in content-packs/):
# airport-travel, life-events, job-hunting and umrah-hajj.
# Run from this folder:  python occasions.py
# Rows: (type, arabic, bangla, bn_tr, english, en_tr[, note_bn, note_en]).
# New phrases use the white dialect (إيش, أبغى); rows whose Arabic already
# exists in another course are copied word for word, so the import reuses them.
from build import W, P, make_pack


def course(file_name, course_id, prefix, title_bn, title_en, desc_bn, desc_en, lessons):
    # make_pack wants rows of 6 or 8 fields
    lessons = [(c, i, tb, te, [r if len(r) == 8 else (*r, "", "") for r in rows])
               for c, i, tb, te, rows in lessons]
    make_pack(file_name, {
        "id": course_id, "title_bn": title_bn, "title_en": title_en,
        "description_bn": desc_bn, "description_en": desc_en,
        "type": "topic", "is_free": True,
    }, lessons, prefix)


# ---------------------------------------------------------------- 13. Airport and travel home
course("airport-travel.json", "airport-travel", "at",
    "এয়ারপোর্ট ও দেশে যাওয়া", "Airport and travel home",
    "টিকিট কাটা, চেক-ইন ও ব্যাগের ওজন, নিরাপত্তা ও ইমিগ্রেশন, ফ্লাইট দেরি বা ব্যাগ হারানো, আর বিমানে ও ফিরে আসা।",
    "Booking a ticket, check-in and bag weight, security and passport control, delays and lost bags, and on the plane and coming back.", [
  ("travel", "travel-1", "পাঠ ১: টিকিট কাটা", "Lesson 1: Booking a ticket", [
    (P, "حجز طيران", "বিমানের টিকিট বুকিং", "হাজয তাইয়ারান", "Flight booking", "ḥajz ṭayarān"),
    (P, "كم سعر التذكرة؟", "টিকিটের দাম কত?", "কাম সি'র আত-তাযকারা?", "How much is the ticket?", "kam siʿr at-tadhkara?"),
    (P, "ذهاب وعودة", "যাওয়া-আসা (রিটার্ন টিকিট)", "যাহাব ওয়া আওদা", "Return ticket", "dhahāb w-ʿawda"),
    (P, "ذهاب بس", "শুধু যাওয়া (ওয়ান ওয়ে)", "যাহাব বাস", "One way", "dhahāb bass"),
    (P, "رحلة مباشرة", "সরাসরি ফ্লাইট", "রিহলা মুবাশিরা", "Direct flight", "riḥla mubāshira"),
    (W, "ترانزيت", "ট্রানজিট", "তারানযীত", "Transit, layover", "tranzīt"),
    (P, "الرحلة متى؟", "ফ্লাইট কখন?", "আর-রিহলা মাতা?", "When is the flight?", "ar-riḥla mata?"),
    (P, "أبغى أغير الموعد", "তারিখ বদলাতে চাই", "আবগা আগাইয়ির আল-মাওইদ", "I want to change the date", "abgha aghayyir al-mawʿid"),
    (P, "المكتب السياحي", "ট্রাভেল এজেন্সি", "আল-মাকতাব আস-সিয়াহি", "Travel agency", "al-maktab as-siyāḥi"),
  ]),
  ("travel", "travel-2", "পাঠ ২: চেক-ইন ও ব্যাগ", "Lesson 2: Check-in and luggage", [
    (P, "كاونتر الخطوط", "এয়ারলাইনের কাউন্টার", "কাউনতার আল-খুতূত", "The airline counter", "kāwntar al-khuṭūṭ"),
    (W, "الصالة", "টার্মিনাল (এয়ারপোর্টের হল)", "আস-সালা", "The terminal (airport hall)", "aṣ-ṣāla",
     "রিয়াদ-জেদ্দায় কয়েকটা টার্মিনাল আছে। টিকিটে নম্বর দেখে যান। বাসায় 'সালা' মানে বসার ঘর।", "Riyadh and Jeddah airports have several terminals; check the number on your ticket. At home, ṣāla means the living room."),
    (P, "وزن الشنطة", "ব্যাগের ওজন", "ওয়াযন আশ-শানতা", "The bag's weight", "wazn ash-shanṭa"),
    (P, "كم كيلو مسموح؟", "কত কেজি নেওয়া যাবে?", "কাম কীলো মাসমূহ?", "How many kilos are allowed?", "kam kīlu masmūḥ?"),
    (P, "الوزن زايد", "ওজন বেশি হয়েছে", "আল-ওয়াযন যায়িদ", "It's overweight", "al-wazn zāyid"),
    (P, "ادفع الزيادة", "বাড়তি ওজনের টাকা দিন", "ইদফা আয-যিয়াদা", "Pay for the extra weight", "idfaʿ az-ziyāda"),
    (P, "شنطة يد", "হাতের ব্যাগ", "শানতাত ইয়াদ", "Hand luggage", "shanṭat yad"),
    (P, "بطاقة صعود الطائرة", "বোর্ডিং পাস", "বিতাগাত সুঊদ আত-তাইরা", "Boarding pass", "biṭāgat ṣuʿūd aṭ-ṭāʾira"),
    (P, "ممنوع في الشنطة", "বড় ব্যাগে নিষেধ", "মামনূ ফিশ-শানতা", "Not allowed in the checked bag", "mamnūʿ fish-shanṭa",
     "পাওয়ার ব্যাংক বড় ব্যাগে দেওয়া যায় না, হাতের ব্যাগে রাখুন।", "Power banks can't go in checked bags; keep them in your hand luggage."),
  ]),
  ("travel", "travel-3", "পাঠ ৩: নিরাপত্তা ও ইমিগ্রেশন", "Lesson 3: Security and passport control", [
    (W, "التفتيش", "নিরাপত্তা চেক", "আত-তাফতীশ", "The security check", "at-taftīsh"),
    (P, "طلع الجوال والحزام", "মোবাইল আর বেল্ট বের করুন", "তাল্লি আল-জাওয়াল ওয়াল-হিযাম", "Take out your phone and belt", "ṭalliʿ al-jawwāl wal-ḥizām"),
    (P, "كاونتر الجوازات", "ইমিগ্রেশন কাউন্টার", "কাউনতার আল-জাওয়াযাত", "Passport control", "kāwntar al-jawāzāt"),
    (P, "حط إصبعك هنا", "এখানে আঙুল রাখুন", "হুত্ত ইসবাআক হিনা", "Put your finger here", "ḥuṭṭ iṣbaʿak hina"),
    (P, "شيل النظارة", "চশমা খুলুন", "শীল আন-নাদ্দারা", "Take off your glasses", "shīl an-naẓẓāra"),
    (P, "ارفع راسك", "মাথা তুলুন", "ইরফা রাসাক", "Look up (raise your head)", "irfaʿ rāsak"),
    (P, "خروج وعودة ولا نهائي؟", "এক্সিট রি-এন্ট্রি না ফাইনাল এক্সিট?", "খুরূজ ওয়া আওদা ওয়াল্লা নিহাঈ?", "Re-entry or final exit?", "khurūj w-ʿawda walla nihāʾi?"),
    (P, "البوابة رقم كم؟", "গেট নম্বর কত?", "আল-বাওয়াবা রাগম কাম?", "What's the gate number?", "al-bawwāba ragm kam?"),
  ]),
  ("travel", "travel-4", "পাঠ ৪: দেরি ও সমস্যা", "Lesson 4: Delays and problems", [
    (P, "الرحلة تأخرت", "ফ্লাইট দেরি হয়েছে", "আর-রিহলা তাআখখারাত", "The flight is delayed", "ar-riḥla taʾakhkharat"),
    (P, "الرحلة انلغت", "ফ্লাইট বাতিল হয়েছে", "আর-রিহলা ইনলাগাত", "The flight is cancelled", "ar-riḥla inlaghat"),
    (P, "فاتتني الرحلة", "ফ্লাইট মিস করেছি", "ফাতাতনি আর-রিহলা", "I missed my flight", "fātatni r-riḥla"),
    (P, "الرحلة الجاية متى؟", "পরের ফ্লাইট কখন?", "আর-রিহলা আল-জায়া মাতা?", "When is the next flight?", "ar-riḥla al-jāya mata?"),
    (P, "شنطتي ما وصلت", "আমার ব্যাগ আসেনি", "শানতাতি মা ওয়াসালাত", "My bag didn't arrive", "shanṭati mā waṣalat",
     "এয়ারপোর্ট ছাড়ার আগেই কাউন্টারে রিপোর্ট করুন, আর রিপোর্টের নম্বর রাখুন।", "Report it at the counter before you leave the airport, and keep the report number."),
    (P, "الشنطة انكسرت", "ব্যাগ ভেঙে গেছে", "আশ-শানতা ইনকাসারাত", "The bag is broken", "ash-shanṭa inkasarat"),
    (P, "وين أقدم شكوى؟", "কোথায় অভিযোগ করব?", "ওয়েন আগাদ্দিম শাকওয়া?", "Where do I make a complaint?", "wēn agaddim shakwa?"),
    (P, "فيه فندق؟", "হোটেল দেবে?", "ফি ফুনদুগ?", "Is there a hotel for us?", "fīh fundug?"),
  ]),
  ("travel", "travel-5", "পাঠ ৫: বিমানে ও ফিরে আসা", "Lesson 5: On the plane and coming back", [
    (W, "المضيف", "কেবিন ক্রু", "আল-মুদীফ", "Flight attendant", "al-muḍīf"),
    (P, "الكرسي رقم كم؟", "সিট নম্বর কত?", "আল-কুরসি রাগম কাম?", "What's the seat number?", "al-kursi ragm kam?"),
    (P, "اربط الحزام", "সিটবেল্ট বাঁধুন", "ইরবুত আল-হিযাম", "Fasten your seatbelt", "irbuṭ al-ḥizām"),
    (P, "دجاج ولا لحم؟", "মুরগি না মাংস?", "দাজাজ ওয়াল্লা লাহাম?", "Chicken or meat?", "dajāj walla laḥam?"),
    (P, "وصلنا الحمد لله", "পৌঁছে গেছি, আলহামদুলিল্লাহ", "ওয়াসালনা আল-হামদুলিল্লাহ", "We've arrived, thank God", "waṣalna l-ḥamdu lillāh"),
    (P, "الحمد لله على السلامة", "নিরাপদে ফিরেছেন, আলহামদুলিল্লাহ", "আলহামদুলিল্লাহ আলাস-সালামা", "Thank God you're back safely", "al-ḥamdu lillāh ʿala s-salāma", "কেউ সফর বা অসুখ থেকে ফিরলে বলে। উত্তর: 'আল্লাহ ইসাল্লিমাক'।", "Said when someone is back from a trip or an illness. The reply is allāh ysallmak."),
    (P, "رجعت من الإجازة", "ছুটি থেকে ফিরেছি", "রিজি'ত মিন আল-ইজাযা", "I'm back from leave", "rijiʿt min al-ijāza"),
    (P, "جبت لك هدية", "তোমার জন্য উপহার এনেছি", "জিবত লাক হাদিইয়া", "I brought you a gift", "jibt lak hadiyya"),
  ]),
])


# ---------------------------------------------------------------- 10. Life events
course("life-events.json", "life-events", "le",
    "সুখ-দুঃখের কথা", "Life events",
    "বিয়ে ও নতুন বাচ্চার শুভেচ্ছা, অসুস্থকে দেখতে যাওয়া, মৃত্যুতে সমবেদনা, আর সুখবরে কী বলতে হয় — সৌদিরা যেভাবে বলে।",
    "Wishes for weddings and new babies, visiting the sick, condolences when someone dies, and what to say about good news, the way Saudis say it.", [
  ("occasions", "occasions-1", "পাঠ ১: বিয়ে", "Lesson 1: Weddings", [
    (W, "عرس", "বিয়ের অনুষ্ঠান", "আরস", "Wedding", "ʿirs"),
    (W, "خطوبة", "বাগদান", "খুতূবা", "Engagement", "khuṭūba"),
    (P, "تزوجت", "আমি বিয়ে করেছি", "তাযাওয়াজত", "I got married", "tzawwajt"),
    (P, "ألف مبروك", "অনেক অভিনন্দন", "আলফ মাবরূক", "Many congratulations", "alf mabrūk"),
    (P, "الله يبارك فيك", "আল্লাহ আপনাকেও বরকত দিন (উত্তর)", "আল্লাহ ইবারিক ফীক", "God bless you too (the reply)", "allāh ybārik fīk"),
    (P, "بالرفاه والبنين", "সুখী সংসার ও সন্তান কামনা", "বির-রিফা ওয়াল-বানীন", "Wishing you happiness and children", "bir-rifāʾ wal-banīn",
     "বিয়েতে প্রচলিত শুভেচ্ছা।", "The traditional wedding wish."),
    (P, "الله يتمم على خير", "আল্লাহ ভালোভাবে সম্পন্ন করুন", "আল্লাহ ইতাম্মিম আলা খেইর", "May God bring it to a happy end", "allāh ytammim ʿala khēr",
     "বাগদান বা বিয়ের খবর শুনলে বলা হয়।", "Said when you hear about an engagement or a coming wedding."),
    (W, "عزيمة", "দাওয়াত", "আযীমা", "An invitation (to a meal)", "ʿazīma"),
    (W, "معزوم", "দাওয়াত পাওয়া", "মা'যূম", "Invited", "maʿzūm"),
  ]),
  ("occasions", "occasions-2", "পাঠ ২: নতুন বাচ্চা", "Lesson 2: A new baby", [
    (P, "جاني ولد", "আমার ছেলে হয়েছে", "জানি ওয়ালাদ", "I've had a baby boy", "jāni walad"),
    (P, "جاتني بنت", "আমার মেয়ে হয়েছে", "জাতনি বিনত", "I've had a baby girl", "jātni bint"),
    (P, "يتربى في عزك", "আপনার ছায়ায় বড় হোক", "ইতরাব্বা ফি ইযযাক", "May he grow up in your care", "yitrabba fi ʿizzak",
     "নতুন বাচ্চার জন্য সৌদিদের প্রচলিত শুভেচ্ছা।", "The usual Saudi wish for a new baby."),
    (P, "الله يجعله من الصالحين", "আল্লাহ তাকে নেককার বানান", "আল্লাহ ইজআলাহ মিনাস-সালিহীন", "May God make him righteous", "allāh yijʿalah min aṣ-ṣāliḥīn"),
    (P, "إيش سميته؟", "কী নাম রেখেছেন?", "এশ সাম্মেইতাহ?", "What did you name him?", "ēsh sammētah?"),
    (P, "ما شاء الله تبارك الله", "মাশাআল্লাহ তাবারাকাল্লাহ", "মাশাআল্লাহ তাবারাকাল্লাহ", "God has willed it, blessed be God", "māshāʾallāh tabārak allāh",
     "বাচ্চার প্রশংসা করলে আগে এটা বলুন, যাতে নজর না লাগে।", "Say it whenever you praise a baby, against the evil eye."),
    (W, "عقيقة", "আকিকা", "আগীগা", "Aqiqah (feast for a newborn)", "ʿagīga"),
  ]),
  ("occasions", "occasions-3", "পাঠ ৩: অসুস্থকে দেখতে যাওয়া", "Lesson 3: Visiting someone who's ill", [
    (P, "ما تشوف شر", "কোনো খারাপ না দেখো (সুস্থতা কামনা)", "মা তিশূফ শার্র", "May you see no harm", "mā tshūf sharr",
     "অসুস্থ মানুষকে বলা হয়।", "Said to someone who's ill."),
    (P, "الله يشفيك", "আল্লাহ আপনাকে সুস্থ করুন", "আল্লাহ ইশফীক", "May God heal you", "allāh yishfīk"),
    (P, "طهور إن شاء الله", "ইনশাআল্লাহ এ অসুখ গুনাহ মাফের কারণ হোক", "তাহূর ইনশাআল্লাহ", "May it purify you, God willing", "ṭahūr inshāʾallāh"),
    (P, "أزورك في المستشفى", "হাসপাতালে দেখতে আসব", "আযূরাক ফিল-মুসতাশফা", "I'll visit you in hospital", "azūrak fil-mustashfa"),
    (P, "إيش تحتاج؟", "কী লাগবে?", "এশ তিহতাজ?", "What do you need?", "ēsh tiḥtāj?"),
    (P, "لا تشيل هم", "চিন্তা কোরো না", "লা তিশীল হাম্ম", "Don't worry", "lā tshīl hamm"),
  ]),
  ("occasions", "occasions-4", "পাঠ ৪: মৃত্যু ও সমবেদনা", "Lesson 4: Death and condolences", [
    (P, "عظم الله أجرك", "আল্লাহ আপনার প্রতিদান বাড়িয়ে দিন (সমবেদনা)", "আযযাম আল্লাহ আজরাক", "May God increase your reward", "ʿaẓẓam allāh ajrak",
     "সৌদিতে শোক জানানোর প্রচলিত কথা। উত্তর: 'শাকার আল্লাহ সা'ইয়াক'।", "The usual Saudi condolence. Reply: shakar allāh saʿyak."),
    (P, "شكر الله سعيك", "আল্লাহ আপনার চেষ্টা কবুল করুন (উত্তর)", "শাকার আল্লাহ সা'ইয়াক", "May God thank your effort (the reply)", "shakar allāh saʿyak"),
    (P, "أحسن الله عزاكم", "আল্লাহ আপনাদের সান্ত্বনা দিন", "আহসান আল্লাহ আযাকুম", "May God give you comfort", "aḥsan allāh ʿazākum"),
    (P, "إنا لله وإنا إليه راجعون", "ইন্না লিল্লাহি ওয়া ইন্না ইলাইহি রাজিউন", "ইন্না লিল্লাহি ওয়া ইন্না ইলাইহি রাজিঊন", "We belong to God and to Him we return", "innā lillāhi wa innā ilayhi rājiʿūn"),
    (P, "الله يرحمه", "আল্লাহ তাকে রহম করুন", "আল্লাহ ইরহামাহ", "May God have mercy on him", "allāh yarḥamah"),
    (P, "الله يرحمها", "আল্লাহ তাকে (মহিলা) রহম করুন", "আল্লাহ ইরহামহা", "May God have mercy on her", "allāh yarḥamha"),
    (P, "توفى أبوي", "আমার বাবা মারা গেছেন", "তুওয়াফফা আবূই", "My father has passed away", "tuwaffa abūy"),
    (W, "العزا", "শোকের বৈঠক (আযা)", "আল-আযা", "The condolence gathering", "al-ʿaza",
     "সাধারণত তিন দিন পরিবারের বাসায় হয়। অল্প সময় বসে চলে আসুন।", "Usually three days at the family's home. Visit briefly."),
    (P, "الصلاة عليه بعد العصر", "আসরের পর জানাযা", "আস-সালা আলেইহ বা'দ আল-আসর", "The funeral prayer is after Asr", "aṣ-ṣalāh ʿalēh baʿd al-ʿaṣr"),
  ]),
  ("occasions", "occasions-5", "পাঠ ৫: সুখবর ও শুভকামনা", "Lesson 5: Good news and wishes", [
    (W, "بشرني", "সুখবর দাও (কী খবর?)", "বাশশিরনি", "Give me good news (what's new?)", "bashshirni"),
    (P, "عندي خبر حلو", "একটা ভালো খবর আছে", "ইনদি খাবার হিলু", "I have good news", "ʿindi khabar ḥilw"),
    (P, "لقيت شغل جديد", "নতুন কাজ পেয়েছি", "লিগীত শুগল জাদীদ", "I've found a new job", "ligīt shughl jadīd"),
    (P, "عقبال عندك", "তোমারও হোক", "উগবাল ইনদাক", "May it happen to you too", "ʿugbāl ʿindak",
     "সুখবরে কেউ অভিনন্দন জানালে বা কারো জন্য একই সুখ কামনায় বলা হয়।", "Said back when someone congratulates you, or to wish them the same luck."),
    (P, "الله يرزقك", "আল্লাহ তোমাকে রিযিক দিন", "আল্লাহ ইরযুগাক", "May God provide for you", "allāh yirzugak"),
    (W, "تستاهل", "তুমি এর যোগ্য", "তিসতাহিল", "You deserve it", "tistāhil"),
    (W, "نجحت", "পাশ করেছি / সফল হয়েছি", "নাজাহত", "I passed, I succeeded", "najaḥt"),
  ]),
])


# ---------------------------------------------------------------- 15. Finding or changing a job
course("job-hunting.json", "job-hunting", "jb",
    "চাকরি খোঁজা ও বদলানো", "Finding or changing a job",
    "কাজ খোঁজা ও সিভি, ইন্টারভিউয়ের প্রশ্ন-উত্তর, বেতন-ভাতা নিয়ে কথা, আর রিজাইন, নোটিশ ও চূড়ান্ত পাওনা।",
    "Looking for work and your CV, interview questions and answers, talking about salary and benefits, and resigning, notice and final settlement.", [
  ("career", "career-1", "পাঠ ১: কাজ খোঁজা", "Lesson 1: Looking for work", [
    (P, "أدور شغل", "কাজ খুঁজছি", "আদাওয়ির শুগল", "I'm looking for work", "adawwir shughl"),
    (P, "فيه وظايف؟", "চাকরি খালি আছে?", "ফি ওয়াযায়িফ?", "Are there any jobs?", "fīh waẓāyif?"),
    (P, "إعلان وظيفة", "চাকরির বিজ্ঞাপন", "ই'লান ওয়াযীফা", "Job advert", "iʿlān waẓīfa"),
    (P, "السيرة الذاتية", "সিভি (বায়োডাটা)", "আস-সীরা আয-যাতিইয়া", "CV", "as-sīra adh-dhātiyya",
     "মুখে অনেকে শুধু 'সি ভি' বলে।", "In speech many people just say \"CV\"."),
    (P, "عندي خبرة", "আমার অভিজ্ঞতা আছে", "ইনদি খিবরা", "I have experience", "ʿindi khibra"),
    (P, "خبرة خمس سنين", "পাঁচ বছরের অভিজ্ঞতা", "খিবরা খামস সিনীন", "Five years' experience", "khibra khams sinīn"),
    (P, "أي شغل", "যেকোনো কাজ", "আই শুগল", "Any work", "ay shughl"),
    (P, "ممكن توصي علي؟", "আমার জন্য সুপারিশ করবেন?", "মুমকিন তিওয়াসসি আলাইয়া?", "Could you recommend me?", "mumkin twaṣṣi ʿalayy?",
     "সৌদিতে বেশিরভাগ কাজ পাওয়া যায় চেনাজানা মানুষের মাধ্যমে।", "In Saudi, most jobs are found through people you know."),
  ]),
  ("career", "career-2", "পাঠ ২: ইন্টারভিউ", "Lesson 2: The interview", [
    (W, "مقابلة", "ইন্টারভিউ", "মুগাবালা", "Interview", "mugābala"),
    (P, "عرفنا بنفسك", "নিজের পরিচয় দিন", "আররিফনা বিনাফসাক", "Tell us about yourself", "ʿarrifna binafsak"),
    (P, "إيش كنت تشتغل؟", "আগে কী কাজ করতেন?", "এশ কুনত তিশতাগিল?", "What did you do before?", "ēsh kunt tishtaghil?"),
    (P, "اشتغلت سواق ثلاث سنين", "তিন বছর ড্রাইভারের কাজ করেছি", "ইশতাগালত সাওয়াগ সালাস সিনীন", "I worked as a driver for three years", "ishtaghalt sawwāg thalāth sinīn"),
    (P, "ليش تركت الشغل؟", "আগের কাজ কেন ছাড়লেন?", "লেশ তারাকত আশ-শুগল?", "Why did you leave your job?", "lēsh tarakt ash-shughl?"),
    (P, "أبغى أتطور", "আমি উন্নতি করতে চাই", "আবগা আতাতাওয়ার", "I want to improve myself", "abgha atṭawwar",
     "আগের মালিকের নিন্দা না করে এমন উত্তর দিন।", "Answer like this instead of criticising your old boss."),
    (P, "أتعلم بسرعة", "আমি তাড়াতাড়ি শিখি", "আতাআল্লাম বিসুরআ", "I learn fast", "ataʿallam bsurʿa"),
    (P, "متى تقدر تبدأ؟", "কবে থেকে শুরু করতে পারবেন?", "মাতা তিগদার তিবদা?", "When can you start?", "mata tigdar tibdaʾ?"),
    (P, "أقدر أبدأ على طول", "এখনই শুরু করতে পারি", "আগদার আবদা আলা তূল", "I can start straight away", "agdar abdaʾ ʿala ṭūl"),
  ]),
  ("career", "career-3", "পাঠ ৩: বেতন ও সুবিধা", "Lesson 3: Salary and benefits", [
    (P, "الراتب الأساسي", "মূল বেতন", "আর-রাতিব আল-আসাসি", "Basic salary", "ar-rātib al-asāsi"),
    (P, "بدل سكن", "বাসা ভাতা", "বাদাল সাকান", "Housing allowance", "badal sakan"),
    (P, "بدل مواصلات", "যাতায়াত ভাতা", "বাদাল মুওয়াসালাত", "Transport allowance", "badal muwāṣalāt"),
    (P, "السكن على الشركة؟", "থাকার খরচ কোম্পানির?", "আস-সাকান আলাশ-শারিকা?", "Is housing paid by the company?", "as-sakan ʿala sh-sharika?"),
    (P, "كم ساعة الدوام؟", "ডিউটি কত ঘণ্টা?", "কাম সাআ আদ-দাওয়াম?", "How many hours is the shift?", "kam sāʿa d-dawām?"),
    (W, "أوفر تايم", "ওভারটাইম", "ওভার তাইম", "Overtime", "ōvar tāym"),
    (P, "تذكرة سنوية", "বছরে একটা টিকিট", "তাযকারা সানাউইয়া", "A yearly ticket home", "tadhkara sanawiyya"),
    (P, "التأمين الطبي", "মেডিকেল ইনস্যুরেন্স", "আত-তা'মীন আত-তিব্বি", "Medical insurance", "at-taʾmīn aṭ-ṭibbi"),
    (P, "الراتب قليل شوي", "বেতনটা একটু কম", "আর-রাতিব গালীল শুওয়াই", "The salary's a bit low", "ar-rātib galīl shway"),
  ]),
  ("career", "career-4", "পাঠ ৪: কাজ বদলানো ও ছাড়া", "Lesson 4: Changing or leaving a job", [
    (P, "أبغى أغير شغلي", "কাজ বদলাতে চাই", "আবগা আগাইয়ির শুগলি", "I want to change my job", "abgha aghayyir shughli"),
    (W, "استقالة", "পদত্যাগ (রিজাইন)", "ইসতিগালা", "Resignation", "istigāla"),
    (P, "أبغى أقدم استقالتي", "আমি রিজাইন দিতে চাই", "আবগা আগাদ্দিম ইসতিগালাতি", "I want to hand in my resignation", "abgha agaddim istigālati"),
    (P, "فترة الإشعار", "নোটিশ পিরিয়ড", "ফাতরাত আল-ইশআর", "Notice period", "fatrat al-ishʿār",
     "সাধারণত ৩০-৬০ দিন। চুক্তিপত্রে দেখে নিন।", "Usually 30 to 60 days. Check your contract."),
    (P, "العقد يخلص متى؟", "চুক্তি কবে শেষ?", "আল-আগদ ইখলাস মাতা?", "When does the contract end?", "al-ʿagd yikhlaṣ mata?"),
    (P, "أبغى شهادة خبرة", "অভিজ্ঞতার সনদ চাই", "আবগা শাহাদাত খিবরা", "I want an experience certificate", "abgha shahādat khibra"),
    (W, "مخالصة", "চূড়ান্ত হিসাব নিষ্পত্তি", "মুখালাসা", "Final settlement (clearance)", "mukhālaṣa",
     "সব পাওনা হাতে পাওয়ার আগে 'মুখালাসা'-তে সই করবেন না।", "Don't sign the final settlement until all your dues are paid."),
    (P, "صاحب الشغل الجديد", "নতুন মালিক", "সাহিব আশ-শুগল আল-জাদীদ", "The new employer", "ṣāḥib ash-shughl al-jadīd"),
    (P, "على منصة قوى", "কিওয়া প্ল্যাটফর্মে", "আলা মানাসসাত কিওয়া", "On the Qiwa platform", "ʿala manaṣṣat qiwa",
     "কাজ বদল ও চুক্তির কাজ এই সরকারি প্ল্যাটফর্মে হয়।", "Job changes and contracts go through this government platform."),
  ]),
])


# ---------------------------------------------------------------- 14. Umrah and Hajj
course("umrah-hajj.json", "umrah-hajj", "um",
    "উমরা ও হজ", "Umrah and Hajj",
    "প্রস্তুতি ও নুসুক অ্যাপ, হারামে তাওয়াফ ও সাঈ, ভিড়ে হারিয়ে গেলে, হজের দিনগুলো আর মদিনায়।",
    "Getting ready and the Nusuk app, tawaf and sa'i at the Haram, getting lost in the crowds, the days of Hajj, and Madinah.", [
  ("umrah", "umrah-1", "পাঠ ১: প্রস্তুতি", "Lesson 1: Getting ready", [
    (W, "عمرة", "উমরা", "উমরা", "Umrah", "ʿumra"),
    (W, "الحج", "হজ", "আল-হাজ্জ", "Hajj", "al-ḥajj"),
    (W, "تصريح", "অনুমতিপত্র (পারমিট)", "তাসরীহ", "Permit", "taṣrīḥ",
     "উমরার জন্য নুসুক অ্যাপে পারমিট বুক করতে হয়।", "Umrah needs a permit booked in the Nusuk app."),
    (P, "تطبيق نسك", "নুসুক অ্যাপ", "তাতবীগ নুসুক", "The Nusuk app", "taṭbīg nusuk"),
    (W, "الإحرام", "ইহরাম", "আল-ইহরাম", "Ihram", "al-iḥrām"),
    (W, "الميقات", "মীকাত", "আল-মীগাত", "The miqat", "al-mīgāt",
     "যেখান থেকে ইহরাম বাঁধতে হয়। রিয়াদ থেকে গেলে সাধারণত 'কারন আল-মানাযিল' (আস-সাইল)।", "Where you must enter ihram. Coming from Riyadh, it's usually Qarn al-Manazil (as-Sayl)."),
    (P, "نويت العمرة", "উমরার নিয়ত করলাম", "নাওয়েইত আল-উমরা", "I've made my intention for Umrah", "nawēt al-ʿumra"),
    (P, "لبيك اللهم عمرة", "লাব্বাইক আল্লাহুম্মা উমরা", "লাব্বাইক আল্লাহুম্মা উমরা", "Here I am, O God, for Umrah", "labbayk allāhumma ʿumra"),
    (P, "باص العمرة", "উমরার বাস", "বাস আল-উমরা", "The Umrah bus", "bāṣ al-ʿumra"),
  ]),
  ("umrah", "umrah-2", "পাঠ ২: হারাম শরীফে", "Lesson 2: At the Haram", [
    (W, "الحرم", "হারাম শরীফ", "আল-হারাম", "The Haram", "al-ḥaram"),
    (W, "الكعبة", "কাবা", "আল-কা'বা", "The Kaaba", "al-kaʿba"),
    (W, "الطواف", "তাওয়াফ", "আত-তাওয়াফ", "Tawaf", "aṭ-ṭawāf"),
    (W, "السعي", "সাঈ", "আস-সা'ই", "Sa'i", "as-saʿy"),
    (P, "الصفا والمروة", "সাফা ও মারওয়া", "আস-সাফা ওয়াল-মারওয়া", "Safa and Marwa", "aṣ-ṣafa wal-marwa"),
    (W, "زمزم", "জমজম", "যামযাম", "Zamzam", "zamzam"),
    (P, "الحلق ولا التقصير؟", "মাথা মুণ্ডন না চুল ছোট?", "আল-হালগ ওয়াল্লা আত-তাগসীর?", "Shave or trim?", "al-ḥalg walla t-tagṣīr?"),
    (P, "باب الملك فهد", "বাদশাহ ফাহাদ গেট", "বাব আল-মালিক ফাহাদ", "King Fahd Gate", "bāb al-malik fahad"),
    (P, "الدور الأرضي", "নিচতলা", "আদ-দোর আল-আরদি", "The ground floor", "ad-dōr al-arḍi"),
  ]),
  ("umrah", "umrah-3", "পাঠ ৩: ভিড় ও হারিয়ে যাওয়া", "Lesson 3: Crowds and getting lost", [
    (P, "زحمة مرة", "খুব ভিড়", "যাহমা মাররা", "Very crowded", "zaḥma marra"),
    (P, "لا تدف", "ধাক্কা দিও না", "লা তিদিফফ", "Don't push", "lā tdiff"),
    (P, "ضعت عن جماعتي", "দল থেকে হারিয়ে গেছি", "দিইত আন জামাআতি", "I've lost my group", "ḍiʿt ʿan jamāʿti"),
    (P, "وين نلتقي؟", "কোথায় দেখা করব?", "ওয়েন নিলতাগি?", "Where shall we meet?", "wēn niltagi?"),
    (P, "نتلاقى عند باب الملك عبدالعزيز", "বাদশাহ আব্দুল আজিজ গেটে দেখা হবে", "নিতলাগা ইনদ বাব আল-মালিক আব্দুলআযীয", "Let's meet at King Abdulaziz Gate", "nitlāga ʿind bāb al-malik ʿabdulʿazīz",
     "ভিড়ে হারিয়ে গেলে কোথায় দেখা হবে, আগেই একটা গেট ঠিক করে নিন।", "Agree on a meeting gate before you go in, in case you get separated."),
    (P, "اسأل العسكري", "নিরাপত্তাকর্মীকে জিজ্ঞেস করুন", "ইসআল আল-আসকারি", "Ask the guard", "isʾal al-ʿaskari",
     "পুলিশ বা নিরাপত্তাকর্মীকে সৌদিরা 'আসকারি' বলে।", "Saudis call police and guards ʿaskari."),
    (P, "كرسي متحرك", "হুইলচেয়ার", "কুরসি মুতাহাররিক", "Wheelchair", "kursi mutaḥarrik"),
  ]),
  ("umrah", "umrah-4", "পাঠ ৪: হজের দিনগুলো", "Lesson 4: The days of Hajj", [
    (W, "منى", "মিনা", "মিনা", "Mina", "mina"),
    (W, "عرفة", "আরাফাহ", "আরাফা", "Arafat", "ʿarafa"),
    (W, "مزدلفة", "মুযদালিফা", "মুযদালিফা", "Muzdalifah", "muzdalifa"),
    (P, "رمي الجمرات", "কংকর নিক্ষেপ", "রামই আল-জামারাত", "Stoning the pillars", "ramy al-jamarāt"),
    (W, "الخيمة", "তাঁবু", "আল-খেইমা", "The tent", "al-khēma"),
    (P, "رقم المخيم", "তাঁবুর ক্যাম্প নম্বর", "রাগম আল-মুখাইয়াম", "Camp number", "ragm al-mukhayyam",
     "ক্যাম্প নম্বর কার্ডে লিখে সবসময় সাথে রাখুন।", "Keep your camp number written on a card with you at all times."),
    (P, "يوم النحر", "কুরবানির দিন", "ইয়োম আন-নাহর", "The day of sacrifice", "yōm an-naḥr"),
    (W, "الهدي", "কুরবানির পশু (হাদি)", "আল-হাদি", "The sacrificial animal", "al-hady"),
  ]),
  ("umrah", "umrah-5", "পাঠ ৫: মদিনায়", "Lesson 5: In Madinah", [
    (W, "المدينة", "মদিনা", "আল-মাদীনা", "Madinah", "al-madīna"),
    (P, "المسجد النبوي", "মসজিদে নববি", "আল-মাসজিদ আন-নাবাউই", "The Prophet's Mosque", "al-masjid an-nabawi"),
    (W, "الروضة", "রওজা", "আর-রাওদা", "The Rawdah", "ar-rawḍa",
     "রওজায় যেতে নুসুক অ্যাপে আগে বুকিং লাগে।", "Visiting the Rawdah needs a booking in the Nusuk app."),
    (P, "السلام عليك يا رسول الله", "আসসালামু আলাইকা ইয়া রাসূলাল্লাহ", "আসসালামু আলাইকা ইয়া রাসূলাল্লাহ", "Peace be upon you, O Messenger of God", "as-salāmu ʿalayka yā rasūl allāh"),
    (P, "مسجد قباء", "কুবা মসজিদ", "মাসজিদ কুবা", "Quba Mosque", "masjid qubāʾ"),
    (W, "البقيع", "জান্নাতুল বাকি", "আল-বাগী", "Al-Baqi (cemetery)", "al-bagīʿ"),
    (P, "عمرة مقبولة", "উমরা কবুল হোক", "উমরা মাগবূলা", "May your Umrah be accepted", "ʿumra magbūla"),
    (P, "حج مبرور", "হজ কবুল হোক", "হাজ্জ মাবরূর", "May your Hajj be accepted", "ḥajj mabrūr"),
  ]),
])
