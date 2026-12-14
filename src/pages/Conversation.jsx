import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConversationLine from "../components/ConversationLine";
import Icon from "../components/Icon";
import ResultScreen from "../components/ResultScreen";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { indexById } from "../lib/content";
import {
  CONVERSATION_LEVELS,
  conversationsForLocale,
  learnerSpeaker,
  prepareRolePlay,
  speakerOf,
} from "../lib/conversations";
import { XP_CONVERSATION, XP_CORRECT } from "../lib/progress";
import { playToEnd, playWord, stopPlaying } from "../lib/speak";
import { buttonClass } from "../lib/styles";

const STEPS = ["listen", "read", "play"];

// The big ink "next" button used at the bottom of each step
const nextButton =
  "flex min-h-16 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-lg font-bold text-lime hover:bg-slate-800 disabled:opacity-40";

// One conversation, in three steps:
// 1. Listen: chat bubbles with only a play button, words hidden
// 2. Read: pronunciation, Arabic and meaning; tap a word to see its card
// 3. Your turn: the learner plays one side and picks the right reply
// then a results screen. Open to everyone; progress is saved when logged in.
// App.jsx gives this page a new key per conversation, so its state starts fresh.
export default function Conversation() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const { content, loading, error } = useContent();
  const progressState = useProgress();
  const { completeConversation } = progressState;
  const { t, num, locale, contentLocale, localized } = useLocale();

  const [stage, setStage] = useState("listen"); // "listen" | "read" | "play" | "done"
  const [playingIndex, setPlayingIndex] = useState(-1); // the line "Play all" is on
  const [openWord, setOpenWord] = useState(null); // { lineId, itemId } of an open word chip
  const [questions, setQuestions] = useState({}); // from prepareRolePlay()
  const [position, setPosition] = useState(0); // role-play: index of the current line
  const [answers, setAnswers] = useState({}); // role-play: { [lineId]: true | false }
  const playRun = useRef(0); // a new number stops the previous "Play all"

  // Stop the sound when leaving the page
  useEffect(() => () => stopPlaying(), []);

  if (loading || progressState.loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const conversation = (content.conversations ?? []).find((c) => c.id === conversationId);
  if (!conversation) {
    return (
      <EmptyState title={t("conversation.notFound")}>
        <Link to="/conversations" className="font-semibold text-emerald-700">
          {t("conversation.all")}
        </Link>
      </EmptyState>
    );
  }

  const lines = conversation.lines ?? [];
  const learner = learnerSpeaker(conversation);
  const itemById = indexById(content.items);
  const courseById = indexById(content.courses);
  const questionCount = lines.filter((line) => line.speaker === learner).length;

  // ----- Play all -----
  function stopAll() {
    playRun.current += 1;
    stopPlaying();
    setPlayingIndex(-1);
  }

  async function playAll() {
    const run = ++playRun.current;
    for (let i = 0; i < lines.length; i++) {
      setPlayingIndex(i);
      await playToEnd(lines[i]);
      if (playRun.current !== run) return; // stopped, or another step started
      await new Promise((resolve) => setTimeout(resolve, 400)); // a short pause between speakers
      if (playRun.current !== run) return;
    }
    setPlayingIndex(-1);
  }

  function goTo(nextStage) {
    stopAll();
    setOpenWord(null);
    setStage(nextStage);
  }

  // ----- Your turn -----
  function startRolePlay() {
    setQuestions(prepareRolePlay(conversation, contentLocale));
    setAnswers({});
    setPosition(0);
    goTo("play");
  }

  function choose(line, choice) {
    setAnswers({ ...answers, [line.id]: choice.right });
    playWord(line); // hear the right reply in Arabic
  }

  function nextLine() {
    if (position + 1 < lines.length) {
      setPosition(position + 1);
      return;
    }
    // The last line: save the result and show it
    const total = Object.keys(answers).length;
    const correct = Object.values(answers).filter(Boolean).length;
    if (total > 0) completeConversation(conversation.id, Math.round((correct / total) * 100), total, correct);
    goTo("done");
  }

  // ----- Results -----
  if (stage === "done") {
    const total = Object.keys(answers).length;
    const correct = Object.values(answers).filter(Boolean).length;
    const next = nextConversation(conversationsForLocale(content.conversations, locale), conversation);
    const courses = (conversation.recommended_course_ids ?? []).map((id) => courseById[id]).filter(Boolean);

    return (
      <ResultScreen title={t("conversation.done")} score={correct} total={total} xp={XP_CONVERSATION + correct * XP_CORRECT}>
        {!user && (
          <p className="mb-2 text-sm text-slate-600">
            <Link to="/signup" className="font-bold text-ink underline">
              {t("conversation.signupToSave")}
            </Link>
          </p>
        )}
        {next && (
          <Link to={`/conversations/${next.id}`} className={buttonClass("primary", "lg")}>
            {t("conversation.next", { title: localized(next, "title") })}
          </Link>
        )}
        <button onClick={startRolePlay} className={buttonClass("secondary", "lg")}>
          {t("conversation.again")}
        </button>
        {courses.map((course) => (
          <Link key={course.id} to={`/courses/${course.id}`} className={buttonClass("ghost", "lg")}>
            {t("conversation.studyCourse", { title: localized(course, "title") })}
          </Link>
        ))}
        <Link to="/conversations" className={buttonClass("ghost", "lg")}>
          {t("conversation.all")}
        </Link>
      </ResultScreen>
    );
  }

  // ----- The three steps -----
  const stepIndex = STEPS.indexOf(stage);
  const shownLines = stage === "play" ? lines.slice(0, position + 1) : lines;
  const current = lines[position];
  // A learner's line without a question (no pronunciation) just plays like the others
  const currentIsMine = stage === "play" && current?.speaker === learner && current.id in questions;
  const answered = current ? current.id in answers : false;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Close button and the three steps */}
      <div className="mb-5 flex items-center gap-3">
        <Link
          to="/conversations"
          aria-label={t("conversation.all")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink text-ink hover:bg-slate-100"
        >
          <Icon name="x" className="size-5" />
        </Link>
        <ol className="flex flex-1 gap-1.5">
          {STEPS.map((step, i) => (
            <li
              key={step}
              className={`flex-1 rounded-full border-2 px-2 py-1 text-center text-xs font-bold sm:text-sm ${
                i === stepIndex
                  ? "border-ink bg-ink text-lime"
                  : i < stepIndex
                    ? "border-ink bg-lime text-ink"
                    : "border-slate-300 text-slate-500"
              }`}
            >
              {num(i + 1)}. {t(`conversation.step.${step}`)}
            </li>
          ))}
        </ol>
      </div>

      {/* Title and the scene */}
      <div className="mb-6 rounded-3xl bg-ink p-5 text-white">
        <p className="text-xs font-bold tracking-wide text-lime uppercase">
          {t(`level.${CONVERSATION_LEVELS.includes(conversation.level) ? conversation.level : "beginner"}`)}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{localized(conversation, "title")}</h1>
        <p className="mt-1 text-slate-200">{localized(conversation, "scene")}</p>
        <p className="mt-3 text-sm text-slate-300">{t(`conversation.hint.${stage}`)}</p>
      </div>

      {/* The lines */}
      <div className="space-y-3">
        {shownLines.map((line, i) => {
          const mine = line.speaker === learner;
          // Role-play: the learner's line stays hidden until they have answered it
          if (stage === "play" && mine && line.id in questions && !(line.id in answers)) return null;
          return (
            <ConversationLine
              key={line.id ?? i}
              line={line}
              speaker={speakerOf(conversation, line.speaker)}
              mine={mine}
              hidden={stage === "listen"}
              playing={i === playingIndex}
              itemById={itemById}
              openItemId={openWord?.lineId === line.id ? openWord.itemId : null}
              onOpenItem={stage === "read" ? (itemId) => setOpenWord(itemId ? { lineId: line.id, itemId } : null) : null}
              autoPlay={stage === "play" && i === position && !mine}
            />
          );
        })}
      </div>

      {/* Role-play: the learner's turn to reply */}
      {currentIsMine && !answered && (
        <div className="mt-5 rounded-3xl border-2 border-ink bg-white p-5">
          <p className="font-bold text-ink">{t("conversation.whatDoYouSay")}</p>
          <div className="mt-3 grid gap-2">
            {(questions[current.id] ?? []).map((choice) => (
              <button
                key={choice.text}
                type="button"
                onClick={() => choose(current, choice)}
                className="min-h-14 rounded-2xl border-2 border-ink bg-white px-4 py-2 text-start font-display text-xl font-extrabold text-ink press-shadow hover:bg-slate-100"
              >
                {choice.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {currentIsMine && answered && (
        <p
          className={`mt-4 rounded-2xl border-2 border-ink p-3 font-display text-xl font-extrabold text-ink ${
            answers[current.id] ? "bg-lime" : "bg-coral-soft"
          }`}
        >
          {answers[current.id] ? t("quiz.right") : t("conversation.wrongReply")}
        </p>
      )}

      {/* Buttons at the bottom of each step */}
      <div className="mt-6 space-y-3">
        {stage !== "play" && (
          <button
            type="button"
            onClick={playingIndex >= 0 ? stopAll : playAll}
            className={buttonClass("secondary", "lg", "w-full")}
          >
            <Icon name="volume" className="size-5" />
            {playingIndex >= 0 ? t("conversation.stop") : t("conversation.playAll")}
          </button>
        )}

        {stage === "listen" && (
          <button type="button" onClick={() => goTo("read")} className={nextButton}>
            {t("conversation.showWords")}
            <Icon name="right" className="size-5 rtl:rotate-180" />
          </button>
        )}

        {stage === "read" && questionCount > 0 && (
          <button type="button" onClick={startRolePlay} className={nextButton}>
            {t("conversation.yourTurn")}
            <Icon name="right" className="size-5 rtl:rotate-180" />
          </button>
        )}

        {stage === "play" && (!currentIsMine || answered) && (
          <button type="button" onClick={nextLine} autoFocus className={nextButton}>
            {position + 1 < lines.length ? t("conversation.continue") : t("quiz.seeResult")}
            <Icon name="right" className="size-5 rtl:rotate-180" />
          </button>
        )}
      </div>
    </div>
  );
}

// The conversation after this one: same level first, then the next level
function nextConversation(conversations, conversation) {
  const levelOf = (c) => CONVERSATION_LEVELS.indexOf(c.level ?? "beginner");
  const sorted = [...conversations].sort((a, b) => levelOf(a) - levelOf(b) || (a.order ?? 0) - (b.order ?? 0));
  const index = sorted.findIndex((c) => c.id === conversation.id);
  return index >= 0 ? sorted[index + 1] : null;
}
