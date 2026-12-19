// "Speaking for students": a short unit for the student version of the Fast
// track (src/lib/english/levels.js, FAST_TRACK.studentDayLessons). Simple
// (about A2) versions of the class, presentation and interview topics that
// come in full in B1 (OUTLINE.md B1-5 and B1-7). Read by pilot.mjs.
// level "fast": it belongs to the Fast track, not to a level page.

export const STUDENT = [
  {
    id: "se-student-1",
    level: "fast",
    cefr: "a2",
    unit: 1,
    order: 500,
    title_en: "Speaking for students",
    title_bn: "শিক্ষার্থীদের জন্য ইংলিশ",
    description_en: "Speak up in class, talk with classmates, present yourself and answer interview questions.",
    description_bn: "ক্লাসে কথা বলা, সহপাঠীদের সাথে আলোচনা, নিজেকে উপস্থাপন আর ইন্টারভিউয়ের প্রশ্নের উত্তর।",
    lessons: [
      [
        "In class",
        "ক্লাসে",
        [
          ["Excuse me, sir, I have a question.", "মাফ করবেন স্যার, আমার একটা প্রশ্ন আছে", "এক্সকিউজ মি, সার, আই হ্যাভ আ কোয়েশ্চন"],
          ["Could you explain that again, please?", "আরেকবার বুঝিয়ে বলবেন, প্লিজ?", "কুড ইউ এক্সপ্লেইন দ্যাট আগেইন, প্লিজ?"],
          ["What does this word mean?", "এই শব্দটার মানে কী?", "হোয়াট ডাজ দিস ওয়ার্ড মিন?"],
          ["Can I go to the restroom?", "আমি কি ওয়াশরুমে যেতে পারি?", "ক্যান আই গো টু দ্য রেস্টরুম?", "আমেরিকায় স্কুল-অফিসে টয়লেটকে বলে \"restroom\"।", "Americans say \"restroom\" for a toilet at school or work."],
          ["When is the assignment due?", "অ্যাসাইনমেন্ট জমা দেওয়ার শেষ দিন কবে?", "হোয়েন ইজ দ্য অ্যাসাইনমেন্ট ডিউ?"],
          ["Sorry, I forgot my homework.", "দুঃখিত, আমি হোমওয়ার্ক আনতে ভুলে গেছি", "সরি, আই ফরগট মাই হোমওয়ার্ক", "homework-এ \"a\" বা -s লাগে না: my homework, \"homeworks\" নয়।", "homework takes no \"a\" or -s: my homework, not \"homeworks\"."],
          ["I didn't catch that.", "আমি কথাটা ধরতে পারিনি", "আই ডিডন্ট ক্যাচ দ্যাট"],
        ],
      ],
      [
        "Talking with classmates",
        "সহপাঠীদের সাথে কথা",
        [
          ["What do you think?", "তোমার কী মনে হয়?", "হোয়াট ডু ইউ থিংক?"],
          ["I think we should start with the first part.", "আমার মনে হয় আমাদের প্রথম অংশ দিয়ে শুরু করা উচিত", "আই থিংক উই শুড স্টার্ট উইথ দ্য ফার্স্ট পার্ট"],
          ["I agree with you.", "আমি তোমার সাথে একমত", "আই অ্যাগ্রি উইথ ইউ", "বলো \"I agree\", \"I am agree\" নয়।", "Say \"I agree\", not \"I am agree\"."],
          ["That's a good idea.", "এটা ভালো বুদ্ধি", "দ্যাটস আ গুড আইডিয়া"],
          ["Can you share your notes?", "তোমার নোটগুলো শেয়ার করবে?", "ক্যান ইউ শেয়ার ইউর নৌটস?"],
          ["Let's divide the work.", "চলো কাজটা ভাগ করে নিই", "লেটস ডিভাইড দ্য ওয়ার্ক"],
          ["I'll do the slides.", "আমি স্লাইডগুলো বানাবো", "আইল ডু দ্য স্লাইডস"],
        ],
      ],
      [
        "Presenting yourself",
        "নিজেকে উপস্থাপন",
        [
          ["Good morning, everyone.", "সবাইকে শুভ সকাল", "গুড মর্নিং, এভ্রিওয়ান"],
          ["Today I'm going to talk about climate change.", "আজ আমি জলবায়ু পরিবর্তন নিয়ে কথা বলবো", "টুডে আইম গোয়িং টু টক অ্যাবাউট ক্লাইমেট চেইঞ্জ"],
          ["First, I'll explain the problem.", "প্রথমে আমি সমস্যাটা বোঝাবো", "ফার্স্ট, আইল এক্সপ্লেইন দ্য প্রবলেম"],
          ["Next, let's look at some examples.", "এরপর চলো কিছু উদাহরণ দেখি", "নেক্সট, লেটস লুক অ্যাট সাম এগজাম্পলস"],
          ["To sum up, it affects all of us.", "সংক্ষেপে বললে, এটা আমাদের সবাইকে প্রভাবিত করে", "টু সাম আপ, ইট অ্যাফেক্টস অল অফ আস"],
          ["Thank you for listening.", "শোনার জন্য ধন্যবাদ", "থ্যাংক ইউ ফর লিসনিং"],
          ["Does anyone have any questions?", "কারো কোনো প্রশ্ন আছে?", "ডাজ এনিওয়ান হ্যাভ এনি কোয়েশ্চনস?"],
        ],
      ],
      [
        "Admission and scholarship interviews",
        "ভর্তি ও স্কলারশিপের ইন্টারভিউ",
        [
          ["Tell me about yourself.", "নিজের সম্পর্কে বলো", "টেল মি অ্যাবাউট ইউরসেলফ"],
          ["I'm in my second year of computer science.", "আমি কম্পিউটার সায়েন্সে দ্বিতীয় বর্ষে পড়ি", "আইম ইন মাই সেকেন্ড ইয়ার অফ কম্পিউটার সায়েন্স", "\"Myself Rahim\" বলো না: বলো \"I'm Rahim\" বা \"My name is Rahim\"।", "Don't say \"Myself Rahim\": say \"I'm Rahim\" or \"My name is Rahim\"."],
          ["Why do you want to study here?", "তুমি এখানে কেন পড়তে চাও?", "হোয়াই ডু ইউ ওয়ান্ট টু স্টাডি হিয়ার?"],
          ["I want to improve my skills in research.", "আমি গবেষণায় আমার দক্ষতা বাড়াতে চাই", "আই ওয়ান্ট টু ইমপ্রুভ মাই স্কিলস ইন রিসার্চ"],
          ["My strength is that I work hard.", "আমার শক্তির দিক হলো আমি পরিশ্রমী", "মাই স্ট্রেংথ ইজ দ্যাট আই ওয়ার্ক হার্ড"],
          ["In five years, I hope to be a software engineer.", "পাঁচ বছর পরে আমি একজন সফটওয়্যার ইঞ্জিনিয়ার হতে চাই", "ইন ফাইভ ইয়ার্স, আই হোপ টু বি আ সফটওয়্যার ইঞ্জিনিয়ার"],
          ["Thank you for this opportunity.", "এই সুযোগের জন্য ধন্যবাদ", "থ্যাংক ইউ ফর দিস অপরচুনিটি"],
        ],
      ],
    ],
  },
];
