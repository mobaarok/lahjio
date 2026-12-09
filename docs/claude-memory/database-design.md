---
name: database-design
description: "Agreed Firestore design (2026-11-02) for items, categories, courses, lessons, users, progress and admins."
metadata:
  node_type: memory
  type: project
  originSessionId: f7d3510b-14f1-486f-bc32-53b1df822860
  modified: 2026-11-02T22:14:42.041Z
---

Agreed on 2026-11-02. The user said it can change if the app needs it.

```text
items/{itemId}                  words and phrases
categories/{categoryId}         also used as topics
courses/{courseId}
  lessons/{lessonId}
meta/content                    version number for the device cache
users/{uid}
  progress/{itemId}
  lesson_progress/{lessonId}
admins/{uid}
```

- **items:** type (word/phrase), arabic, bangla, english, bn_transliteration, en_transliteration, category_ids, level, audio, status (draft/published/archived), created_at, updated_at. Keep IDs 1-42 for the first words so saved progress still matches.
- **categories:** name_en, name_bn, order.
- **courses:** title_bn, title_en, description_bn, description_en, type (word/phrase/topic/mixed), level, languages (["bn", "en"]), order, status, is_free, lesson_count. One course can serve both languages.
- **lessons:** title_bn, title_en, category_id, item_ids (teaching order), order, status, is_free, dialogue (later, reusing item IDs). Lesson IDs must be unique across courses, such as beginner-01-greetings.
- **users:** display_name, interface_language, plan, plan_expires_at, current_streak, created_at, last_active_at.
- **progress:** known, times_correct, times_wrong, last_seen_at, next_review_at, updated_at. Rename the existing updatedAt to updated_at.
- **lesson_progress:** course_id, status, best_score, completed_at.

Built on 2026-11-03 with these additions:
- progress has box (0-5 spaced repetition).
- users has xp, longest_streak, last_active_date, today_key, today_count and daily_goal.
- A feedback collection holds uid, email, message and created_at.
- Course and lesson ids are Firestore auto ids.
- Category ids are slugs of the English name.

Security rules:
- Published content is public, and drafts are admin-only.
- Only admins write content.
- Users read and write only their own data, and can't change plan.
- The admins collection is edited only by hand in the Console.

Conventions: store counts instead of counting live, space order values as 10, 20, 30, and use snake_case everywhere.

**Why:** Each word or phrase is stored once and referenced by lessons, so fixes happen in one place and progress carries across courses.

**How to apply:** items are publicly readable, so paid dialogues and quizzes must move to documents only paying users can read when payments arrive. Payments must update plan from a secure server, never the browser. Part of [[product-roadmap]].
