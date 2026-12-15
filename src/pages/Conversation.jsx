import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConversationLine from "../components/ConversationLine";
import { CloseButton, DarkStage } from "../components/DarkStage";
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

// The big lime "next" button used at the bottom of each step
const nextButton = buttonClass("go", "lg", "min-h-15 w-full text-lg shadow-[0_12px_30px_-10px_rgba(0,0,0,0.6)]");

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
  const chatEnd = useRef(null); // a mark below the chat, to scroll the newest line into view

  // Stop the sound when leaving the page
  useEffect(() => () => stopPlaying(), []);

  // Role-play: when a new line or the learner's reply appears, scroll down to it,
  // so it doesn't hide behind the bar at the bottom
  useEffect(() => {
    if (stage === "play" && position > 0) chatEnd.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [stage, position, answers]);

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
  // v3 design, like the lesson screens: a midnight focus screen with a close
  // button and a three-part lime step bar, the scene on a dark card, the chat
  // as bubbles (others light, the learner's side indigo), quiz-style reply
  // rows, and a bar stuck to the bottom with the next step.
  const stepIndex = STEPS.indexOf(stage);
  const shownLines = stage === "play" ? lines.slice(0, position + 1) : lines;
  const current = lines[position];
  // A learner's line without a question (no pronunciation) just plays like the others
  const currentIsMine = stage === "play" && current?.speaker === learner && current.id in questions;
  const answered = current ? current.id in answers : false;
  const level = CONVERSATION_LEVELS.includes(conversation.level) ? conversation.level : "beginner";

  return (
    <DarkStage>
      {/* Close button, the three steps as a lime bar, and the step's name */}
      <div className="flex items-center gap-3">
        <CloseButton to="/conversations" label={t("conversation.all")} />
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {STEPS.map((step, i) => (
            <span key={step} className={`h-2.5 flex-1 rounded-full ${i <= stepIndex ? "bg-lime" : "bg-midnight-line"}`} />
          ))}
        </div>
        <span className="shrink-0 font-display font-extrabold">
          {num(stepIndex + 1)}/{num(STEPS.length)}
        </span>
      </div>
      <ol className="mt-3 flex gap-1.5 text-xs font-bold sm:text-sm">
        {STEPS.map((step, i) => (
          <li
            key={step}
            aria-current={i === stepIndex ? "step" : undefined}
            className={`flex-1 text-center ${i === stepIndex ? "text-lime" : i < stepIndex ? "text-white" : "text-on-midnight-faint"}`}
          >
            {t(`conversation.step.${step}`)}
          </li>
        ))}
      </ol>

      {/* The scene: level, title, where it happens, and what to do in this step */}
      <div className="mt-4 rounded-[26px] border border-midnight-line bg-midnight-card p-5">
        <span className="rounded-lg bg-lime px-2.5 py-1 text-xs font-bold text-ink">{t(`level.${level}`)}</span>
        <h1 className="mt-3 text-2xl leading-tight font-extrabold sm:text-3xl">{localized(conversation, "title")}</h1>
        <p className="mt-1 text-on-midnight">{localized(conversation, "scene")}</p>
        <p className="mt-4 flex items-start gap-2.5 text-sm text-white">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-coral text-ink">
            <Icon name="bulb" className="size-4" />
          </span>
          <span className="pt-1">{t(`conversation.hint.${stage}`)}</span>
        </p>
      </div>

      {/* The chat */}
      <div className="mt-5 space-y-3">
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

      {/* Role-play: the learner's turn to reply, as quiz-style rows */}
      {currentIsMine && !answered && (
        <div className="mt-5">
          <p className="text-[15px] text-on-midnight">{t("conversation.whatDoYouSay")}</p>
          <div className="mt-3 flex flex-col gap-2.5">
            {(questions[current.id] ?? []).map((choice) => (
              <button
                key={choice.text}
                type="button"
                onClick={() => choose(current, choice)}
                className="flex min-h-15 w-full items-center rounded-[18px] border border-midnight-line bg-midnight-card px-4.5 py-3 text-start font-display text-xl font-extrabold text-white transition hover:border-on-midnight"
              >
                {choice.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* scroll-mb keeps the end of the chat above the bottom bar */}
      <div ref={chatEnd} className="scroll-mb-36" aria-hidden="true" />

      {/* Bottom bar, stuck to the bottom of the screen so the next step is always in view */}
      <div className="sticky bottom-0 mt-auto -mb-4 space-y-2.5 bg-linear-to-t from-ink from-80% to-transparent pt-8 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {stage !== "play" && (
          <button
            type="button"
            onClick={playingIndex >= 0 ? stopAll : playAll}
            className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl border border-midnight-line bg-midnight-card px-5 font-bold text-white transition hover:bg-midnight-line"
          >
            <Icon name="volume" className="size-5 text-lime" />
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

        {/* Role-play after a reply: lime when right, peach when wrong, with "continue" */}
        {currentIsMine && answered && (
          <div
            className={`flex items-center gap-3.5 rounded-[22px] p-4 text-ink shadow-[0_12px_30px_-10px_rgba(0,0,0,0.6)] ${
              answers[current.id] ? "bg-lime" : "bg-coral"
            }`}
          >
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink ${answers[current.id] ? "text-lime" : "text-coral"}`}
            >
              <Icon name={answers[current.id] ? "check" : "x"} className="size-5" />
            </span>
            <span className="min-w-0 flex-1 font-display text-lg leading-tight font-extrabold">
              {answers[current.id] ? t("quiz.right") : t("conversation.wrongReply")}
            </span>
            <button
              type="button"
              onClick={nextLine}
              autoFocus
              className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-2xl bg-ink px-4.5 font-bold text-white hover:bg-slate-800"
            >
              {position + 1 < lines.length ? t("conversation.continue") : t("quiz.seeResult")}
              <Icon name="right" className="size-4 rtl:rotate-180" />
            </button>
          </div>
        )}

        {stage === "play" && !currentIsMine && (
          <button type="button" onClick={nextLine} autoFocus className={nextButton}>
            {position + 1 < lines.length ? t("conversation.continue") : t("quiz.seeResult")}
            <Icon name="right" className="size-5 rtl:rotate-180" />
          </button>
        )}
      </div>
    </DarkStage>
  );
}

// The conversation after this one: same level first, then the next level
function nextConversation(conversations, conversation) {
  const levelOf = (c) => CONVERSATION_LEVELS.indexOf(c.level ?? "beginner");
  const sorted = [...conversations].sort((a, b) => levelOf(a) - levelOf(b) || (a.order ?? 0) - (b.order ?? 0));
  const index = sorted.findIndex((c) => c.id === conversation.id);
  return index >= 0 ? sorted[index + 1] : null;
}
