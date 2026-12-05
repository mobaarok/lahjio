# Builds content-packs/replies-<course>.json for every course except Survival
# (replies_survival.py) and Read Arabic (it teaches letters, and reply tiles
# never show Arabic). Lessons made of single words (tools, rooms, groceries)
# get fewer exercises or none: a one-word answer isn't a tile puzzle.
# Run from this folder:  python replies_courses.py
# Load each file in Admin > Import.
from replies_lib import S, U, build

COURSES = {
  "work-arabic": {
    "work-1": [
      S("wk-l1-05", "আপনি কলিগকে দেখাচ্ছেন বাক্সটা কোথায় রাখতে হবে", "You show a coworker where to put the box"),
      S("wk-l1-07", "নতুন হেল্পারকে দোকান পরিষ্কার করতে বলছেন", "You ask the new helper to clean the shop"),
      U("wk-l1-12", "আপনি মেশিনে হাত দিতে যাচ্ছিলেন, সুপারভাইজার চেঁচিয়ে বলল", "You reach for a machine and the supervisor shouts"),
    ],
    "work-2": [
      U("wk-l2-13", "সকালে ম্যানেজার এসে বলল", "In the morning your manager walks in and says"),
      S("wk-l2-09", "দোকান খুলতে হবে, কিন্তু চাবি খুঁজে পাচ্ছেন না", "You need to open the shop but can't find the key"),
      U("wk-l2-08", "গুদাম থেকে বস ডাকছে", "Your boss calls from the storeroom"),
    ],
    "work-3": [
      S("wk-l3-05", "ম্যানেজার জিজ্ঞেস করল কাজ শেষ কিনা; এখনো একটু বাকি", "Your manager asks if the job is done; it nearly is"),
      S("wk-l3-12", "বস আজও রাতে থাকতে বলছে, কিন্তু আপনি পারবেন না", "Your boss asks you to stay late again, but you can't"),
      S("wk-l3-09", "কাস্টমার তাড়া দিচ্ছে, আপনি তাকে বললেন", "A customer is in a hurry, and you tell him"),
    ],
    "work-4": [
      S("wk-l4-02", "একজন কাস্টমার দোকানে ঢুকে এদিক-ওদিক তাকাচ্ছে", "A customer walks in and looks around"),
      S("wk-l4-09", "কাস্টমারের জিনিস ব্যাগে ভরা শেষ", "You've finished bagging the customer's things"),
      U("wk-l4-07", "কাস্টমার একটা জিনিস চাইল, কলিগ তাকে বলল", "A customer asks for something and your coworker tells him"),
    ],
    "work-5": [
      S("wk-l5-08", "কলিগ জিজ্ঞেস করল কাস্টমার কতটুকু খেজুর নিয়েছে", "A coworker asks how many dates the customer took"),
    ],
    "work-6": [
      U("wk-l6-05", "একজন কাস্টমার রিসিট হাতে কাউন্টারে এসে বলল", "A customer comes to the counter with a receipt and says"),
      S("wk-l6-03", "রুমের এসি চলছে না, আপনি বাড়িওয়ালাকে ফোন করলেন", "The AC in your room won't run, so you call the landlord"),
      S("wk-l6-12", "রাগী কাস্টমার আপনার কথা শুনছে না", "An angry customer won't listen to you"),
    ],
    "work-7": [
      S("wk-l7-06", "ফোনের চার্জ শেষ, পাশের লোককে সময় জিজ্ঞেস করছেন", "Your phone is dead, so you ask the man next to you the time"),
      U("wk-l7-07", "সে ঘড়ি দেখে বলল", "He looks at his watch and says"),
      S("wk-l7-08", "বস জিজ্ঞেস করল কাজ শেষ হতে কতক্ষণ লাগবে", "Your boss asks how long the job will take"),
    ],
    "work-8": [
      S("wk-l8-07", "দুপুর হয়েছে, কলিগকে জানাচ্ছেন কোথায় যাচ্ছেন", "It's midday and you tell a coworker where you're going"),
      S("wk-l8-08", "আজান হচ্ছে, আপনি সুপারভাইজারকে জিজ্ঞেস করছেন", "The call to prayer sounds and you ask your supervisor"),
      U("wk-l8-11", "শিফট শেষে কলিগ বিদায় নিয়ে বলল", "At the end of the shift a coworker leaves and says"),
    ],
  },
  "daily-life-arabic": {
    "daily-1": [
      U("dl-l1-01", "ট্যাক্সিতে উঠতেই ড্রাইভার জিজ্ঞেস করল", "You get into a taxi and the driver asks"),
      S("dl-l1-03", "ট্যাক্সিতে ওঠার আগে ভাড়া ঠিক করে নিতে চান", "Before you get in, you want to agree the fare"),
      S("dl-l1-07", "আপনার বিল্ডিং এসে গেছে", "Your building is right here"),
    ],
    "daily-2": [
      U("dl-l2-01", "ডেলিভারির লোক ফোন করে বলল", "The delivery man phones and says"),
      S("dl-l2-10", "ডেলিভারির লোক জিজ্ঞেস করল আপনার বাসা কোথায়", "The delivery man asks where your place is"),
      U("dl-l2-03", "একটু পরে সে আবার ফোন করে বলল", "A bit later he calls again and says"),
    ],
    "daily-4": [
      S("dl-l4-01", "সবজির দোকানে টমেটোর দাম জানতে চান", "At the vegetable stall you want the price of tomatoes"),
      S("dl-l4-07", "দোকানদার আশি রিয়াল চাইল, আপনার কাছে বেশি লাগছে", "The seller asks eighty riyals, which seems too much"),
      U("dl-l4-09", "অনেক দরদামের পর দোকানদার হেসে বলল", "After a lot of bargaining the seller smiles and says"),
    ],
    "daily-5": [
      U("dl-l5-04", "কাউন্টারে অর্ডার দেওয়ার সময় ক্যাশিয়ার জিজ্ঞেস করল", "As you order at the counter, the cashier asks"),
      S("dl-l5-07", "শাওয়ার্মা অর্ডার দিচ্ছেন, কিন্তু পেঁয়াজ খান না", "You're ordering a shawarma but you don't eat onions"),
      S("dl-l5-14", "খাওয়া শেষ, এবার বিল দিতে চান", "You've finished eating and want to pay"),
    ],
    "daily-6": [
      S("dl-l6-05", "ক্লিনিকের রিসেপশনে পৌঁছেছেন", "You arrive at the clinic reception"),
      S("dl-l6-07", "ফার্মেসিতে ফার্মাসিস্ট জিজ্ঞেস করল কী সমস্যা", "At the pharmacy the pharmacist asks what's wrong"),
      S("dl-l6-09", "ডাক্তার জিজ্ঞেস করল আর কী সমস্যা", "The doctor asks what else is wrong"),
    ],
    "daily-7": [
      S("dl-l7-02", "মোবাইলের দোকানে গেছেন নতুন সিম নিতে", "You're at a phone shop to get a new SIM"),
      U("dl-l7-10", "রিচার্জ করার আগে দোকানের লোক জিজ্ঞেস করল", "Before topping up, the shop assistant asks"),
      S("dl-l7-11", "বন্ধু জিজ্ঞেস করল কল বারবার কেটে যাচ্ছে কেন", "A friend asks why your calls keep dropping"),
    ],
    "daily-8": [
      S("dl-l8-04", "মানি এক্সচেঞ্জের কাউন্টারে পৌঁছেছেন", "You reach the money-exchange counter"),
      S("dl-l8-07", "টাকা পাঠানোর আগে রেট জানতে চান", "Before sending, you want to know the rate"),
      U("dl-l8-11", "মাসের শেষে কলিগ খুশি হয়ে বলল", "At the end of the month a coworker happily says"),
    ],
  },
  "understanding-saudis": {
    "saudis-1": [
      U("us-l1-12", "আপনি বললেন কাল ভোর ছয়টায় কাজ শুরু, কলিগ অবাক হয়ে বলল", "You say work starts at six tomorrow, and a coworker says in surprise"),
    ],
    "saudis-2": [
      U("us-l2-01", "দোকানের সামনে ভিড় দেখে এক সৌদি জিজ্ঞেস করল", "Seeing a crowd outside the shop, a Saudi asks"),
      U("us-l2-05", "আপনি দুঃখিত বললেন, সৌদি কলিগ বলল", "You apologise and your Saudi coworker says"),
      S("us-l2-06", "বন্ধু জিজ্ঞেস করল চা নাকি কফি; আপনার দুটোই চলে", "A friend asks tea or coffee; either is fine with you"),
    ],
    "saudis-3": [
      S("us-l3-02", "এক সৌদি আপনাকে রাস্তা দেখিয়ে দিল", "A Saudi shows you the way"),
      U("us-l3-05", "আপনি অতিথিকে চা দিলেন, যাওয়ার সময় সে বলল", "You served a guest tea, and as he leaves he says"),
      U("us-l3-10", "খেতে বসতেই বাড়ির মালিক বলল", "As you sit down to eat, your host says"),
    ],
    "saudis-4": [
      U("us-l4-07", "আপনি বললেন বেতন দ্বিগুণ হয়েছে, কলিগ হেসে বলল", "You say your salary doubled, and a coworker laughs"),
      S("us-l4-08", "কলিগ রেগে যাচ্ছে, আপনি বুঝিয়ে বললেন", "Your coworker is getting annoyed, so you explain"),
      U("us-l4-11", "আপনার গল্প শুনে কলিগ বলল", "After your story a coworker says"),
    ],
    "saudis-5": [
      S("us-l5-02", "মাসের শেষ, আপনি অফিসে জিজ্ঞেস করছেন", "It's the end of the month and you ask at the office"),
      S("us-l5-04", "এক বছর ভালো কাজের পর ম্যানেজারের সাথে কথা বলছেন", "After a good year you talk to your manager"),
      U("us-l5-03", "কলিগ মন খারাপ করে বলল", "A coworker says unhappily"),
    ],
    "saudis-6": [
      S("us-l6-02", "দুই বছর ছুটি নেননি, ম্যানেজারের কাছে গেলেন", "You haven't had leave in two years, so you go to your manager"),
      U("us-l6-07", "ছুটির কাগজে সই করতে করতে ম্যানেজার জিজ্ঞেস করল", "Signing your leave form, the manager asks"),
      S("us-l6-08", "আপনি ম্যানেজারকে উত্তর দিচ্ছেন", "You answer the manager"),
    ],
    "saudis-7": [
      U("us-l7-03", "জাওয়াজাতের কর্মকর্তা আপনার কাগজ দেখে বলল", "The passport-office officer checks your papers and says"),
      S("us-l7-02", "অফিসে গিয়ে কী কাজে এসেছেন বলছেন", "At the office you say what you're here for"),
      U("us-l7-07", "কলিগ বলল নতুন কোম্পানিতে যেতে তার এটা দরকার", "A coworker says that to move to a new company he needs this"),
    ],
  },
  "job-cleaning": {
    "cleaning-1": [
      S("jn-l1-02", "মাদাম জিজ্ঞেস করল কার্পেট পরিষ্কারে কী লাগবে", "The lady asks what you need for the carpet"),
      S("jn-l1-10", "ময়লার ঝুড়ি ভরে গেছে, নতুন ব্যাগ লাগবে", "The bin is full and you need a new bag"),
    ],
    "cleaning-2": [
      U("jn-l2-02", "আপনি ঝাড়ু দেওয়া শেষ করতেই সুপারভাইজার বলল", "As you finish sweeping, the supervisor says"),
      U("jn-l2-04", "রাতে মাদাম রান্নাঘর থেকে বলল", "In the evening the lady calls from the kitchen"),
      U("jn-l2-07", "কাপড় ধোয়া শেষ, মাদাম বলল", "The washing is done and the lady says"),
    ],
    "cleaning-4": [
      S("jn-l4-02", "সব রুম পরিষ্কার শেষ, মাদামকে জানাচ্ছেন", "All the rooms are done and you tell the lady"),
      S("jn-l4-03", "এরপর কী করবেন জানতে চান", "You want to know what to do next"),
      U("jn-l4-05", "আপনি ভ্যাকুয়াম চালু করতে যাচ্ছিলেন, মাদাম আস্তে বলল", "You're about to start the vacuum and the lady says quietly"),
    ],
  },
  "job-construction": {
    "construction-3": [
      U("jc-l3-01", "সাইটে পৌঁছাতেই ফোরম্যান বলল", "As you reach the site the foreman says"),
      U("jc-l3-11", "আপনার কাজ দেখে ফোরম্যান মাথা নাড়ল", "The foreman watches your work and shakes his head"),
      U("jc-l3-10", "তারপর সে নিজে করে দেখিয়ে বলল", "Then he shows you himself and says"),
    ],
    "construction-4": [
      U("jc-l4-01", "গেট দিয়ে ঢুকতেই সেফটি অফিসার বলল", "As you walk through the gate the safety officer says"),
      U("jc-l4-07", "এক কলিগ হাত চেপে ধরে আপনাকে ডাকল", "A coworker grabs his hand and calls to you"),
      U("jc-l4-09", "দুপুরের রোদে ফোরম্যান সবাইকে বলল", "In the midday sun the foreman tells everyone"),
    ],
  },
  "job-delivery": {
    "delivery-1": [
      S("jr-l1-02", "রেস্টুরেন্টের কাউন্টারে পৌঁছেছেন", "You reach the restaurant counter"),
      U("jr-l1-03", "কাউন্টারের লোক মাথা নেড়ে বলল", "The man at the counter shakes his head"),
      S("jr-l1-08", "ব্যাগ চেক করে দেখলেন একটা ড্রিংক নেই", "You check the bag and a drink is missing"),
    ],
    "delivery-2": [
      S("jr-l2-03", "লোকেশন পরিষ্কার না, রাস্তার নাম জানতে চান", "The pin isn't clear and you want the street name"),
      S("jr-l2-08", "অনেকক্ষণ ঘুরেও বাসা পাচ্ছেন না, কাস্টমারকে ফোন করলেন", "You've driven around for ages and call the customer"),
      S("jr-l2-09", "কাস্টমার বর্ণনা দিচ্ছে, তবু বুঝতে পারছেন না", "The customer describes it but you still can't tell"),
    ],
    "delivery-3": [
      S("jr-l3-01", "কাস্টমার দরজা খুলল", "The customer opens the door"),
      S("jr-l3-05", "কাস্টমার ৫০০ রিয়ালের নোট দিল", "The customer hands you a 500-riyal note"),
      S("jr-l3-06", "ডেলিভারি শেষ, চলে যাওয়ার আগে বলছেন", "The delivery is done, and before leaving you say"),
    ],
    "delivery-4": [
      S("jr-l4-03", "আধা ঘণ্টা দেরিতে পৌঁছেছেন", "You arrive half an hour late"),
      S("jr-l4-04", "কাস্টমার ফোন করে জিজ্ঞেস করল এত দেরি কেন", "The customer calls to ask why it's taking so long"),
      U("jr-l4-01", "খাবার হাতে নিয়ে কাস্টমার অভিযোগ করল", "Taking the food, the customer complains"),
    ],
  },
  "job-driver": {
    "driver-1": [
      S("jd-l1-03", "পেট্রল পাম্পের কর্মী জিজ্ঞেস করল কত দেবে", "At the petrol station the attendant asks how much"),
    ],
    "driver-2": [
      U("jd-l2-08", "আপনি গাড়ি থামাতেই পুলিশ হাত নেড়ে বলল", "You stop the car and a policeman waves and says"),
    ],
    "driver-3": [
      S("jd-l3-01", "পরিবার গাড়িতে উঠল, আপনি জিজ্ঞেস করছেন", "The family gets in the car and you ask"),
      U("jd-l3-02", "মাদাম গাড়ি থেকে নেমে বলল", "The lady gets out of the car and says"),
      U("jd-l3-05", "সকালে বাবা আপনাকে বললেন", "In the morning the father tells you"),
    ],
    "driver-4": [
      U("jd-l4-05", "পুলিশ জানালার কাছে এসে বলল", "A policeman comes to your window and says"),
      U("jd-l4-07", "পেছনে পুলিশের গাড়ি লাইট জ্বালিয়ে মাইকে বলল", "A police car flashes behind you and says on the speaker"),
      S("jd-l4-09", "আরেকটা গাড়ি পেছন থেকে ধাক্কা দিয়েছে, পুলিশকে বলছেন", "Another car hit you from behind and you tell the police"),
    ],
  },
  "job-optical": {
    "optical-1": [
      S("jo-l1-10", "কাস্টমার একটা ফ্রেম হাতে নিয়ে দেখছে", "A customer is looking at a frame"),
      U("jo-l1-05", "একজন কাস্টমার দোকানে ঢুকে জিজ্ঞেস করল", "A customer walks in and asks about"),
    ],
    "optical-2": [
      S("jo-l2-03", "নতুন কাস্টমার চশমা বানাতে চায়", "A new customer wants glasses made"),
      S("jo-l2-04", "কাস্টমার চোখ পরীক্ষার চার্টের সামনে বসেছে", "The customer sits facing the eye chart"),
      S("jo-l2-05", "নতুন চশমা পরার পর কাস্টমারকে জিজ্ঞেস করছেন", "After the customer puts on the new glasses, you ask"),
    ],
    "optical-3": [
      S("jo-l3-02", "কাস্টমার বলল সারাদিন কম্পিউটারে কাজ করে", "The customer says he's on a computer all day"),
      S("jo-l3-03", "কাস্টমার বাইরে রোদে বেশি থাকে", "The customer is out in the sun a lot"),
      S("jo-l3-08", "কাস্টমার জিজ্ঞেস করল লেন্স নষ্ট হলে কী হবে", "The customer asks what happens if the lenses get damaged"),
    ],
    "optical-4": [
      S("jo-l4-01", "কাস্টমার জিজ্ঞেস করল চশমা কবে পাবে", "The customer asks when the glasses will be ready"),
      S("jo-l4-02", "কাস্টমার যাওয়ার আগে তাকে আশ্বস্ত করছেন", "Before the customer leaves, you reassure him"),
      S("jo-l4-08", "চশমা দেওয়ার সময় যত্নের কথা বলছেন", "Handing over the glasses, you explain how to care for them"),
    ],
  },
  "job-restaurant": {
    "restaurant-2": [
      S("jf-l2-01", "কাস্টমার টেবিলে বসল, আপনি মেনু দিলেন", "A customer sits down and you hand over the menu"),
      U("jf-l2-03", "একজন কাস্টমার দরজায় দাঁড়িয়ে বলল", "A customer stands at the door and says"),
      S("jf-l2-08", "কাস্টমার একটা পেপসি চাইল", "A customer asks for a Pepsi"),
    ],
    "restaurant-3": [
      U("jf-l3-05", "সকালে শেফ আপনাকে বলল", "In the morning the chef tells you"),
      U("jf-l3-08", "রান্না শেষে শেফ বলল", "When the cooking is done the chef says"),
      U("jf-l3-06", "রেস্টুরেন্ট বন্ধের পর ম্যানেজার বলল", "After closing, the manager says"),
    ],
    "restaurant-4": [
      U("jf-l4-08", "কলিগ রান্নাঘরে এসে বলল", "A coworker comes into the kitchen and says"),
      S("jf-l4-09", "কাস্টমার চিকেন বার্গার চাইল, কিন্তু চিকেন শেষ", "A customer wants a chicken burger, but there's none left"),
    ],
  },
  "job-sales": {
    "sales-1": [
      S("jsl-l1-05", "কাস্টমারের একটা শার্ট পছন্দ হয়েছে", "A customer likes a shirt"),
      S("jsl-l1-06", "কাস্টমারের রংটা পছন্দ হয়নি", "The customer doesn't like the colour"),
      S("jsl-l1-03", "কাস্টমার এক জোড়া জুতা হাতে নিয়ে দেখছে", "A customer is holding a pair of shoes"),
    ],
    "sales-2": [
      U("jsl-l2-01", "অফারের পোস্টার দেখে কাস্টমার জিজ্ঞেস করল", "A customer sees the offer poster and asks"),
      S("jsl-l2-02", "কাস্টমারকে আজকের অফার বোঝাচ্ছেন", "You explain today's offer to a customer"),
      S("jsl-l2-04", "কাস্টমার এখনো ভাবছে কিনবে কিনা", "The customer is still deciding"),
    ],
    "sales-3": [
      S("jsl-l3-01", "বিল হয়ে গেছে, কাস্টমারের হাতে অনেক জিনিস", "You've rung up the items and the customer has a lot to carry"),
      S("jsl-l3-05", "কাস্টমার রিসিট ছাড়া জিনিস ফেরত দিতে এসেছে", "A customer wants to return something without the receipt"),
      S("jsl-l3-04", "কাস্টমার জানতে চাইল কতদিনের মধ্যে ফেরত দেওয়া যাবে", "A customer asks how long he has to return it"),
    ],
    "sales-4": [
      U("jsl-l4-03", "সকালে সুপারভাইজার আপনাকে বলল", "In the morning the supervisor tells you"),
      S("jsl-l4-06", "কাস্টমার একটা জিনিস চাইল, গুদামেও পেলেন না", "A customer asks for something and you couldn't find it in the stockroom either"),
    ],
  },
  "job-security": {
    "security-1": [
      S("js-l1-01", "একজন ভিজিটর গেটে এসেছে", "A visitor comes to the gate"),
      S("js-l1-03", "ভিজিটর বলল সে ম্যানেজারের সাথে দেখা করবে", "The visitor says he's here to see the manager"),
      S("js-l1-07", "ম্যানেজার ফোনে অনুমতি দিয়েছে", "The manager gives the OK on the phone"),
    ],
    "security-2": [
      S("js-l2-01", "একজন ড্রাইভার পার্ক করতে চায়, কিন্তু জায়গা নেই", "A driver wants to park but there's no space"),
      S("js-l2-02", "আরেকজন ড্রাইভার জিজ্ঞেস করল কোথায় রাখবে", "Another driver asks where to park"),
      S("js-l2-04", "গাড়ি চেক করার সময় ড্রাইভারকে বলছেন", "Checking a car, you tell the driver"),
    ],
    "security-3": [
      U("js-l3-08", "সকালের শিফটে এসে সুপারভাইজার জিজ্ঞেস করল", "Arriving for the morning shift, the supervisor asks"),
      S("js-l3-07", "রাতে কোনো সমস্যা হয়নি, আপনি উত্তর দিলেন", "Nothing went wrong in the night, so you answer"),
      U("js-l3-09", "এরপর সে জিজ্ঞেস করল", "Then he asks"),
    ],
    "security-4": [
      S("js-l4-02", "বিল্ডিংয়ে আগুন লেগেছে", "There's a fire in the building"),
      S("js-l4-06", "লবিতে একজন অসুস্থ হয়ে পড়েছে, সুপারভাইজারকে ফোন করলেন", "Someone collapses in the lobby and you call your supervisor"),
      S("js-l4-07", "একটা বাচ্চা ভয় পেয়ে কাঁদছে", "A child is scared and crying"),
    ],
  },
}

if __name__ == "__main__":
    total = 0
    for course_id, lessons in COURSES.items():
        count, lesson_count = build(course_id, lessons)
        total += count
        print(f"replies-{course_id}.json: {count} exercises in {lesson_count} lessons")
    print(f"Total: {total}")
