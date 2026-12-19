import { lazy } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
// Home (the landing page or the dashboard) is in the main file: most visitors
// start there, and loading it separately would add a second wait.
import Home from "./pages/Home";
import { SHOW_WORDS_PAGE } from "./lib/features";

// These pages download only when first opened, so the app starts faster.
// Layout shows a spinner while they load.
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Words = lazy(() => import("./pages/Words"));
const Courses = lazy(() => import("./pages/Courses"));
const Course = lazy(() => import("./pages/Course"));
const Lesson = lazy(() => import("./pages/Lesson"));
const Practice = lazy(() => import("./pages/Practice"));
const Conversations = lazy(() => import("./pages/Conversations"));
const Conversation = lazy(() => import("./pages/Conversation"));
const Quiz = lazy(() => import("./pages/Quiz"));
const Progress = lazy(() => import("./pages/Progress"));
const Account = lazy(() => import("./pages/Account"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const GuideRedirect = lazy(() => import("./pages/GuideRedirect"));
// Lahjio Spoken English (docs/spoken-english/GUIDELINE.md)
const EnglishHome = lazy(() => import("./pages/english/EnglishHome"));
const EnglishLevel = lazy(() => import("./pages/english/EnglishLevel"));
const EnglishFastTrack = lazy(() => import("./pages/english/EnglishFastTrack"));
const EnglishCourse = lazy(() => import("./pages/english/EnglishCourse"));
const EnglishLesson = lazy(() => import("./pages/english/EnglishLesson"));
const EnglishExam = lazy(() => import("./pages/english/EnglishExam"));
const EnglishPlacement = lazy(() => import("./pages/english/EnglishPlacement"));
const EnglishPractice = lazy(() => import("./pages/english/EnglishPractice"));
// Loads English content and progress for the English pages only
const EnglishProvider = lazy(() => import("./context/EnglishContext").then((m) => ({ default: m.EnglishProvider })));

const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminItems = lazy(() => import("./pages/admin/AdminItems"));
const AdminItemEdit = lazy(() => import("./pages/admin/AdminItemEdit"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminCourses = lazy(() => import("./pages/admin/AdminCourses"));
const AdminCourseEdit = lazy(() => import("./pages/admin/AdminCourseEdit"));
const AdminPath = lazy(() => import("./pages/admin/AdminPath"));
const AdminConversations = lazy(() => import("./pages/admin/AdminConversations"));
const AdminLessonEdit = lazy(() => import("./pages/admin/AdminLessonEdit"));
const AdminFeedback = lazy(() => import("./pages/admin/AdminFeedback"));
const AdminImport = lazy(() => import("./pages/admin/AdminImport"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminAdmins = lazy(() => import("./pages/admin/AdminAdmins"));
const AdminEnglish = lazy(() => import("./pages/admin/AdminEnglish"));

// A new key per lesson resets the lesson's state when moving to the next one
function LessonPage() {
  const { lessonId } = useParams();
  return <Lesson key={lessonId} />;
}

// The same for Spoken English lessons
function EnglishLessonPage() {
  const { lessonId } = useParams();
  return <EnglishLesson key={lessonId} />;
}

// The same for conversations, so "Next conversation" starts fresh
function ConversationPage() {
  const { conversationId } = useParams();
  return <Conversation key={conversationId} />;
}

const loggedIn = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Open to everyone */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        {/* Hidden for now (lib/features.js): old links, like the blog's, open Courses */}
        <Route path="/words" element={SHOW_WORDS_PAGE ? <Words /> : <Navigate to="/courses" replace />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:courseId" element={<Course />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/conversations" element={<Conversations />} />
        <Route path="/conversations/:conversationId" element={<ConversationPage />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/guide" element={<GuideRedirect />} />
        {/* Lahjio Spoken English: open to everyone, like Courses */}
        <Route element={<EnglishProvider />}>
          <Route path="/english" element={<EnglishHome />} />
          <Route path="/english/levels/:levelId" element={<EnglishLevel />} />
          <Route path="/english/fast-track" element={<EnglishFastTrack />} />
          <Route path="/english/courses/:courseId" element={<EnglishCourse />} />
          <Route path="/english/courses/:courseId/lessons/:lessonId" element={loggedIn(<EnglishLessonPage />)} />
          <Route path="/english/exams/:examId" element={loggedIn(<EnglishExam />)} />
          <Route path="/english/placement" element={<EnglishPlacement />} />
          <Route path="/english/practice/:mode" element={loggedIn(<EnglishPractice />)} />
        </Route>

        {/* Needs a login */}
        <Route path="/courses/:courseId/lessons/:lessonId" element={loggedIn(<LessonPage />)} />
        <Route path="/practice" element={loggedIn(<Practice />)} />
        <Route path="/progress" element={loggedIn(<Progress />)} />
        <Route path="/account" element={loggedIn(<Account />)} />
        <Route path="/account/profile" element={loggedIn(<EditProfile />)} />

        {/* The old flashcards link still works */}
        <Route path="/flashcards" element={<Navigate to="/practice" replace />} />

        {/* Admins only */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminItems />} />
          <Route path="items/:itemId" element={<AdminItemEdit />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="courses/:courseId" element={<AdminCourseEdit />} />
          <Route path="courses/:courseId/lessons/:lessonId" element={<AdminLessonEdit />} />
          <Route path="path" element={<AdminPath />} />
          <Route path="conversations" element={<AdminConversations />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="import" element={<AdminImport />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="admins" element={<AdminAdmins />} />
          <Route path="english" element={<AdminEnglish />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
