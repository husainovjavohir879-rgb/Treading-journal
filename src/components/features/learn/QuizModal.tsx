"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  Heart,
  HeartCrack,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import type { LessonNode } from "@/types/lesson";
import type { BadgeId } from "@/types/user";
import { useTranslation } from "@/i18n";
import { useGameState } from "@/components/layout/GameStateProvider";
import { CandlestickSVG } from "./CandlestickSVG";
import { FeedbackCard } from "@/components/features/ai-tutor/AITutorDrawer";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";

interface QuizModalProps {
  lesson: LessonNode | null;
  onClose: () => void;
}

export function QuizModal({ lesson, onClose }: QuizModalProps) {
  const { lt, t } = useTranslation();
  const { gameState, loseHeart, refillHearts, completeLesson } = useGameState();

  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [practiceMode, setPracticeMode] = useState(false);
  const [showAiTutor, setShowAiTutor] = useState(false);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [newBadges, setNewBadges] = useState<BadgeId[]>([]);

  useEffect(() => {
    if (lesson) {
      setQuestionIdx(0);
      setSelectedOptionId(null);
      setIsSubmitted(false);
      setCorrectCount(0);
      setPracticeMode(false);
      setShowAiTutor(false);
      setFinished(false);
      setEarnedXp(0);
      setNewBadges([]);
    }
  }, [lesson]);

  if (!lesson) return null;

  const questions = lesson.questions;
  const currentQuestion = questions[questionIdx];
  const progressPercent = finished
    ? 100
    : Math.round(((questionIdx + (isSubmitted ? 1 : 0)) / questions.length) * 100);

  const isCorrect = isSubmitted && selectedOptionId === currentQuestion?.correctOptionId;
  const isWrong = isSubmitted && selectedOptionId !== currentQuestion?.correctOptionId;
  const outOfHearts = gameState.hearts <= 0 && !practiceMode && !finished;

  const handleSelectAndSubmit = (optionId: string) => {
    if (isSubmitted || outOfHearts || !currentQuestion) return;
    setSelectedOptionId(optionId);
    setIsSubmitted(true);
    setShowAiTutor(false);

    if (optionId === currentQuestion.correctOptionId) {
      setCorrectCount((prev) => prev + 1);
    } else if (!practiceMode) {
      loseHeart();
    }
  };

  const handleNext = () => {
    if (questionIdx + 1 < questions.length) {
      setQuestionIdx((prev) => prev + 1);
      setSelectedOptionId(null);
      setIsSubmitted(false);
      setShowAiTutor(false);
    } else {
      const finalCorrect = correctCount;
      const accuracyRatio = finalCorrect / Math.max(1, questions.length);
      const calculatedXp = Math.max(
        15,
        Math.round(lesson.xpReward * (0.4 + 0.6 * accuracyRatio))
      );
      const alreadyDone = gameState.completedLessonIds.includes(lesson.id);
      const displayXp = alreadyDone ? Math.round(calculatedXp * 0.35) : calculatedXp;

      const { newlyUnlockedBadges } = completeLesson(
        lesson.id,
        calculatedXp,
        finalCorrect,
        questions.length
      );
      setEarnedXp(displayXp);
      setNewBadges(newlyUnlockedBadges);
      setFinished(true);
    }
  };

  const selectedOptionLabel = currentQuestion?.options.find(
    (o) => o.id === selectedOptionId
  )?.label;
  const correctOptionLabel = currentQuestion?.options.find(
    (o) => o.id === currentQuestion.correctOptionId
  )?.label;

  return (
    <Modal isOpen={Boolean(lesson)} onClose={onClose} maxWidth="xl" hideHeader>
      {/* Top Quiz Bar */}
      <div className="flex items-center gap-3 mb-5">
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          aria-label={t.common.close}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1">
          <ProgressBar value={progressPercent} color="emerald" height="md" />
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs font-bold shrink-0">
          <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
          <span>{practiceMode ? "∞" : `${gameState.hearts}/${gameState.maxHearts}`}</span>
        </div>
      </div>

      {/* Out of Hearts Screen */}
      {outOfHearts ? (
        <div className="py-6 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
            <HeartCrack className="w-8 h-8 text-rose-400" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="text-xl font-bold text-white">{t.learn.heartsEmptyTitle}</h3>
            <p className="text-sm text-slate-400">{t.learn.heartsEmptyDesc}</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button variant="emerald" onClick={refillHearts}>
              <Heart className="w-4 h-4 fill-slate-950" />
              {t.learn.refillHearts}
            </Button>
            <Button variant="secondary" onClick={() => setPracticeMode(true)}>
              {t.learn.practiceMode}
            </Button>
          </div>
        </div>
      ) : finished ? (
        /* Lesson Complete Celebration */
        <div className="py-5 text-center space-y-6 animate-slide-up">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-amber-400/20 to-emerald-500/20 border border-amber-400/40 flex items-center justify-center shadow-lg shadow-amber-500/10 animate-float-slow">
            <Trophy className="w-10 h-10 text-amber-400" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-2xl font-extrabold text-white">{t.learn.lessonCompleteTitle}</h3>
            <p className="text-sm text-slate-400">{t.learn.lessonCompleteDesc}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3.5">
              <div className="text-xs text-emerald-300 font-semibold">{t.learn.xpEarned}</div>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1 flex items-center justify-center gap-1">
                <Sparkles className="w-5 h-5" />+{earnedXp}
              </div>
            </div>
            <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/30 p-3.5">
              <div className="text-xs text-cyan-300 font-semibold">{t.learn.accuracy}</div>
              <div className="text-2xl font-extrabold text-cyan-300 mt-1">
                {Math.round((correctCount / Math.max(1, questions.length)) * 100)}%
              </div>
            </div>
          </div>

          {newBadges.length > 0 && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 max-w-md mx-auto space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center justify-center gap-1.5">
                <Award className="w-4 h-4" />
                {t.learn.newBadges}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {newBadges.map((bId) => (
                  <Badge key={bId} variant="amber">
                    {t.badges[bId].name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <Button variant="primary" size="lg" onClick={onClose} className="min-w-52">
            {t.learn.backToTree}
          </Button>
        </div>
      ) : currentQuestion ? (
        /* Active Quiz Question */
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="cyan">
              {lt(lesson.title)} • {t.learn.questionProgress} {questionIdx + 1}/{questions.length}
            </Badge>
            {currentQuestion.patternTag && (
              <Badge variant="slate">{currentQuestion.patternTag}</Badge>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
            {lt(currentQuestion.prompt)}
          </h3>

          {/* Interactive Candlestick Chart */}
          {currentQuestion.candles && (
            <CandlestickSVG
              candles={currentQuestion.candles}
              revealCandles={currentQuestion.revealCandles}
              showReveal={isSubmitted}
              supportLevel={currentQuestion.supportLevel}
              resistanceLevel={currentQuestion.resistanceLevel}
            />
          )}

          {/* Answer Options */}
          {currentQuestion.type === "predict_move" ? (
            <div className="grid grid-cols-2 gap-3 pt-1">
              {currentQuestion.options.map((opt) => {
                const isUp = opt.id === "up";
                const isChosen = selectedOptionId === opt.id;
                const isCorrectOpt = currentQuestion.correctOptionId === opt.id;

                let style = isUp
                  ? "border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300"
                  : "border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300";

                if (isSubmitted) {
                  if (isCorrectOpt) {
                    style = "border-emerald-400 bg-emerald-500/25 text-emerald-200 ring-2 ring-emerald-400/50";
                  } else if (isChosen) {
                    style = "border-rose-400 bg-rose-500/25 text-rose-200 ring-2 ring-rose-400/50";
                  } else {
                    style = "border-slate-800 bg-slate-900/50 text-slate-500 opacity-60";
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => handleSelectAndSubmit(opt.id)}
                    className={`flex items-center justify-center gap-2.5 py-4 px-4 rounded-2xl border font-bold text-sm sm:text-base transition-all cursor-pointer disabled:cursor-default ${style}`}
                  >
                    {isUp ? (
                      <TrendingUp className="w-5 h-5" />
                    ) : (
                      <TrendingDown className="w-5 h-5" />
                    )}
                    <span>{lt(opt.label)}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5 pt-1">
              {currentQuestion.options.map((opt, idx) => {
                const isChosen = selectedOptionId === opt.id;
                const isCorrectOpt = currentQuestion.correctOptionId === opt.id;

                let style =
                  "border-slate-800 bg-slate-950/70 hover:border-cyan-500/50 hover:bg-slate-800/60 text-slate-200";
                if (isSubmitted) {
                  if (isCorrectOpt) {
                    style = "border-emerald-400 bg-emerald-500/15 text-emerald-200";
                  } else if (isChosen) {
                    style = "border-rose-400 bg-rose-500/15 text-rose-200";
                  } else {
                    style = "border-slate-800/70 bg-slate-950/40 text-slate-500";
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => handleSelectAndSubmit(opt.id)}
                    className={`w-full flex items-center gap-3 text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-800 text-xs font-bold flex items-center justify-center shrink-0 text-slate-300">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{lt(opt.label)}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Instant Feedback & AI Tutor Trigger */}
          {isSubmitted && (
            <div className="space-y-3 pt-2 animate-slide-up">
              <div
                className={`rounded-2xl p-4 border space-y-2 ${
                  isCorrect
                    ? "bg-emerald-500/10 border-emerald-500/35"
                    : "bg-rose-500/10 border-rose-500/35"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span className="text-emerald-300">{t.learn.correctAnswer}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-rose-400" />
                        <span className="text-rose-300">{t.learn.wrongAnswer}</span>
                      </>
                    )}
                  </div>

                  {currentQuestion.revealCandles && (
                    <span className="text-[11px] font-medium text-cyan-300">
                      {t.learn.revealedCandlesNote}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {lt(currentQuestion.explanation)}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  {!showAiTutor ? (
                    <Button
                      variant={isWrong ? "amber" : "secondary"}
                      size="sm"
                      onClick={() => setShowAiTutor(true)}
                    >
                      <Bot className="w-4 h-4" />
                      {isWrong ? t.learn.explainWrongBtn : t.learn.askAiBtn}
                    </Button>
                  ) : (
                    <div />
                  )}

                  <Button variant="primary" size="sm" onClick={handleNext}>
                    {t.common.continue}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {showAiTutor && (
                <FeedbackCard
                  mode="quiz"
                  onClose={() => setShowAiTutor(false)}
                  quizContext={{
                    questionPrompt: lt(currentQuestion.prompt),
                    userAnswer: selectedOptionLabel ? lt(selectedOptionLabel) : "",
                    correctAnswer: correctOptionLabel ? lt(correctOptionLabel) : "",
                    explanation: lt(currentQuestion.explanation),
                    patternTag: currentQuestion.patternTag,
                  }}
                />
              )}
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
}
