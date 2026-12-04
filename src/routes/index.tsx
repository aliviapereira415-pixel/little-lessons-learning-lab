import { createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  Brain,
  Check,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  FileText,
  Flame,
  Highlighter,
  Layers,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Upload,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  createStudyPack,
  FOCUS_MODE_DEFAULT,
  FOCUS_MODES,
  summarizeHighlights,
  VOLCANO_STARTER_NOTES,
  type FocusMode,
  type LessonSize,
  type StudyQuestion,
} from "@/lib/study-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudyBuddy | Fun, simple study sessions for kids" },
      {
        name: "description",
        content: "Learn with short lessons, quick quizzes, flashcards, a focus timer, and PDF highlights.",
      },
      { property: "og:title", content: "StudyBuddy | Fun, simple study sessions for kids" },
      {
        property: "og:description",
        content: "A cheerful study desk for lessons, quizzes, flashcards, focus time, and notes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudyBuddy,
});

type UploadNotice = { kind: "success" | "error"; message: string } | null;

const LESSON_SIZES: { id: LessonSize; label: string }[] = [
  { id: "short", label: "Short" },
  { id: "medium", label: "Medium" },
  { id: "long", label: "Long" },
];

const TABS = [
  { value: "class", label: "Interactive class", icon: BookOpen },
  { value: "quiz", label: "Quiz", icon: CircleHelp },
  { value: "flashcards", label: "Flashcards", icon: Layers },
  { value: "timer", label: "Pomodoro timer", icon: Timer },
  { value: "highlighter", label: "PDF highlighter", icon: Highlighter },
];

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function StudyBuddy() {
  const [sourceText, setSourceText] = useState(VOLCANO_STARTER_NOTES);
  const [lessonSize, setLessonSize] = useState<LessonSize>("medium");
  const [activeTab, setActiveTab] = useState("class");
  const [studyPack, setStudyPack] = useState(() => createStudyPack(VOLCANO_STARTER_NOTES, "medium"));
  const [lessonIndex, setLessonIndex] = useState(0);
  const [lessonAnswer, setLessonAnswer] = useState<number | null>(null);
  const [lessonFinished, setLessonFinished] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardDone, setCardDone] = useState(false);
  const [cardsGotIt, setCardsGotIt] = useState(0);
  const [timerModeId, setTimerModeId] = useState<FocusMode["id"]>(FOCUS_MODE_DEFAULT.id);
  const [timerPhase, setTimerPhase] = useState<"focus" | "break">("focus");
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(FOCUS_MODE_DEFAULT.focusSeconds);
  const [pdfText, setPdfText] = useState("");
  const [pdfFileName, setPdfFileName] = useState("");
  const [uploadNotice, setUploadNotice] = useState<UploadNotice>(null);
  const [readingPdf, setReadingPdf] = useState(false);
  const [sourceError, setSourceError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeMode = FOCUS_MODES.find((mode) => mode.id === timerModeId) ?? FOCUS_MODE_DEFAULT;
  const displayedPdfText = pdfFileName ? pdfText : sourceText;
  const highlightSummary = useMemo(() => summarizeHighlights(displayedPdfText), [displayedPdfText]);
  const currentLesson = studyPack.parts[lessonIndex];
  const currentQuestion = studyPack.quiz[quizIndex];
  const currentCard = studyPack.flashcards[cardIndex];
  const pdfHeading = pdfFileName || (sourceText === VOLCANO_STARTER_NOTES ? "Volcanoes · sample notes" : "Your study notes");

  useEffect(() => {
    if (!timerRunning) return;

    const intervalId = window.setInterval(() => {
      setSecondsRemaining((remaining) => {
        if (remaining > 1) return remaining - 1;

        const nextPhase = timerPhase === "focus" ? "break" : "focus";
        setTimerPhase(nextPhase);
        return nextPhase === "focus" ? activeMode.focusSeconds : activeMode.breakSeconds;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [activeMode, timerPhase, timerRunning]);

  function startStudying() {
    if (!sourceText.trim()) {
      setSourceError("Add a topic or a few notes first.");
      return;
    }

    const pack = createStudyPack(sourceText, lessonSize);
    setStudyPack(pack);
    setLessonIndex(0);
    setLessonAnswer(null);
    setLessonFinished(false);
    setQuizIndex(0);
    setQuizAnswer(null);
    setQuizScore(0);
    setCardIndex(0);
    setCardFlipped(false);
    setCardDone(false);
    setCardsGotIt(0);
    setSourceError("");
    setActiveTab("class");
  }

  function advanceLesson() {
    if (lessonIndex + 1 >= studyPack.parts.length) {
      setLessonFinished(true);
      return;
    }
    setLessonIndex((index) => index + 1);
    setLessonAnswer(null);
  }

  function answerQuiz(index: number) {
    if (quizAnswer !== null || !currentQuestion) return;
    setQuizAnswer(index);
    if (index === currentQuestion.correctIndex) setQuizScore((score) => score + 1);
  }

  function advanceQuiz() {
    if (quizIndex + 1 >= studyPack.quiz.length) {
      setQuizIndex(studyPack.quiz.length);
      return;
    }
    setQuizIndex((index) => index + 1);
    setQuizAnswer(null);
  }

  function markCard(gotIt: boolean) {
    if (gotIt) setCardsGotIt((count) => count + 1);
    if (cardIndex + 1 >= studyPack.flashcards.length) {
      setCardDone(true);
      return;
    }
    setCardIndex((index) => index + 1);
    setCardFlipped(false);
  }

  function chooseTimerMode(mode: FocusMode) {
    setTimerModeId(mode.id);
    setTimerPhase("focus");
    setTimerRunning(false);
    setSecondsRemaining(mode.focusSeconds);
  }

  function resetTimer() {
    setTimerRunning(false);
    setTimerPhase("focus");
    setSecondsRemaining(activeMode.focusSeconds);
  }

  async function readPdf(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadNotice({ kind: "error", message: "Please choose a PDF file." });
      return;
    }

    setReadingPdf(true);
    setUploadNotice(null);
    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const workerSource = await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url");
      pdfjs.GlobalWorkerOptions.workerSrc = workerSource.default;
      const document = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
      const pageTexts: string[] = [];

      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
        const page = await document.getPage(pageNumber);
        const content = await page.getTextContent();
        const pageText = content.items.map((item) => ("str" in item ? item.str : "")).join(" ");
        if (pageText.trim()) pageTexts.push(pageText.trim());
      }

      const extractedText = pageTexts.join("\n\n").trim();
      if (!extractedText) {
        setUploadNotice({ kind: "error", message: "This PDF has no selectable text to highlight." });
        return;
      }

      setPdfText(extractedText);
      setPdfFileName(file.name);
      setSourceText(extractedText);
      setUploadNotice({ kind: "success", message: `Ready: ${file.name}` });
      setActiveTab("highlighter");
    } catch (error) {
      const message = error instanceof Error ? error.message : "This PDF could not be opened.";
      setUploadNotice({ kind: "error", message: `Could not read this PDF. ${message}` });
    } finally {
      setReadingPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function renderQuestionOptions(question: StudyQuestion, answer: number | null, onAnswer: (index: number) => void) {
    return (
      <div className="answer-grid">
        {question.options.map((option, index) => {
          const isCorrect = answer === index && index === question.correctIndex;
          const isWrong = answer === index && index !== question.correctIndex;
          return (
            <Button
              key={`${index}-${option}`}
              type="button"
              variant="outline"
              className="answer-button"
              data-correct={isCorrect}
              data-wrong={isWrong}
              disabled={answer === question.correctIndex}
              onClick={() => onAnswer(index)}
            >
              {isCorrect ? <Check aria-hidden="true" /> : isWrong ? <XCircle aria-hidden="true" /> : null}
              {option}
            </Button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-lockup" aria-label="StudyBuddy">
            <span className="brand-mark"><Sparkles aria-hidden="true" /></span>
            <span>StudyBuddy</span>
          </div>
          <div className="topbar-note"><Flame aria-hidden="true" size={16} /> Tiny steps. Big brain energy.</div>
        </div>
      </header>

      <main className="page-wrap">
        <section aria-labelledby="page-title">
          <div className="intro-row">
            <div>
              <span className="eyebrow">YOUR STUDY SPOT</span>
              <h1 className="app-title" id="page-title">What are we learning today?</h1>
              <p className="intro-copy">Start with a topic or your own class notes.</p>
            </div>
            <span className="intro-sticker"><Sparkles aria-hidden="true" size={16} /> You’ve got this!</span>
          </div>

          <div className="source-area">
            <div className="source-topline">
              <label className="field-label" htmlFor="study-notes">Your topic or notes</label>
              <span className="sample-pill"><Flame aria-hidden="true" size={14} /> Volcano starter notes</span>
            </div>
            <Textarea
              id="study-notes"
              className="notes-input"
              value={sourceText}
              onChange={(event) => {
                setSourceText(event.target.value);
                setSourceError("");
              }}
              placeholder="Paste class notes or type a topic…"
              aria-describedby={sourceError ? "source-error" : undefined}
            />
            {sourceError ? <p className="feedback-line" id="source-error" role="alert">{sourceError}</p> : null}
            <div className="source-actions">
              <div className="source-actions-left">
                <input
                  ref={fileInputRef}
                  className="sr-only-input"
                  type="file"
                  accept="application/pdf,.pdf"
                  aria-label="Choose a PDF to upload"
                  onChange={(event) => void readPdf(event.target.files?.[0])}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="upload-button"
                  disabled={readingPdf}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {readingPdf ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Upload aria-hidden="true" />}
                  {readingPdf ? "Reading PDF…" : "Upload PDF"}
                </Button>
                {uploadNotice ? (
                  <span className="upload-status" data-kind={uploadNotice.kind} role="status">{uploadNotice.message}</span>
                ) : null}
              </div>
            </div>

            <div className="settings-row">
              <div className="settings-group">
                <span className="field-label">Lesson size</span>
                <div className="size-options" role="group" aria-label="Lesson size">
                  {LESSON_SIZES.map((option) => (
                    <Button
                      key={option.id}
                      type="button"
                      variant="ghost"
                      className="size-button"
                      data-selected={lessonSize === option.id}
                      aria-pressed={lessonSize === option.id}
                      onClick={() => setLessonSize(option.id)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>
              <Button type="button" className="start-button" onClick={startStudying}>
                <Play aria-hidden="true" fill="currentColor" /> Start studying
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        </section>

        <section className="study-area" aria-labelledby="study-tools-title">
          <div className="study-area-heading">
            <div>
              <h2 id="study-tools-title">Your study tools</h2>
              <p>{studyPack.title} · {studyPack.parts.length} little lesson {studyPack.parts.length === 1 ? "part" : "parts"}</p>
            </div>
            <span className="progress-copy"><Sparkles aria-hidden="true" size={14} /> Keep going at your own pace</span>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="study-tabs-list" aria-label="Study tools">
              {TABS.map(({ value, label, icon: Icon }) => (
                <TabsTrigger key={value} value={value} className="study-tab-trigger">
                  <Icon aria-hidden="true" /> <span>{label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="class">
              <div className="study-panel">
                {lessonFinished ? (
                  <div className="empty-state">
                    <CircleCheck className="empty-state-icon" aria-hidden="true" size={36} />
                    <h3>Lesson complete!</h3>
                    <p>You made it through every part. That’s something to feel proud of.</p>
                    <div className="panel-footer">
                      <Button type="button" onClick={() => { setLessonIndex(0); setLessonAnswer(null); setLessonFinished(false); }}>
                        <RotateCcw aria-hidden="true" /> Take it again
                      </Button>
                    </div>
                  </div>
                ) : currentLesson ? (
                  <>
                    <div className="section-heading">
                      <div>
                        <h3>Interactive class</h3>
                        <p>A little lesson, then a quick check.</p>
                      </div>
                      <span className="progress-copy">Part {lessonIndex + 1} of {studyPack.parts.length}</span>
                    </div>
                    <div className="lesson-body">
                      <div className="lesson-stepline"><Sparkles aria-hidden="true" size={15} /> {studyPack.title}</div>
                      <h4 className="lesson-title">{currentLesson.title}</h4>
                      <p className="lesson-copy">{currentLesson.body}</p>
                    </div>
                    <div className="quick-check">
                      <h4>{currentLesson.question.prompt}</h4>
                      {renderQuestionOptions(currentLesson.question, lessonAnswer, setLessonAnswer)}
                      {lessonAnswer !== null ? (
                        <div className="feedback-line" data-correct={lessonAnswer === currentLesson.question.correctIndex} role="status">
                          {lessonAnswer === currentLesson.question.correctIndex ? <CircleCheck aria-hidden="true" size={17} /> : <CircleHelp aria-hidden="true" size={17} />}
                          {lessonAnswer === currentLesson.question.correctIndex
                            ? currentLesson.question.explanation
                            : "Not quite—take another look at the lesson, then try again."}
                        </div>
                      ) : null}
                      <div className="panel-footer">
                        <Button type="button" disabled={lessonAnswer !== currentLesson.question.correctIndex} onClick={advanceLesson}>
                          {lessonIndex + 1 === studyPack.parts.length ? "Finish lesson" : "Next little lesson"}
                          <ChevronRight aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            </TabsContent>

            <TabsContent value="quiz">
              <div className="study-panel">
                {quizIndex >= studyPack.quiz.length ? (
                  <div className="empty-state">
                    <Brain className="empty-state-icon" aria-hidden="true" size={36} />
                    <h3>Quiz complete!</h3>
                    <p>You got {quizScore} out of {studyPack.quiz.length} right. Every question is a chance to learn.</p>
                    <div className="panel-footer">
                      <Button type="button" onClick={() => { setQuizIndex(0); setQuizAnswer(null); setQuizScore(0); }}>
                        <RotateCcw aria-hidden="true" /> Try again
                      </Button>
                    </div>
                  </div>
                ) : currentQuestion ? (
                  <>
                    <div className="section-heading">
                      <div>
                        <h3>Quick quiz</h3>
                        <p>Pick the best answer. You can learn from every try.</p>
                      </div>
                      <span className="progress-copy">Question {quizIndex + 1} of {studyPack.quiz.length}</span>
                    </div>
                    <div className="quiz-body">
                      <p className="quiz-question">{currentQuestion.prompt}</p>
                      <div className="quiz-options">
                        {currentQuestion.options.map((option, index) => (
                          <Button
                            key={`${index}-${option}`}
                            type="button"
                            variant="outline"
                            className="quiz-option"
                            data-correct={quizAnswer === index && index === currentQuestion.correctIndex}
                            data-wrong={quizAnswer === index && index !== currentQuestion.correctIndex}
                            disabled={quizAnswer !== null}
                            onClick={() => answerQuiz(index)}
                          >
                            {quizAnswer === index && index === currentQuestion.correctIndex ? <Check aria-hidden="true" /> : null}
                            {option}
                          </Button>
                        ))}
                      </div>
                      {quizAnswer !== null ? (
                        <div className="quiz-explanation" role="status">
                          <strong>{quizAnswer === currentQuestion.correctIndex ? "That’s right! " : "Good try! "}</strong>
                          {currentQuestion.explanation}
                        </div>
                      ) : null}
                      <div className="panel-footer">
                        <Button type="button" disabled={quizAnswer === null} onClick={advanceQuiz}>
                          {quizIndex + 1 === studyPack.quiz.length ? "See my score" : "Next question"}
                          <ChevronRight aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            </TabsContent>

            <TabsContent value="flashcards">
              <div className="study-panel">
                {cardDone ? (
                  <div className="empty-state">
                    <Sparkles className="empty-state-icon" aria-hidden="true" size={36} />
                    <h3>Cards all checked!</h3>
                    <p>You marked {cardsGotIt} {cardsGotIt === 1 ? "card" : "cards"} as “got it.” Keep practicing the others whenever you like.</p>
                    <div className="panel-footer">
                      <Button type="button" onClick={() => { setCardIndex(0); setCardFlipped(false); setCardDone(false); setCardsGotIt(0); }}>
                        <RotateCcw aria-hidden="true" /> Start over
                      </Button>
                    </div>
                  </div>
                ) : currentCard ? (
                  <>
                    <div className="section-heading">
                      <div>
                        <h3>Flashcards</h3>
                        <p>Flip a card, then choose how it feels.</p>
                      </div>
                      <span className="progress-copy">Card {cardIndex + 1} of {studyPack.flashcards.length}</span>
                    </div>
                    <div className="flashcard-wrap">
                      <Button
                        type="button"
                        variant="outline"
                        className="flashcard"
                        data-flipped={cardFlipped}
                        aria-pressed={cardFlipped}
                        aria-label={cardFlipped ? "Show flashcard question" : "Flip flashcard to see the answer"}
                        onClick={() => setCardFlipped((flipped) => !flipped)}
                      >
                        <span className="flashcard-label">{cardFlipped ? "Answer" : "Tap to flip"}</span>
                        <span className="flashcard-text">{cardFlipped ? currentCard.back : currentCard.front}</span>
                      </Button>
                      {cardFlipped ? (
                        <div className="flashcard-actions">
                          <Button type="button" variant="outline" className="button-learning" onClick={() => markCard(false)}>
                            <RotateCcw aria-hidden="true" /> Still learning
                          </Button>
                          <Button type="button" onClick={() => markCard(true)}>
                            <Check aria-hidden="true" /> Got it
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </>
                ) : null}
              </div>
            </TabsContent>

            <TabsContent value="timer">
              <div className="study-panel">
                <div className="section-heading">
                  <div>
                    <h3>Pomodoro timer</h3>
                    <p>Focus for a bit, then take a little break.</p>
                  </div>
                  <span className="progress-copy"><Timer aria-hidden="true" size={15} /> One step at a time</span>
                </div>
                <div className="timer-layout">
                  <div className="timer-modes" role="group" aria-label="Focus and break mode">
                    {FOCUS_MODES.map((mode) => (
                      <Button
                        key={mode.id}
                        type="button"
                        variant="outline"
                        className="timer-mode-button"
                        data-selected={timerModeId === mode.id}
                        aria-pressed={timerModeId === mode.id}
                        onClick={() => chooseTimerMode(mode)}
                      >
                        {mode.id === "quick" ? <Sparkles aria-hidden="true" /> : <Timer aria-hidden="true" />}
                        {Math.floor(mode.focusSeconds / 60)}/{Math.floor(mode.breakSeconds / 60)} min
                      </Button>
                    ))}
                  </div>
                  <p className="timer-phase" aria-live="polite">{timerPhase === "focus" ? "Focus time" : "Break time"}</p>
                  <p className="timer-readout" aria-label={`${Math.floor(secondsRemaining / 60)} minutes ${secondsRemaining % 60} seconds remaining`}>
                    {formatTime(secondsRemaining)}
                  </p>
                  <div className="timer-controls">
                    <Button type="button" className="start-button" onClick={() => setTimerRunning((running) => !running)}>
                      {timerRunning ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" fill="currentColor" />}
                      {timerRunning ? "Pause" : "Start"}
                    </Button>
                    <Button type="button" variant="outline" aria-label="Reset timer" onClick={resetTimer}>
                      <RotateCcw aria-hidden="true" /> Reset
                    </Button>
                  </div>
                  <p className="timer-hint">{Math.floor(activeMode.focusSeconds / 60)} minutes to focus · {Math.floor(activeMode.breakSeconds / 60)} minutes to rest</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="highlighter">
              <div className="study-panel">
                <div className="section-heading">
                  <div>
                    <h3>PDF highlighter</h3>
                    <p>Big ideas, made easy to spot.</p>
                  </div>
                  <span className="progress-copy"><Highlighter aria-hidden="true" size={15} /> Key sentences marked</span>
                </div>
                <div className="highlighter-layout">
                  <div className="pdf-heading"><FileText aria-hidden="true" size={17} /> {pdfHeading}</div>
                  {highlightSummary.bullets.length > 0 ? (
                    <ul className="key-points" aria-label="Quick points">
                      {highlightSummary.bullets.map((bullet, index) => <li key={`${index}-${bullet}`}>{bullet}</li>)}
                    </ul>
                  ) : (
                    <p className="timer-hint">Add some notes above or upload a PDF to see its key points.</p>
                  )}
                  <div className="pdf-text">
                    {highlightSummary.sentences.length > 0 ? highlightSummary.sentences.map((sentence, index) => (
                      <p key={`${index}-${sentence}`}>
                        {highlightSummary.highlightedSentences.includes(sentence)
                          ? <mark>{sentence}</mark>
                          : sentence}
                      </p>
                    )) : <p>Your notes will show up here.</p>}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </section>
      </main>
    </div>
  );
}