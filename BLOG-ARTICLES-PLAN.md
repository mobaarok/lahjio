# Blog articles: the writing plan

Articles at https://lahjio.com/bn/blog/ (Bangla) and https://lahjio.com/en/blog/ (English).
(Until 2026-12-06 they were at /learn/ and /learn/en/; those addresses now redirect.)
Every article has **both** a Bangla and an English page:
`public/bn/blog/<slug>/index.html` and `public/en/blog/<slug>/index.html`.

## How to add an article

1. Write both pages (copy a recent article, such as `how-much-in-saudi-arabic`).
   Phrase lists are marked `<!-- PHRASES:id,id -->` ... `<!-- /PHRASES -->` with item ids
   from `content-packs/`, so every phrase has real audio.
2. Add it to `ARTICLES` in `scripts/blog-articles.mjs` (slug, topic, Bangla and English
   title and description). That list builds both index pages, the topic bar and the sitemap.
3. Run `python scripts/blog-phrases.py`, then `npm run pages`.

Each article follows the same shape: a short real situation, 10 to 20 phrases
(Arabic, pronunciation, meaning), a short sample conversation, and a button to
the matching course in Lahjio.

**No audio in new articles (owner's decision, 2026-12-09).** From
`why-cant-i-understand-riyadh` on, write the Arabic straight into the page as plain
tables (`table-wrap` with `word` cells, like `arabic-dialects`), using whatever words
and phrases the article needs, not only content-pack items. Skip step 3's
`blog-phrases.py` for these and leave out `play.js`. Older articles keep their audio.

## Topics (the bar at the top of every blog page)

| id | English | Bangla |
|---|---|---|
| start | Start here | শুরু এখানে |
| jobs | Arabic for your job | কাজ অনুযায়ী আরবি |
| work | At work | কাজের জায়গায় |
| life | Daily life | দৈনন্দিন জীবন |
| official | Emergencies and papers | জরুরি ও কাগজপত্র |
| culture | Phrases and manners | বাক্য ও আদব |
| language | Language and learning | ভাষা ও শেখা |
| learn | (not a blog topic) the Learn section, /bn/learn/ and /en/learn/, listed in `scripts/learn-guides.mjs` | শেখা |

## The list

Status: **done** = live in both languages, **next** = being written, blank = not started.
Note: the original list has no numbers 23 and 24.

| # | Title | Slug | Topic | Matching course | Status |
|---|---|---|---|---|---|
| 1 | Learn Saudi Arabic: A Beginner's Guide for Expats | learn-saudi-arabic-beginners-guide | start | survival-7-days | done |
| 2 | Saudi Arabic vs Standard Arabic: Which Should Workers Learn? | (covered by `arabic-dialects`) | language | survival-7-days | done |
| 3 | 100 Most Useful Saudi Arabic Words for Daily Life | 100-useful-saudi-words | start | survival-7-days | |
| 4 | Saudi Arabic Numbers, Prices and Time | saudi-numbers-prices-time (see also `arabic-numbers`) | start | survival-7-days | |
| 5 | Saudi Arabic Pronunciation Guide for Bangla, Hindi and English Speakers | saudi-arabic-pronunciation | start | read-arabic | |
| 6 | Saudi Arabic for Shop Salesmen: 30 Sentences to Serve Customers | arabic-for-shop-salesmen | jobs | job-sales | done |
| 7 | Saudi Arabic for Drivers and Delivery Riders | `arabic-for-drivers` (add a delivery part) | jobs | job-driver, job-delivery | partly (drivers) |
| 8 | Saudi Arabic for Restaurant and Café Workers | arabic-for-restaurant-workers | jobs | job-restaurant | |
| 9 | Saudi Arabic for Construction Workers: Tools and Safety Words | arabic-for-construction-workers | jobs | job-construction | |
| 10 | Saudi Arabic for House Drivers and Domestic Workers | arabic-for-domestic-workers | jobs | job-cleaning | |
| 11 | Saudi Arabic for Storekeepers and Warehouse Staff | arabic-for-storekeepers | jobs | job-sales (lesson 4), work-arabic | |
| 12 | How to Talk to Your Boss: Salary, Leave and Time Off | talk-to-your-boss-salary-leave | work | understanding-saudis (lessons 5, 6) | |
| 13 | At the Hospital or Pharmacy: Explaining Your Problem | (covered by `arabic-at-the-doctor`) | life | daily-life-arabic | done |
| 14 | Bargaining and Shopping in Saudi Arabic | bargaining-and-shopping | life | daily-life-arabic (lessons 3, 4) | |
| 15 | Taking a Taxi and Asking for Directions | taxi-and-directions | life | daily-life-arabic (lesson 1), survival day 7 | |
| 16 | Renting a Room: Words You Need | renting-a-room | life | daily-life-arabic | |
| 17 | At the Bank and Money Transfer Counter | bank-and-money-transfer | life | daily-life-arabic (lesson 8) | |
| 18 | What Does "Yalla", "Khalas" and "Inshallah" Mean? | yalla-khalas-inshallah | culture | understanding-saudis | |
| 19 | How to Say "How Much?" in Saudi Arabic | how-much-in-saudi-arabic | life | survival-7-days (day 6) | done |
| 20 | Saudi Greetings and the Right Way to Reply | saudi-greetings-and-replies | culture | survival-7-days (day 1) | done |
| 21 | 10 Mistakes New Expats Make When Speaking Arabic | mistakes-new-expats-make | language | survival-7-days | |
| 22 | Ramadan and Eid Phrases for Workers | ramadan-and-eid-phrases | culture | understanding-saudis | |
| 25 | Understanding Your Manager's Instructions: 25 Common Commands | managers-instructions | work | work-arabic (lessons 1-3) | |
| 26 | How to Apologize When You Make a Mistake at Work | apologize-at-work | work | work-arabic | |
| 27 | Phone Call Arabic: Answering, Asking and Ending a Call | phone-call-arabic | work | daily-life-arabic (lesson 7) | |
| 28 | WhatsApp Arabic: Short Messages and Voice Note Phrases | whatsapp-arabic | work | understanding-saudis | done |
| 29 | Job Interview Phrases for Expats in Saudi Arabia | job-interview-phrases | work | work-arabic | |
| 30 | Saudi Arabic for Barbers, Tailors and Laundry Workers | arabic-for-barbers-tailors-laundry | jobs | work-arabic | |
| 31 | Saudi Arabic for Mobile Shop and Electronics Salesmen | arabic-for-mobile-shop | jobs | job-sales | |
| 32 | Emergency Phrases: Police, Ambulance and Fire | emergency-phrases | official | job-security (lesson 4) | done |
| 33 | What to Say After a Road Accident | after-a-road-accident | official | job-driver (lesson 4) | |
| 34 | Talking at a Government Office: Iqama and Document Words | iqama-and-document-words | official | understanding-saudis (lesson 7) | |
| 35 | Words to Know Before Using Absher | absher-words | official | understanding-saudis (lesson 7) | |
| 36 | Reading Common Road Signs and Shop Signs | road-and-shop-signs | official | read-arabic (day 9) | |
| 37 | Saudi Manners Every New Worker Should Know | saudi-manners | culture | understanding-saudis (lesson 3) | |
| 38 | How to Address Elders, Customers and Bosses Politely | (partly in `saudi-polite-phrases`) | culture | understanding-saudis (lesson 3) | partly |
| 39 | What to Say When Offered Arabic Coffee | arabic-coffee-phrases | culture | understanding-saudis | |
| 40 | Prayer Time Phrases at Shops and Workplaces | prayer-time-phrases | culture | work-arabic (lesson 7) | |
| 41 | Arabic Words You Already Know from Bangla | arabic-words-in-bangla | language | survival-7-days | done |
| 42 | Arabic Words You Already Know from Hindi and Urdu | arabic-words-in-hindi-urdu | language | survival-7-days | done |
| 43 | Saudi vs Egyptian Arabic: Common Differences | saudi-vs-egyptian-arabic | language | understanding-saudis | |
| 44 | Riyadh vs Jeddah: How Speech Differs | riyadh-vs-jeddah | language | understanding-saudis | |
| 45 | Can You Learn Saudi Arabic in 30 Days? A Realistic Plan | saudi-arabic-in-30-days | learn | survival-7-days | done |
| 46 | Learning Arabic With Only 15 Minutes After Work | 15-minutes-after-work | learn | survival-7-days | done |
| 47 | How to Learn Speaking Without Reading Arabic Script | speak-without-reading | learn | survival-7-days | done |
| 48 | 50 Phrases to Learn Before Flying to Saudi Arabia | 50-phrases-before-flying | start | survival-7-days | done |
| 49 | Your First Day in Riyadh: Airport to Accommodation | first-day-in-riyadh | start | survival-7-days | |
| 50 | Why Can't I Understand People in Riyadh? | why-cant-i-understand-riyadh | language | understanding-saudis | done (no audio) |

Older articles that stay: `arabic-letters` (start), `arabic-numbers` (start),
`saudi-polite-phrases` (culture), `arabic-at-the-doctor` (life), `arabic-for-drivers` (jobs),
`arabic-dialects` (language), `history-of-arabic` (language), `science-of-learning` (language).

## Order of writing

First batch: 1, 19, 20, 6, 48 (done). Second batch: 41, 42, 28, 32 (done). Next: the job articles, then the rest in list order.
