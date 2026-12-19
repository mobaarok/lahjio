import { createContext, useContext } from "react";

// Filled by <EnglishProvider> in context/EnglishContext.jsx, which wraps the
// Spoken English pages (#/english...). Gives them:
//   content: { items, courses }, loading, error (a message key)
//   progress, lessonProgress, stats (English XP and streak)
//   examResults: { examId: { best_score, passed, attempts, last_taken_at } }
//   recordAnswer(itemId, correct), completeLesson(courseId, lessonId, score)
//   completeExam(examId, score, sectionScores, selfRated, passed)
export const EnglishContext = createContext(null);

export function useEnglish() {
  const context = useContext(EnglishContext);
  if (context === null) {
    throw new Error("useEnglish must be used inside <EnglishProvider>");
  }
  return context;
}
