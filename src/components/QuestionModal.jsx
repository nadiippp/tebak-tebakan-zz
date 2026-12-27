import React, { useEffect, useState, useRef, useCallback } from 'react';
import { SoundFX } from '../utils/audio';
import { Confetti } from '../utils/confetti';
import { formatRupiah, tileToAmount } from '../utils/format';
import { IconCheck, IconClose, getInitials } from './Icons';

const LETTERS = ['A', 'B', 'C', 'D'];
const COLOR_CLASSES = ['opt-a', 'opt-b', 'opt-c', 'opt-d'];
const AUTO_MOVE_DELAY_MS = 1800;

export default function QuestionModal({
  isOpen,
  player,
  question,
  timerSeconds,
  remoteAnswerCommand,
  onAnswerResolved,
  onMovePawn,
}) {
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [timeLeftPct, setTimeLeftPct] = useState(100);
  const [secsLeft, setSecsLeft] = useState(timerSeconds);
  const answeredRef = useRef(false);
  const lastSecRef = useRef(timerSeconds);
  const autoMoveTimerRef = useRef(null);
  const onAnswerResolvedRef = useRef(onAnswerResolved);
  const onMovePawnRef = useRef(onMovePawn);

  onAnswerResolvedRef.current = onAnswerResolved;
  onMovePawnRef.current = onMovePawn;

  const handleSelect = useCallback(
    (idx) => {
      if (answeredRef.current || !question) return;
      answeredRef.current = true;
      setSelectedIdx(idx);

      const isCorrect = idx === question.correctIndex;
      if (isCorrect) {
        SoundFX.correct();
        Confetti.burst(40, 0.55);
      } else {
        SoundFX.wrong();
      }
      onAnswerResolvedRef.current(isCorrect, idx);

      if (autoMoveTimerRef.current) clearTimeout(autoMoveTimerRef.current);
      autoMoveTimerRef.current = setTimeout(() => {
        onMovePawnRef.current(isCorrect);
      }, AUTO_MOVE_DELAY_MS);
    },
    [question]
  );

  // Trigger answer when the active remote player taps an option on their phone
  useEffect(() => {
    if (!isOpen || !remoteAnswerCommand) return;
    handleSelect(remoteAnswerCommand.idx);
  }, [isOpen, remoteAnswerCommand, handleSelect]);

  useEffect(() => {
    return () => {
      if (autoMoveTimerRef.current) {
        clearTimeout(autoMoveTimerRef.current);
        autoMoveTimerRef.current = null;
      }
    };
  }, [isOpen, question]);

  useEffect(() => {
    if (!isOpen || !question) return;
    answeredRef.current = false;
    setSelectedIdx(null);
    setTimeLeftPct(100);
    setSecsLeft(timerSeconds);
    lastSecRef.current = timerSeconds;

    if (!timerSeconds || timerSeconds <= 0) return;

    const startTime = Date.now();
    const totalMs = timerSeconds * 1000;

    const interval = setInterval(() => {
      if (answeredRef.current) {
        clearInterval(interval);
        return;
      }
      const elapsed = Date.now() - startTime;
      const leftMs = Math.max(0, totalMs - elapsed);
      const pct = (leftMs / totalMs) * 100;
      const s = Math.ceil(leftMs / 1000);

      setTimeLeftPct(pct);
      setSecsLeft(s);

      if (s <= 5 && s !== lastSecRef.current && s > 0) {
        SoundFX.tick();
      }
      lastSecRef.current = s;

      if (leftMs <= 0) {
        clearInterval(interval);
        handleSelect(-1);
      }
    }, 80);

    return () => clearInterval(interval);
  }, [isOpen, question, timerSeconds, handleSelect]);

  useEffect(() => {
    if (!isOpen || !question) return;
    const onKeyDown = (e) => {
      if (answeredRef.current) return;
      const keyMap = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
      const idx = keyMap[e.key.toLowerCase()];
      if (idx !== undefined) handleSelect(idx);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, question, handleSelect]);

  if (!isOpen || !question || !player) return null;

  const isAnswered = selectedIdx !== null;
  const isCorrect = selectedIdx === question.correctIndex;
  const isTimeout = selectedIdx === -1;
  const steps = question.weight.steps;
  const stepRupiah = formatRupiah(tileToAmount(steps));

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="question-text">
      <div className="modal-card modal-question-card">
        <div className="question-topbar">
          <div className="question-player-chip">
            <span className="token-disc-sm" style={{ backgroundColor: player.color }}>
              {getInitials(player.name)}
            </span>
            <strong>{player.name}</strong>
          </div>
          <div className="question-badges">
            <span className="status-chip">
              {question.category === 'math' ? 'Matematika' : 'Umum'}
            </span>
            <span className="status-chip status-chip-weight" data-level={question.weight.key}>
              {question.weight.label} (+-{stepRupiah})
            </span>
          </div>
        </div>

        {timerSeconds > 0 && (
          <div className="q-timer-wrap" aria-label={`Sisa waktu ${secsLeft} detik`}>
            <div className="q-timer-track">
              <div
                className={`q-timer-bar${
                  secsLeft <= 5 ? ' timer-danger' : secsLeft <= 10 ? ' timer-warn' : ''
                }`}
                style={{ width: `${timeLeftPct}%` }}
              />
            </div>
            <span className="q-timer-text">{secsLeft}d</span>
          </div>
        )}

        <div className="question-body">
          <span className="q-topic-tag">{question.topic}</span>
          <h2 id="question-text" className="question-text">
            {question.question}
          </h2>
        </div>

        <div className="question-options">
          {question.options.map((optText, idx) => {
            let stateClass = '';
            if (isAnswered) {
              if (idx === question.correctIndex) stateClass = ' opt-correct';
              else if (idx === selectedIdx && !isCorrect) stateClass = ' opt-wrong';
              else stateClass = ' opt-dim';
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                className={`option-answer-btn ${COLOR_CLASSES[idx]}${stateClass}`}
                onClick={() => handleSelect(idx)}
              >
                <span className="opt-letter">{LETTERS[idx]}</span>
                <span className="opt-text">{optText}</span>
                {isAnswered && idx === selectedIdx && (
                  <span className="opt-picked-tag">Dipilih {player.name}</span>
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`question-feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}
            role="status"
            aria-live="polite"
          >
            <div className="feedback-content">
              <span className="feedback-icon-mark" aria-hidden="true">
                {isCorrect ? <IconCheck /> : <IconClose />}
              </span>
              <div>
                <strong>
                  {isCorrect
                    ? `Benar. ${player.name} maju +${steps} (+${stepRupiah}).`
                    : isTimeout
                    ? `Waktu habis. ${player.name} mundur -${steps} (-${stepRupiah}).`
                    : `Kurang tepat. ${player.name} mundur -${steps} (-${stepRupiah}).`}
                </strong>
                <p>
                  {isCorrect
                    ? question.info
                    : `Jawaban benar: ${question.options[question.correctIndex]}. ${question.info}`}
                </p>
              </div>
            </div>
            <span className="auto-move-label">Bidak bergerak otomatis...</span>
          </div>
        )}
      </div>
    </div>
  );
}
