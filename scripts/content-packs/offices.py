# Builds the "Iqama, Absher and offices" course (content-packs/iqama-offices.json):
# papers, Absher, exit re-entry and final exit, waiting at the Jawazat,
# the sponsor and the labour office, and a lost iqama, police and the embassy.
# Run from this folder:  python offices.py
# Rows: (type, arabic, bangla, bn_tr, english, en_tr[, note_bn, note_en]).
# New phrases use the white dialect (إيش, أبغى); rows whose Arabic already
# exists in another course are copied word for word, so the import reuses them
# (with their audio) instead of adding them twice.
from build import W, P, make_pack

LESSONS = [
  ("offices", "offices-1", "পাঠ ১: ইকামা ও কাগজপত্র", "Lesson 1: Your iqama and papers", [
    # shared with Understanding Saudis and Numbers
    (W, "الإقامة", "ইকামা", "আল-ইগামা", "Iqama (residence permit)", "al-igāma",
     "সবসময় সাথে রাখুন — পুলিশ চাইতে পারে।", "Always carry it. Police can ask to see it."),
    (W, "الجواز", "পাসপোর্ট", "আল-জাওয়ায", "Passport", "al-jawāz", "", ""),
    (W, "الكفيل", "কফিল (স্পন্সর)", "আল-কাফীল", "The sponsor", "al-kafīl", "", ""),
    (P, "تجديد الإقامة", "ইকামা নবায়ন", "তাজদীদ আল-ইগামা", "Iqama renewal", "tajdīd al-igāma", "", ""),
    (P, "الإقامة تخلص متى؟", "ইকামার মেয়াদ কবে শেষ?", "আল-ইগামা তিখলাস মাতা?", "When does the iqama expire?", "al-igāma tikhlaṣ mata?", "", ""),
    # new
    (P, "هوية مقيم", "মুকীম পরিচয়পত্র (ইকামার নতুন নাম)", "হাউইয়াত মুগীম", "Resident ID (the iqama's official name)", "hawiyyat mugīm",
     "ইকামা কার্ডের সরকারি নাম এখন 'হাউইয়াত মুগীম'। লোকে মুখে এখনো 'ইগামা' বলে।", "The card's official name is now hawiyyat mugīm, but people still say igāma."),
    (P, "رقم الإقامة", "ইকামা নম্বর", "রাগম আল-ইগামা", "Iqama number", "ragm al-igāma",
     "প্রায় সব অফিসে আগে এটাই চায়। মুখস্থ রাখুন।", "Almost every office asks for this first. Learn it by heart."),
    (W, "الأوراق", "কাগজপত্র", "আল-আওরাগ", "The papers, documents", "al-awrāg"),
    (P, "الأوراق كاملة؟", "কাগজপত্র সব ঠিক আছে তো?", "আল-আওরাগ কামলা?", "Are the papers complete?", "al-awrāg kāmla?"),
    (P, "ناقص ورقة", "একটা কাগজ কম আছে", "নাগিস ওয়ারগা", "One paper is missing", "nāgiṣ warga"),
    (P, "الأصل والصورة", "আসল কপি আর ফটোকপি", "আল-আসল ওয়াস-সূরা", "The original and a copy", "al-aṣl waṣ-ṣūra",
     "'সূরা' মানে ছবি, আবার ফটোকপিও।", "ṣūra means a photo, and also a photocopy."),
    (P, "صورة شخصية", "পাসপোর্ট সাইজ ছবি", "সূরা শাখসিইয়া", "Passport photo", "ṣūra shakhṣiyya",
     "সাদা ব্যাকগ্রাউন্ডের ছবি চায়। স্টুডিওতে 'সূরা লিল-জাওয়ায' বললেও বোঝে।", "They want a white background. At a studio you can also say ṣūra lil-jawāz."),
  ]),
  ("offices", "offices-2", "পাঠ ২: আবশির ও অনলাইন আবেদন", "Lesson 2: Absher and applying online", [
    (P, "تطبيق أبشر", "আবশির অ্যাপ (সরকারি অ্যাপ)", "তাতবীগ আবশির", "The Absher app (government app)", "taṭbīg abshir",
     "ইকামা, ভিসা, জরিমানা — প্রায় সবকিছু এই অ্যাপে। 'আবশির' কথাটার মানে 'অবশ্যই, খুশি মনে'।", "Iqama, visas, fines: almost everything is in this app. The word abshir also means \"sure, gladly\"."),
    (P, "حساب أبشر", "আবশির অ্যাকাউন্ট", "হিসাব আবশির", "Absher account", "ḥisāb abshir"),
    (P, "سجل دخول", "লগইন করুন", "সাজ্জিল দুখূল", "Log in", "sajjil dukhūl"),
    (P, "رمز التحقق", "ভেরিফিকেশন কোড (OTP)", "রামায আত-তাহাগগুগ", "Verification code", "ramz at-taḥagguq",
     "এই কোড কাউকে বলবেন না — অফিসের লোক পরিচয় দিলেও না। প্রতারকরা এভাবেই টাকা চুরি করে।", "Never tell anyone this code, even someone who says they're from an office. Scammers steal money this way."),
    (P, "ما وصلني رمز", "আমার কাছে কোড আসেনি", "মা ওয়াসালনি রামায", "I didn't get a code", "mā waṣalni ramz"),
    (P, "قدم طلب", "আবেদন করুন", "গাদ্দিম তালাব", "Submit an application", "gaddim ṭalab"),
    (P, "الطلب تحت الإجراء", "আবেদন প্রক্রিয়াধীন আছে", "আত-তালাব তাহত আল-ইজরা", "The application is being processed", "aṭ-ṭalab taḥt al-ijrāʾ"),
    (P, "انقبل الطلب", "আবেদন মঞ্জুর হয়েছে", "ইনগিবাল আত-তালাব", "The application was accepted", "ingibal aṭ-ṭalab"),
    (P, "انرفض الطلب", "আবেদন বাতিল হয়েছে", "ইনরাফাদ আত-তালাব", "The application was rejected", "inrafaḍ aṭ-ṭalab"),
    # shared with Daily Life Arabic
    (W, "رسوم", "ফি / চার্জ", "রুসূম", "Fees", "rusūm", "", ""),
    (P, "سدد الرسوم", "ফি পরিশোধ করুন", "সাদ্দিদ আর-রুসূম", "Pay the fees", "saddid ar-rusūm",
     "সরকারি ফি সাধারণত ব্যাংকের অ্যাপে 'সাদাদ' দিয়ে দেওয়া হয়।", "Government fees are usually paid through SADAD in your bank app."),
    (W, "مقيم", "প্রবাসী (মুকীম)", "মুগীম", "Resident (foreigner living here)", "mugīm"),
  ]),
  ("offices", "offices-3", "পাঠ ৩: ছুটিতে দেশে যাওয়া ও ফাইনাল এক্সিট", "Lesson 3: Exit re-entry and final exit", [
    # shared with Understanding Saudis
    (P, "خروج وعودة", "এক্সিট রি-এন্ট্রি ভিসা", "খুরূজ ওয়া আওদা", "Exit re-entry visa", "khurūj w-ʿawda",
     "দেশে ছুটিতে যেতে এই ভিসা লাগে — কফিল 'আবশির' দিয়ে দেয়।", "You need it to go home on leave. Your sponsor issues it through Absher."),
    # new
    (W, "تأشيرة", "ভিসা", "তা'শীরা", "Visa", "taʾshīra"),
    (P, "طلع لي خروج وعودة", "আমাকে একটা এক্সিট রি-এন্ট্রি দিন", "তাল্লি লি খুরূজ ওয়া আওদা", "Please issue me an exit re-entry", "ṭalliʿ li khurūj w-ʿawda",
     "কফিল বা কোম্পানির অফিসকে বলুন।", "Say this to your sponsor or the company office."),
    (P, "مفرد ولا متعدد؟", "একবারের না একাধিকবারের?", "মুফরাদ ওয়াল্লা মুতাআদ্দিদ?", "Single or multiple?", "mufrad walla mutaʿaddid?",
     "'মুফরাদ' ভিসায় একবার যাওয়া-আসা, 'মুতাআদ্দিদ' ভিসায় কয়েকবার।", "Single lets you leave and return once; multiple lets you go several times."),
    (P, "كم شهر التأشيرة؟", "ভিসা কত মাসের?", "কাম শাহার আত-তা'শীরা?", "How many months is the visa?", "kam shahar at-taʾshīra?"),
    (P, "لازم ترجع قبل ما تخلص التأشيرة", "ভিসার মেয়াদ শেষ হওয়ার আগেই ফিরতে হবে", "লাযিম তিরজা গাবল মা তিখলাস আত-তা'শীরা", "You must come back before the visa ends", "lāzim tirjaʿ gabl mā tikhlaṣ at-taʾshīra",
     "সময়মতো না ফিরলে কয়েক বছর একই কফিল ছাড়া সৌদিতে ফেরা আটকে যেতে পারে।", "If you don't return in time, you can be barred from coming back for years, except with the same sponsor."),
    (P, "مدد التأشيرة", "ভিসার মেয়াদ বাড়ান", "মাদ্দিদ আত-তা'শীরা", "Extend the visa", "maddid at-taʾshīra"),
    (P, "خروج نهائي", "ফাইনাল এক্সিট (একেবারে দেশে ফেরা)", "খুরূজ নিহাঈ", "Final exit", "khurūj nihāʾi",
     "একেবারে চলে যাওয়ার আগে বেতন আর চাকরি শেষের পাওনা বুঝে নিন।", "Before you leave for good, collect your salary and end-of-service pay."),
    (P, "أبغى خروج نهائي", "আমি ফাইনাল এক্সিট চাই", "আবগা খুরূজ নিহাঈ", "I want a final exit", "abgha khurūj nihāʾi"),
    (W, "المطار", "বিমানবন্দর", "আল-মাতার", "The airport", "al-maṭār", "", ""),
    (W, "ختم", "সিল", "খাতম", "Stamp", "khatm"),
  ]),
  ("offices", "offices-4", "পাঠ ৪: জাওয়াযাত অফিসে", "Lesson 4: At the Jawazat office", [
    # shared with Understanding Saudis, Numbers and Hospital
    (W, "الجوازات", "পাসপোর্ট অফিস", "আল-জাওয়াযাত", "Passport office (Jawazat)", "al-jawāzāt", "", ""),
    (P, "عندي موعد", "আমার অ্যাপয়েন্টমেন্ট আছে", "ইনদি মাওইদ", "I have an appointment", "ʿindi mawʿid", "", ""),
    (P, "انتظر دورك", "আপনার পালা আসা পর্যন্ত অপেক্ষা করুন", "ইনতাদির দোরাক", "Wait for your turn", "intaẓir dōrak", "", ""),
    # new
    (P, "خذ رقم", "নম্বর (টোকেন) নিন", "খুদ রাগম", "Take a number", "khudh ragm",
     "দরজার পাশের মেশিন থেকে টোকেন নিন, তারপর স্ক্রিনে নম্বর দেখুন।", "Take a ticket from the machine by the door, then watch for your number on the screen."),
    (P, "دوري متى؟", "আমার পালা কখন?", "দোরি মাতা?", "When is my turn?", "dōri mata?"),
    (W, "الشباك", "কাউন্টার", "আশ-শুব্বাক", "The counter", "ash-shubbāk",
     "'শুব্বাক খামসা' = ৫ নম্বর কাউন্টার।", "shubbāk khamsa = counter number 5."),
    (P, "الدور الثاني", "দোতলা", "আদ-দোর আস-সানি", "The second floor", "ad-dōr ath-thāni",
     "'দোর' মানে পালা, আবার তলাও।", "dōr means a turn, and also a floor."),
    (W, "المعاملة", "কাজের ফাইল / আবেদন", "আল-মুআমালা", "Your paperwork, your case", "al-muʿāmala",
     "অফিসে খুব শোনা যায়: যে কাজে এসেছেন, সেটাই 'মুআমালা'।", "You hear it all the time: whatever you came to get done is your muʿāmala."),
    (P, "المعاملة خلصت؟", "আমার কাজটা হয়েছে?", "আল-মুআমালা খালাসাত?", "Is my paperwork done?", "al-muʿāmala khalaṣat?"),
    (P, "عبي النموذج", "ফর্মটা পূরণ করুন", "আব্বি আন-নামূযাজ", "Fill in the form", "ʿabbi n-namūdhaj"),
    (P, "وقع هنا", "এখানে সই করুন", "ওয়াগগি হিনা", "Sign here", "waggiʿ hina"),
    (P, "النظام واقف", "সিস্টেম বন্ধ (কাজ করছে না)", "আন-নিযাম ওয়াগিফ", "The system is down", "an-niẓām wāgif",
     "কম্পিউটার কাজ না করলে এটা শুনবেন। সাধারণত একটু পরে আবার আসতে বলে।", "You'll hear this when the computers aren't working. Usually they ask you to come back later."),
    (P, "راجعنا بكرة", "কাল আবার আসুন", "রাজিনা বুকরা", "Come back to us tomorrow", "rājiʿna bukra"),
  ]),
  ("offices", "offices-5", "পাঠ ৫: কফিল, চুক্তি ও শ্রম অফিস", "Lesson 5: Sponsor, contract and labour office", [
    # shared with Understanding Saudis
    (P, "نقل كفالة", "কফিল বদল", "নাগল কাফালা", "Sponsorship transfer", "nagl kafāla", "", ""),
    (P, "مكتب العمل", "শ্রম অফিস", "মাকতাব আল-আমাল", "Labour office", "maktab al-ʿamal",
     "বেতন বা চুক্তি নিয়ে সমস্যা হলে এখানে অভিযোগ করা যায়।", "You can complain here about pay or contract problems."),
    (W, "حقوقي", "আমার পাওনা / অধিকার", "হুগূগি", "My dues, my rights", "ḥugūgi", "", ""),
    # new
    (P, "عقد العمل", "কাজের চুক্তিপত্র", "আগদ আল-আমাল", "Work contract", "ʿagd al-ʿamal",
     "চুক্তি 'কিওয়া' অ্যাপে দেখা যায়। সই করার আগে বেতন আর কাজ মিলিয়ে নিন।", "You can see your contract in the Qiwa app. Check the pay and the job before you sign."),
    (W, "المهنة", "পেশা (ইকামায় লেখা)", "আল-মিহনা", "Profession (on the iqama)", "al-mihna",
     "ইকামায় লেখা পেশার বাইরে অন্য কাজ করলে জরিমানা হতে পারে।", "Working in a job other than the one on your iqama can bring a fine."),
    (P, "تغيير المهنة", "পেশা পরিবর্তন", "তাগঈর আল-মিহনা", "Change of profession", "taghyīr al-mihna"),
    (W, "شكوى", "অভিযোগ", "শাকওয়া", "Complaint", "shakwa"),
    (P, "أبغى أقدم شكوى", "আমি অভিযোগ করতে চাই", "আবগা আগাদ্দিম শাকওয়া", "I want to make a complaint", "abgha agaddim shakwa"),
    (P, "الكفيل ما جدد الإقامة", "কফিল ইকামা নবায়ন করেনি", "আল-কাফীল মা জাদ্দাদ আল-ইগামা", "The sponsor didn't renew the iqama", "al-kafīl mā jaddad al-igāma"),
    (P, "الراتب ما نزل من ثلاث شهور", "তিন মাস ধরে বেতন আসেনি", "আর-রাতিব মা নিযিল মিন সালাস শুহূর", "The salary hasn't come for three months", "ar-rātib mā nizil min thalāth shuhūr"),
    (W, "محامي", "উকিল", "মুহামি", "Lawyer", "muḥāmi"),
    (P, "أبغى مترجم", "আমি একজন দোভাষী চাই", "আবগা মুতারজিম", "I want a translator", "abgha mutarjim",
     "অফিস বা কোর্টে কথা বুঝতে না পারলে এটা বলুন।", "Say this at an office or court when you can't follow what's being said."),
  ]),
  ("offices", "offices-6", "পাঠ ৬: ইকামা হারানো, পুলিশ ও দূতাবাস", "Lesson 6: Lost iqama, police and the embassy", [
    (P, "ضاعت إقامتي", "আমার ইকামা হারিয়ে গেছে", "দাআত ইগামতি", "I've lost my iqama", "ḍāʿat igāmti"),
    (P, "بدل فاقد", "হারানো কার্ডের বদলে নতুন কার্ড", "বাদাল ফাগিদ", "Replacement for a lost card", "badal fāgid",
     "হারানো ইকামার নতুন কার্ড এই নামে আবশির থেকে আবেদন করা হয়, ফি লাগে।", "A new card for a lost iqama is applied for under this name in Absher, and there's a fee."),
    # shared with the Drivers job pack
    (W, "الشرطة", "পুলিশ", "আশ-শুরতা", "The police", "ash-shurṭa", "", ""),
    # new
    (W, "بلاغ", "অভিযোগ / রিপোর্ট (পুলিশে)", "বালাগ", "A report (to the police)", "balāgh"),
    (P, "أبغى أسوي بلاغ", "আমি রিপোর্ট করতে চাই", "আবগা আসাওয়ি বালাগ", "I want to file a report", "abgha asawwi balāgh"),
    (P, "انسرقت محفظتي", "আমার মানিব্যাগ চুরি হয়েছে", "ইনসারাগাত মাহফাযতি", "My wallet was stolen", "insaragat maḥfaẓti"),
    (P, "وين إقامتك؟", "আপনার ইকামা কোথায়?", "ওয়েন ইগামতাক?", "Where's your iqama?", "wēn igāmtak?",
     "চেকপয়েন্টে পুলিশ এটা জিজ্ঞেস করে।", "Police ask this at checkpoints."),
    (P, "الهوية الرقمية", "ডিজিটাল আইডি (আবশিরে)", "আল-হাউইয়া আর-রাগামিইয়া", "Digital ID (in Absher)", "al-hawiyya ar-ragamiyya",
     "কার্ড সাথে না থাকলে আবশির অ্যাপে ডিজিটাল আইডি দেখাতে পারেন।", "If you don't have the card on you, you can show the digital ID in the Absher app."),
    (W, "السفارة", "দূতাবাস", "আস-সাফারা", "The embassy", "as-safāra",
     "বাংলাদেশ দূতাবাস রিয়াদে, কনস্যুলেট জেদ্দায়।", "The Bangladesh embassy is in Riyadh, and the consulate is in Jeddah."),
    (P, "جوازي انتهى", "আমার পাসপোর্টের মেয়াদ শেষ", "জাওয়াযি ইনতাহা", "My passport has expired", "jawāzi intaha"),
    (P, "تجديد الجواز", "পাসপোর্ট নবায়ন", "তাজদীদ আল-জাওয়ায", "Passport renewal", "tajdīd al-jawāz",
     "পাসপোর্ট নবায়ন হয় নিজের দেশের দূতাবাসে, জাওয়াযাতে নয়।", "Passports are renewed at your own country's embassy, not at the Jawazat."),
  ]),
]

# make_pack wants rows of 6 or 8 fields
LESSONS = [(c, i, tb, te, [r if len(r) == 8 else (*r, "", "") for r in rows])
           for c, i, tb, te, rows in LESSONS]

make_pack("iqama-offices.json", {
    "id": "iqama-offices",
    "title_bn": "ইকামা, আবশির ও সরকারি অফিস",
    "title_en": "Iqama, Absher and offices",
    "description_bn": "ইকামা ও কাগজপত্র, আবশির অ্যাপ, ছুটির এক্সিট রি-এন্ট্রি ও ফাইনাল এক্সিট, জাওয়াযাত অফিসের লাইন, কফিল ও শ্রম অফিস, আর ইকামা হারালে পুলিশ ও দূতাবাস।",
    "description_en": "Your iqama and papers, the Absher app, exit re-entry and final exit, queues at the Jawazat, the sponsor and the labour office, and what to say if you lose your iqama: police and the embassy.",
    "type": "topic", "is_free": True,
}, LESSONS, "io")
