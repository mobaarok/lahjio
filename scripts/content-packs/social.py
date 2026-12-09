# Builds four social-life courses (one JSON file each in content-packs/):
# feelings, describing, hospitality-majlis, respect-taboo.
# Run from this folder:  python social.py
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


# ---------------------------------------------------------------- 7. Feelings
course("feelings.json", "feelings", "fe",
    "অনুভূতি ও সান্ত্বনা", "Feelings",
    "খুশি, ক্লান্ত, মন খারাপ, দেশের জন্য মন কেমন করা — নিজের অনুভূতি বলা, অন্যকে জিজ্ঞেস করা আর বন্ধুকে সান্ত্বনা দেওয়া।",
    "Happy, tired, upset, homesick: saying how you feel, asking others, and comforting a friend.", [
  ("feelings", "feelings-1", "পাঠ ১: আমার কেমন লাগছে", "Lesson 1: How I feel", [
    (W, "مبسوط", "খুশি", "মাবসূত", "Happy", "mabsūṭ"),
    (W, "زعلان", "রাগ / মন খারাপ", "যালান", "Upset", "zaʿlān"),
    (W, "طفشان", "বোর হচ্ছি", "তাফশান", "Bored", "ṭafshān", "সৌদি তরুণদের খুব প্রিয় শব্দ।", "A favourite word of young Saudis."),
    (W, "قلقان", "দুশ্চিন্তায় আছি", "গালগান", "Worried", "galgān"),
    (W, "خايف", "ভয় পাচ্ছি", "খাইফ", "Scared", "khāyif"),
    (W, "معصب", "রেগে আছি", "মুআসসিব", "Angry", "mʿaṣṣib"),
    (W, "محبط", "হতাশ", "মুহবাত", "Disappointed, down", "muḥbaṭ"),
    (W, "فرحان", "আনন্দিত", "ফারহান", "Glad, delighted", "farḥān"),
    (P, "مشتاق لأهلي", "পরিবারের কথা মনে পড়ছে", "মুশতাগ লি-আহলি", "I miss my family", "mushtāg li-ahli"),
  ]),
  ("feelings", "feelings-2", "পাঠ ২: অন্যকে জিজ্ঞেস করা", "Lesson 2: Asking how someone feels", [
    (P, "انت بخير؟", "তুমি ঠিক আছ?", "ইনতা বিখেইর?", "Are you OK?", "inta bkhēr?"),
    (P, "ليش زعلان؟", "মন খারাপ কেন?", "লেশ যা'লান?", "Why are you upset?", "lēsh zaʿlān?"),
    (P, "شكلك تعبان", "তোমাকে ক্লান্ত দেখাচ্ছে", "শাকলাক তাআবান", "You look tired", "shaklak taʿbān"),
    (P, "صاير شي؟", "কিছু হয়েছে?", "সায়ির শাই?", "Has something happened?", "ṣāyir shay?"),
    (P, "تبغى تتكلم؟", "কথা বলতে চাও?", "তাবগা তিতকাল্লাম?", "Do you want to talk?", "tabgha titkallam?"),
    (P, "مزاجي مو زين", "আমার মেজাজ ভালো না", "মাযাজি মূ যেইন", "I'm not in a good mood", "mazāji mū zēn"),
    (P, "نفسيتي تعبانة", "মন ভালো নেই", "নাফসিইয়াতি তা'বানা", "I'm feeling down", "nafsiyyati taʿbāna"),
    (P, "ما نمت زين", "ভালো ঘুম হয়নি", "মা নিমত যেইন", "I didn't sleep well", "mā nimt zēn"),
  ]),
  ("feelings", "feelings-3", "পাঠ ৩: দেশের জন্য মন কেমন", "Lesson 3: Missing home", [
    (P, "الغربة صعبة", "প্রবাস জীবন কঠিন", "আল-গুরবা সা'বা", "Life abroad is hard", "al-ghurba ṣaʿba",
     "'গুরবা' মানে ঘর থেকে দূরে থাকা, প্রবাস।", "ghurba means being far from home."),
    (P, "اشتقت لأمي", "মায়ের কথা খুব মনে পড়ছে", "ইশতাগত লি-উম্মি", "I miss my mother", "ishtagt li-ummi"),
    (P, "عيالي وحشوني", "বাচ্চাদের কথা খুব মনে পড়ছে", "ইয়ালি ওয়াহহাশূনি", "I miss my kids", "ʿiyāli waḥḥashūni"),
    (P, "كلمتهم فيديو", "তাদের সাথে ভিডিও কলে কথা বলেছি", "কাল্লামতাহুম ফিদিও", "I video-called them", "kallamthum vīdyo"),
    (P, "باقي لي سنة", "আর এক বছর বাকি", "বাগি লি সানা", "I have one year left", "bāgi li sana"),
    (P, "أعد الأيام", "দিন গুনছি", "আ'ইদ্দ আল-আইয়াম", "I'm counting the days", "aʿidd al-ayyām"),
    (P, "إن شاء الله تشوفهم قريب", "ইনশাআল্লাহ শিগগিরই দেখা হবে", "ইনশাআল্লাহ তিশূফহুম গারীব", "God willing, you'll see them soon", "inshāʾallāh tshūfhum garīb"),
  ]),
  ("feelings", "feelings-4", "পাঠ ৪: বন্ধুকে সান্ত্বনা দেওয়া", "Lesson 4: Comforting a friend", [
    (P, "كلنا معك", "আমরা সবাই তোমার সাথে আছি", "কুল্লানা মাআক", "We're all with you", "killana maʿak"),
    (W, "اصبر", "ধৈর্য ধরো", "ইসবির", "Be patient", "iṣbir"),
    (P, "بتعدي", "এটাও কেটে যাবে", "বিত'আদ্দি", "It'll pass", "bitʿaddi"),
    (P, "الله يفرجها", "আল্লাহ সহজ করে দিন", "আল্লাহ ইফাররিজহা", "May God ease it", "allāh yfarrijha"),
    (P, "أنا هنا إذا احتجت شي", "কিছু লাগলে আমি আছি", "আনা হিনা ইযা ইহতাজত শাই", "I'm here if you need anything", "ana hina idha iḥtajt shay"),
    (P, "خلنا نطلع نغير جو", "চলো বাইরে গিয়ে মনটা হালকা করি", "খাল্লনা নিতলা নিগাইয়ির জাও", "Let's go out for a change of scene", "khallna niṭlaʿ nghayyir jaww"),
    (P, "الصبر زين", "ধৈর্য ভালো জিনিস", "আস-সাবর যেইন", "Patience is good", "aṣ-ṣabr zēn"),
  ]),
  ("feelings", "feelings-5", "পাঠ ৫: খুশি ও কৃতজ্ঞতা", "Lesson 5: Happy and thankful", [
    (P, "مبسوط مرة", "খুব খুশি", "মাবসূত মাররা", "Very happy", "mabsūṭ marra"),
    (P, "فرحتني", "তুমি আমাকে খুশি করলে", "ফাররাহতানি", "You made me happy", "farraḥtani"),
    (P, "مشكور على وقفتك", "পাশে থাকার জন্য ধন্যবাদ", "মাশকূর আলা ওয়াগফাতাক", "Thanks for standing by me", "mashkūr ʿala wagftak"),
    (P, "ما أنسى لك هذا", "এটা কখনো ভুলব না", "মা আনসা লাক হাযা", "I won't forget this", "mā ansa lak hādha"),
    (P, "الحمد لله على كل حال", "সব অবস্থায় আলহামদুলিল্লাহ", "আল-হামদুলিল্লাহ আলা কুল্ল হাল", "Thank God in every situation", "al-ḥamdu lillāh ʿala kill ḥāl"),
  ]),
])


# ---------------------------------------------------------------- 5. Describing people and things
course("describing.json", "describing", "ds",
    "মানুষ ও জিনিসের বর্ণনা", "Describing people and things",
    "বড়-ছোট, রঙ, নতুন-পুরনো, মানুষ দেখতে কেমন, তুলনা ('এটা ওটার চেয়ে সস্তা') আর ঠিক কোনটা চাইছেন তা বোঝানো।",
    "Big and small, colours, new and old, what people look like, comparing (\"cheaper than\"), and pointing out exactly which one you mean.", [
  ("describe", "describe-1", "পাঠ ১: আকার", "Lesson 1: Size and shape", [
    (W, "كبير", "বড়", "কাবীর", "Big", "kabīr"),
    (W, "صغير", "ছোট", "সাগীর", "Small", "ṣaghīr"),
    (W, "طويل", "লম্বা", "তাউইল", "Long, tall", "ṭawīl"),
    (W, "قصير", "খাটো / ছোট", "গাসীর", "Short", "gaṣīr"),
    (W, "عريض", "চওড়া", "আরীদ", "Wide", "ʿarīḍ"),
    (W, "ثقيل", "ভারী", "সাগীল", "Heavy", "thagīl"),
    (W, "خفيف", "হালকা", "খাফীফ", "Light (weight)", "khafīf"),
    (W, "مدور", "গোল", "মুদাওয়ার", "Round", "mudawwar"),
    (W, "مربع", "চারকোনা", "মুরাব্বা", "Square", "murabbaʿ"),
  ]),
  ("describe", "describe-2", "পাঠ ২: রঙ ও অবস্থা", "Lesson 2: Colours and condition", [
    (W, "أخضر", "সবুজ", "আখদার", "Green", "akhḍar"),
    (W, "أصفر", "হলুদ", "আসফার", "Yellow", "aṣfar"),
    (W, "بني", "বাদামি", "বুন্নি", "Brown", "bunni"),
    (W, "رمادي", "ধূসর", "রামাদি", "Grey", "ramādi"),
    (W, "فاتح", "হালকা (রঙ)", "ফাতিহ", "Light (colour)", "fātiḥ"),
    (W, "غامق", "গাঢ় (রঙ)", "গামিগ", "Dark (colour)", "ghāmig"),
    (W, "قديم", "পুরনো", "গাদীম", "Old (thing)", "gadīm"),
    (W, "وسخ", "নোংরা", "ওয়াসিখ", "Dirty", "wasikh"),
  ]),
  ("describe", "describe-3", "পাঠ ৩: মানুষের বর্ণনা", "Lesson 3: Describing people", [
    (W, "شاب", "যুবক", "শাব্ব", "Young man", "shābb"),
    (W, "شايب", "বয়স্ক (পাকা চুল)", "শাইব", "Old man (grey-haired)", "shāyib"),
    (W, "نحيف", "রোগা", "নাহীফ", "Thin (person)", "naḥīf"),
    (P, "طويل ومليان", "লম্বা ও মোটাসোটা", "তাউইল ও মালইয়ান", "Tall and well-built", "ṭawīl w-malyān"),
    (P, "عنده لحية", "তার দাড়ি আছে", "ইনদাহ লিহইয়া", "He has a beard", "ʿindah liḥya"),
    (P, "لابس ثوب أبيض", "সাদা থোব পরা", "লাবিস সোব আবইয়াদ", "Wearing a white thobe", "lābis thōb abyaḍ"),
    (P, "لابس نظارة", "চশমা পরা", "লাবিস নাদ্দারা", "Wearing glasses", "lābis naẓẓāra"),
    (W, "عصبي", "রাগী", "আসাবি", "Short-tempered", "ʿaṣabi"),
    (W, "هادي", "শান্ত", "হাদি", "Calm, quiet", "hādi"),
    (W, "كريم", "উদার", "কারীম", "Generous", "karīm"),
  ]),
  ("describe", "describe-4", "পাঠ ৪: তুলনা", "Lesson 4: Comparing", [
    (W, "أرخص", "আরও সস্তা", "আরখাস", "Cheaper", "arkhaṣ"),
    (W, "أغلى", "আরও দামি", "আগলা", "More expensive", "aghla"),
    (W, "أحسن", "আরও ভালো", "আহসান", "Better", "aḥsan"),
    (W, "أسرع", "আরও দ্রুত", "আসরা", "Faster", "asraʿ"),
    (P, "هذا أرخص من ذاك", "এটা ওটার চেয়ে সস্তা", "হাযা আরখাস মিন যাক", "This is cheaper than that one", "hādha arkhaṣ min dhāk",
     "তুলনা: শব্দ + 'মিন' (চেয়ে)। আরখাস মিন = চেয়ে সস্তা।", "To compare: the word + min (than). arkhaṣ min = cheaper than."),
    (P, "الرياض أكبر من جدة", "রিয়াদ জেদ্দার চেয়ে বড়", "আর-রিয়াদ আকবার মিন জিদ্দা", "Riyadh is bigger than Jeddah", "ar-riyāḍ akbar min jidda"),
    (W, "الأحسن", "সবচেয়ে ভালো", "আল-আহসান", "The best", "al-aḥsan"),
    (W, "مثل", "মতো", "মিসল", "Like, the same as", "mithl"),
    (P, "نفس اللون", "একই রঙ", "নাফস আল-লোন", "The same colour", "nafs al-lōn"),
  ]),
  ("describe", "describe-5", "পাঠ ৫: ঠিক কোনটা", "Lesson 5: The one you mean", [
    (W, "اللي", "যেটা / যে", "ইল্লি", "The one that, which", "illi",
     "'ইল্লি' দিয়ে বর্ণনা জোড়া হয়: আর-রাজ্জাল ইল্লি লাবিস আহমার।", "illi joins a description: ar-rajjāl illi lābis aḥmar."),
    (P, "اللي هناك", "ওখানে যেটা", "ইল্লি হিনাক", "The one over there", "illi hnāk"),
    (P, "اللي جنبه", "পাশেরটা", "ইল্লি জাম্বাহ", "The one next to it", "illi jambah"),
    (P, "اللي فوق", "ওপরেরটা", "ইল্লি ফোগ", "The one on top", "illi fōg"),
    (P, "الكبير ولا الصغير؟", "বড়টা না ছোটটা?", "আল-কাবীর ওয়াল্লা আস-সাগীর?", "The big one or the small one?", "al-kabīr walla ṣ-ṣaghīr?"),
    (P, "الرجال اللي لابس أحمر", "লাল পরা লোকটা", "আর-রাজ্জাল ইল্লি লাবিস আহমার", "The man wearing red", "ar-rajjāl illi lābis aḥmar"),
    (P, "الشنطة السودا", "কালো ব্যাগটা", "আশ-শানতা আস-সোদা", "The black bag", "ash-shanṭa s-sōda",
     "মেয়েলি শব্দের সাথে রঙ বদলায়: আসওয়াদ → সোদা, আবইয়াদ → বেদা।", "Colours change with feminine words: aswad → sōda, abyaḍ → bēḍa."),
    (P, "مو هذا، الثاني", "এটা না, অন্যটা", "মূ হাযা, আস-সানি", "Not this one, the other one", "mū hādha, ath-thāni"),
  ]),
])


# ---------------------------------------------------------------- 9. Hospitality and the majlis
course("hospitality-majlis.json", "hospitality-majlis", "hp",
    "মেহমানদারি ও মজলিস", "Hospitality and the majlis",
    "সৌদির বাসায় দাওয়াত: মজলিসে ঢোকা, আরবি কফি ও খেজুর, একসাথে খাওয়া, প্রশংসা করা আর ভদ্রভাবে বিদায় নেওয়া।",
    "Invited to a Saudi home: entering the majlis, Arabic coffee and dates, eating together, compliments, and leaving politely.", [
  ("hospitality", "hospitality-1", "পাঠ ১: দাওয়াত", "Lesson 1: Being invited", [
    (P, "عزمتك على العشا", "তোমাকে রাতের খাবারে দাওয়াত দিলাম", "আযামতাক আলাল-আশা", "I'm inviting you to dinner", "ʿazamtak ʿala l-ʿasha"),
    (P, "تعال تقهوى عندنا", "আমাদের এখানে কফি খেতে এসো", "তাআল তিগাহওয়া ইনদানা", "Come and have coffee with us", "taʿāl tgahwa ʿindana"),
    (P, "إن شاء الله أجي", "ইনশাআল্লাহ আসব", "ইনশাআল্লাহ আজি", "God willing, I'll come", "inshāʾallāh aji"),
    (P, "ما أقدر أرد عزيمتك", "তোমার দাওয়াত ফেরাতে পারি না", "মা আগদার আরুদ্দ আযীমতাক", "I can't refuse your invitation", "mā agdar arudd ʿazīmtak"),
    (P, "مرة ثانية إن شاء الله", "আরেকদিন ইনশাআল্লাহ", "মাররা সানিয়া ইনশাআল্লাহ", "Another time, God willing", "marra thānya inshāʾallāh",
     "দাওয়াত ভদ্রভাবে না করার উপায়।", "A polite way to say no to an invitation."),
    (P, "أرسل لي اللوكيشن", "আমাকে লোকেশন পাঠান", "আরসিল লি আল-লোকেশন", "Send me the location", "arsil li l-lokēshen"),
    (W, "المجلس", "অতিথিদের বসার ঘর", "আল-মাজলিস", "The guest room (majlis)", "al-majlis", "সৌদি বাসায় অতিথিদের জন্য আলাদা ঘর। পুরুষ ও নারীর মাজলিস আলাদা হতে পারে।", "Saudi homes have a separate guest room; men's and women's may be separate."),
  ]),
  ("hospitality", "hospitality-2", "পাঠ ২: মজলিসে ঢোকা", "Lesson 2: Arriving at the majlis", [
    (W, "نورت", "আপনি আসায় ঘর আলোকিত (স্বাগতম)", "নাউওয়ারত", "You've lit up the place (welcome)", "nawwart"),
    (P, "منور بأهله", "আপনাদের জন্যই আলো (উত্তর)", "মিনাওয়ার বি-আহলাহ", "It's lit by its people (the reply)", "mnawwar bahlah"),
    (P, "اخلع الجزمة", "জুতা খুলে রাখুন", "ইখলা আল-জাযমা", "Take your shoes off", "ikhlaʿ al-jazma",
     "মজলিসের দরজায় জুতা খুলে ঢুকুন।", "Take your shoes off at the majlis door."),
    (P, "اجلس جنبي", "আমার পাশে বসো", "ইজলিস জাম্বি", "Sit next to me", "ijlis jambi"),
    (P, "ابدأ بالكبير", "বড়দের দিয়ে শুরু করো", "ইবদা বিল-কাবীর", "Start with the eldest", "ibdaʾ bil-kabīr",
     "সালাম আর পরিবেশন সবচেয়ে বয়স্ক জনকে দিয়ে শুরু।", "Greet and serve the eldest first."),
    (P, "لا تمد رجلك", "পা ছড়িয়ে বসো না", "লা তিমিদ্দ রিজলাক", "Don't stretch your legs out", "lā timidd rijlak",
     "কারো দিকে পায়ের তালু করে বসা অভদ্রতা।", "Pointing the soles of your feet at people is rude."),
  ]),
  ("hospitality", "hospitality-3", "পাঠ ৩: কফি ও খেজুর", "Lesson 3: Coffee and dates", [
    (W, "فنجال", "ছোট কফির কাপ", "ফিনজাল", "A small coffee cup", "finjāl"),
    (W, "تقهوى", "কফি নিন", "তিগাহওয়া", "Have some coffee", "tgahwa"),
    (P, "خذ باليمين", "ডান হাতে নাও", "খুদ বিল-ইয়ামীন", "Take it with your right hand", "khudh bil-yamīn"),
    (P, "كفاية، الله يخليك", "যথেষ্ট, ধন্যবাদ", "কিফায়া, আল্লাহ ইখাল্লীক", "That's enough, thank you", "kifāya, allāh ykhallīk"),
    (P, "هز الفنجال", "কাপ নাড়ানো (আর লাগবে না)", "হায্য আল-ফিনজাল", "Shake the cup (no more, thanks)", "hazz al-finjāl",
     "আর না চাইলে কাপটা হালকা করে ডানে-বাঁয়ে নাড়ান।", "When you don't want more, gently shake the cup from side to side."),
    (P, "تمر سكري", "সুক্কারি খেজুর", "তামর সুক্কারি", "Sukkari dates", "tamr sukkari"),
    (P, "القهوة زينة", "কফিটা দারুণ", "আল-গাহওয়া যেইনা", "The coffee is great", "al-gahwa zēna"),
  ]),
  ("hospitality", "hospitality-4", "পাঠ ৪: একসাথে খাওয়া", "Lesson 4: Eating together", [
    (P, "كل باليمين", "ডান হাতে খাও", "কুল বিল-ইয়ামীন", "Eat with your right hand", "kul bil-yamīn"),
    (P, "الصحن الكبير", "বড় থালা", "আস-সাহন আল-কাবীর", "The big shared plate", "aṣ-ṣaḥn al-kabīr"),
    (P, "كل من قدامك", "নিজের সামনে থেকে খাও", "কুল মিন গিদ্দামাক", "Eat from in front of you", "kul min giddāmak",
     "বড় থালায় শুধু নিজের দিক থেকে খান।", "From a shared plate, eat only from your side."),
    (P, "صحة وعافية", "স্বাস্থ্য ও সুস্থতা (খাবারে শুভকামনা)", "সাহহা ও আফিয়া", "Good health (to someone eating)", "ṣaḥḥa w-ʿāfya"),
    (P, "شبعت الحمد لله", "আলহামদুলিল্লাহ, পেট ভরেছে", "শিবি'ত আল-হামদুলিল্লাহ", "I'm full, thank God", "shibiʿt al-ḥamdu lillāh"),
    (P, "الله يكثر خيرك", "আল্লাহ আপনার বরকত বাড়ান", "আল্লাহ ইকাসসির খেইরাক", "May God increase your bounty", "allāh ykaththir khērak",
     "খাওয়ার পর মেজবানকে বলুন।", "Say it to the host after the meal."),
    (P, "الله يديم النعمة", "আল্লাহ এই নিয়ামত স্থায়ী করুন", "আল্লাহ ইদীম আন-নি'মা", "May God keep this blessing", "allāh ydīm an-niʿma"),
  ]),
  ("hospitality", "hospitality-5", "পাঠ ৫: প্রশংসা ও বিদায়", "Lesson 5: Compliments and leaving", [
    (P, "بيتكم حلو", "আপনাদের বাসাটা সুন্দর", "বেইতকুম হিলু", "Your home is lovely", "bētkum ḥilw"),
    (W, "تعبناك", "আপনাকে কষ্ট দিলাম", "তাআববানাক", "Sorry for all the trouble", "taʿʿabnāk"),
    (P, "ما فيه تعب", "কোনো কষ্ট না", "মা ফি তাআব", "No trouble at all", "mā fīh taʿab"),
    (W, "أستأذن", "এবার উঠি (অনুমতি চাই)", "আসতা'যিন", "I'll take my leave", "astaʾdhin"),
    (P, "الله يحفظك", "আল্লাহ আপনাকে হেফাজত করুন", "আল্লাহ ইয়াহফাযাক", "God protect you", "allāh yaḥfaẓak"),
    (P, "في أمان الله", "আল্লাহর হেফাজতে থাকুন (বিদায়)", "ফি আমানিল্লাহ", "Goodbye (go in God's care)", "fī amān illāh"),
  ]),
])


# ---------------------------------------------------------------- 11. Respect and taboo
course("respect-taboo.json", "respect-taboo", "rs",
    "সম্মান ও নিষেধ", "Respect and taboo",
    "খুব ভদ্র শব্দ, কোন বিষয়ে কথা না বলাই ভালো, রাস্তায় ও অফিসে আচরণ, আর ভদ্রভাবে দ্বিমত ও মাফ চাওয়া।",
    "Very polite words, topics to avoid, behaviour in public, and disagreeing and apologising politely.", [
  ("respect", "respect-1", "পাঠ ১: খুব ভদ্র শব্দ", "Lesson 1: Very polite words", [
    (P, "لو تكرمت", "দয়া করে (খুব ভদ্র)", "লাউ তিকাররামত", "If you'd be so kind", "law tkarramt"),
    (P, "إذا ما عليك أمر", "যদি আপনার অসুবিধা না হয়", "ইযা মা আলেইক আমর", "If it's no trouble for you", "idha mā ʿalēk amr"),
    (P, "يا أبو محمد", "আবু মুহাম্মদ (সম্মানে ডাকা)", "ইয়া আবূ মুহাম্মাদ", "Abu Muhammad (respectful)", "yā abu muḥammad",
     "সৌদিরা বড় ছেলের নামে ডাকলে খুশি হয়: 'ইয়া আবূ ...'।", "Saudis like being called by their eldest son's name: yā abu ..."),
    (P, "تامر أمر", "আপনার কথা মাথা পেতে নিলাম", "তামুর আমর", "At your command", "tāmur amr"),
    (P, "الله يجزاك خير", "আল্লাহ আপনাকে উত্তম প্রতিদান দিন", "আল্লাহ ইয়াজযাক খেইর", "God reward you", "allāh yajzāk khēr", "বড় উপকারের জন্য ধন্যবাদ।", "Thanks for a real favour."),
  ]),
  ("respect", "respect-2", "পাঠ ২: যে বিষয় এড়িয়ে চলবেন", "Lesson 2: Topics to avoid", [
    (P, "خلنا نغير الموضوع", "চলো অন্য কথা বলি", "খাল্লনা নিগাইয়ির আল-মাওদূ", "Let's change the subject", "khallna nghayyir al-mawḍūʿ"),
    (P, "ما أتكلم في السياسة", "আমি রাজনীতি নিয়ে কথা বলি না", "মা আতকাল্লাম ফিস-সিয়াসা", "I don't talk about politics", "mā atkallam fis-siyāsa",
     "রাজনীতি, রাজপরিবার আর ধর্ম নিয়ে তর্ক এড়িয়ে চলুন।", "Avoid politics, the royal family and arguments about religion."),
    (P, "هذا شي خاص", "এটা ব্যক্তিগত ব্যাপার", "হাযা শাই খাস", "That's private", "hādha shay khāṣ"),
    (P, "لا تسأل عن حريمه", "তার পরিবারের মেয়েদের কথা জিজ্ঞেস কোরো না", "লা তিস'আল আন হারীমাহ", "Don't ask about the women in his family", "lā tisʾal ʿan ḥarīmah",
     "সৌদি পুরুষকে তার স্ত্রী বা বোনের কথা জিজ্ঞেস করবেন না। বড়জোর 'কেইফ আল-আহল?' বলুন।", "Don't ask a Saudi man about his wife or sisters. At most say kēf al-ahl? (how's the family?)."),
    (P, "لا تصور الناس", "মানুষের ছবি তুলো না", "লা তিসাউইর আন-নাস", "Don't photograph people", "lā tṣawwir an-nās",
     "অনুমতি ছাড়া কারো (বিশেষ করে মেয়েদের) ছবি তোলা অপরাধ হতে পারে।", "Photographing people without permission, especially women, can be a crime."),
  ]),
  ("respect", "respect-3", "পাঠ ৩: রাস্তায় ও বাইরে আচরণ", "Lesson 3: Behaviour in public", [
    (P, "وطي صوتك", "আস্তে কথা বলো", "ওয়াত্তি সোতাক", "Lower your voice", "waṭṭi ṣōtak"),
    (P, "احترم الطابور", "লাইন মেনে চলো", "ইহতারিম আত-তাবূর", "Respect the queue", "iḥtarim aṭ-ṭābūr"),
    (P, "لا تطالع الحريم", "মেয়েদের দিকে তাকিয়ে থেকো না", "লা তিতালি আল-হারীম", "Don't stare at women", "lā tṭāliʿ al-ḥarīm"),
    (P, "البس محتشم", "ভদ্র পোশাক পরো", "ইলবাস মুহতাশিম", "Dress modestly", "ilbas muḥtashim",
     "বাইরে হাফপ্যান্ট বা স্যান্ডো গেঞ্জি পরবেন না।", "Don't wear shorts or a vest in public."),
    (P, "لا تاكل في الشارع في رمضان", "রমজানে রাস্তায় খেও না", "লা তাকুল ফিশ-শারি ফি রামাদান", "Don't eat in public in Ramadan", "lā tākul fish-shāriʿ fi ramaḍān"),
    (P, "لا تدخن هنا", "এখানে ধূমপান কোরো না", "লা তিদাখখিন হিনা", "Don't smoke here", "lā tdakhkhin hina"),
    (P, "مكان العوائل", "পরিবারের জায়গা", "মাকান আল-আওয়াইল", "The family area", "makān al-ʿawāyil"),
  ]),
  ("respect", "respect-4", "পাঠ ৪: ভদ্রভাবে দ্বিমত ও মাফ চাওয়া", "Lesson 4: Disagreeing and apologising", [
    (P, "مع احترامي", "সম্মান রেখেই বলছি", "মাআ ইহতিরামি", "With respect", "maʿa iḥtirāmi"),
    (P, "يمكن فيه سوء فهم", "হয়তো ভুল বোঝাবুঝি হয়েছে", "ইমকিন ফি সূ' ফাহম", "Maybe there's a misunderstanding", "yimkin fīh sūʾ fahm"),
    (P, "أنا آسف، الغلط مني", "দুঃখিত, ভুলটা আমার", "আনা আসিফ, আল-গালাত মিন্নি", "I'm sorry, it's my fault", "ana āsif, al-ghalaṭ minni"),
    (P, "حقك علي", "তোমার কষ্টের জন্য আমি দায়ী, মাফ করো", "হাগ্গাক আলাইয়া", "You're right, I owe you an apology", "ḥaggak ʿalayy",
     "সৌদিদের খুব আন্তরিকভাবে মাফ চাওয়ার কথা।", "A very warm Saudi way to apologise."),
    (P, "ما يصير كذا", "এমন হওয়া ঠিক না", "মা ইসীর কিযা", "That's not right", "mā yṣīr kidha"),
    (P, "الله يهديك", "আল্লাহ তোমাকে হেদায়েত দিন (শান্ত হও)", "আল্লাহ ইহদীক", "God guide you (calm down)", "allāh yihdīk"),
    (P, "صل على النبي", "নবীর উপর দরুদ পড়ো (শান্ত হও)", "সাল্লি আলান-নাবি", "Pray for the Prophet (calm down)", "ṣalli ʿala n-nabi",
     "ঝগড়া থামাতে বলা হয়। উত্তর: 'আলেইহিস সালাতু ওয়াস সালাম'।", "Said to calm an argument. The reply: ʿalayh aṣ-ṣalāh w-as-salām."),
    (P, "خلاص، سامحتك", "ঠিক আছে, মাফ করে দিলাম", "খালাস, সামাহতাক", "OK, I forgive you", "khalāṣ, sāmaḥtak"),
  ]),
])
