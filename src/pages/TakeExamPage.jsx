import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Send } from 'lucide-react';
import { examApi } from '../api/examApi';
import { submissionApi } from '../api/submissionApi';
import { evaluationApi } from '../api/evaluationApi';
import { extractErrorMessage } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

const OPTIONS = [
  { key: 'A', field: 'optionA' },
  { key: 'B', field: 'optionB' },
  { key: 'C', field: 'optionC' },
  { key: 'D', field: 'optionD' },
];

export default function TakeExamPage() {
  const { examId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);

  const submittedRef = useRef(false);

  useEffect(() => {
    const loadExam = async () => {
      setLoading(true);
      try {
        const [data, studentSubs] = await Promise.all([
          examApi.getExamById(examId),
          submissionApi.getSubmissionsByStudent(user.id).catch(() => []),
        ]);
        const existingSub = (Array.isArray(studentSubs) ? studentSubs : []).find(
          (s) => String(s.examId) === String(examId)
        );
        if (existingSub) {
          showToast('You have already submitted this exam.', 'info');
          navigate('/results');
          return;
        }
        if (data.status !== 'ACTIVE') {
          showToast(`Exam is ${data.status} and cannot be attempted right now.`, 'error');
          navigate('/dashboard');
          return;
        }
        setExam(data);
        setSecondsLeft((data.duration || 10) * 60);
      } catch (err) {
        showToast(extractErrorMessage(err, 'Unable to load exam'), 'error');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadExam();
  }, [examId, navigate, showToast, user?.id]);

  const submitExam = useCallback(
    async (isAutoTimeout = false) => {
      if (submittedRef.current || !exam) return;
      submittedRef.current = true;
      setSubmitting(true);

      try {
        const questions = exam.questions || [];
        const questionAnswersPayload = {};
        questions.forEach((q) => {
          questionAnswersPayload[q.questionId] = answers[q.questionId] || '';
        });

        const submission = await submissionApi.createSubmission({
          examId: exam.examId,
          studentId: user.id,
          questionAnswers: questionAnswersPayload,
        });

        let evaluation = null;
        try {
          evaluation = await evaluationApi.getEvaluationBySubmissionId(submission.submissionId);
        } catch {
          try {
            evaluation = await evaluationApi.evaluateSubmission(submission.submissionId);
          } catch {
            // EvaluationService may be offline; submission still succeeded
          }
        }

        setResultSummary({ submission, evaluation });
        showToast(
          isAutoTimeout
            ? 'Time is up! Exam submitted automatically.'
            : 'Exam submitted and evaluated!',
          'success'
        );
      } catch (err) {
        submittedRef.current = false;
        showToast(extractErrorMessage(err, 'Submission failed'), 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [answers, exam, showToast, user?.id]
  );

  useEffect(() => {
    if (secondsLeft === null || resultSummary) return;
    if (secondsLeft <= 0) {
      submitExam(true);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, resultSummary, submitExam]);

  const formatTimer = (totalSec) => {
    const mins = Math.floor((totalSec || 0) / 60);
    const secs = (totalSec || 0) % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="page">
        <div className="card empty-state">Loading exam paper...</div>
      </div>
    );
  }

  if (!exam) return null;

  if (resultSummary) {
    const { submission, evaluation } = resultSummary;
    return (
      <div className="page">
        <div className="card result-summary">
          <CheckCircle2 size={44} className="text-success" />
          <h1>{exam.title} — Submitted!</h1>
          <p className="muted">Submission ID #{submission.submissionId}</p>

          {evaluation ? (
            <div className="result-summary__grid">
              <div className="stat-card">
                <div className="stat-card__label">Score</div>
                <div className="stat-card__value">
                  {evaluation.score} / {evaluation.totalMarks}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-card__label">Percentage</div>
                <div className="stat-card__value">{evaluation.percentage}%</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__label">Correct</div>
                <div className="stat-card__value">
                  {evaluation.correctAnswers} / {evaluation.totalQuestions}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-card__label">Outcome</div>
                <div className="stat-card__value">
                  <StatusBadge value={evaluation.resultStatus} />
                </div>
              </div>
            </div>
          ) : (
            <p className="muted">
              Your answers are saved (status: <StatusBadge value={submission.status} />). You can
              view or evaluate from My Results.
            </p>
          )}

          <div className="row-actions">
            <Link to="/results" className="btn btn--primary">
              Go to My Results
            </Link>
            <Link to="/dashboard" className="btn btn--secondary">
              Back to Exams
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const questions = exam.questions || [];
  const currentQuestion = questions[currentIdx];
  const answeredCount = questions.filter((q) => Boolean(answers[q.questionId])).length;

  return (
    <div className="page">
      <div className="exam-runner-header card">
        <div>
          <h2>{exam.title}</h2>
          <p className="muted small">
            Answered {answeredCount} of {questions.length} · Total Marks: {exam.totalMarks}
          </p>
        </div>
        <div className={`timer-pill ${secondsLeft <= 60 ? 'timer-pill--danger' : ''}`}>
          <Clock size={18} />
          <span>{formatTimer(secondsLeft)}</span>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="card empty-state">This exam has no questions configured.</div>
      ) : (
        <div className="exam-runner-layout">
          <section className="card question-panel">
            <div className="question-panel__header">
              <span className="badge badge--info">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="muted small">{currentQuestion.marks} Marks</span>
            </div>

            <h3 className="question-text">{currentQuestion.questionText}</h3>

            <div className="options-list">
              {OPTIONS.map(({ key, field }) => {
                const selected = answers[currentQuestion.questionId] === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`option-btn ${selected ? 'option-btn--selected' : ''}`}
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [currentQuestion.questionId]: key,
                      }))
                    }
                  >
                    <span className="option-btn__key">{key}</span>
                    <span>{currentQuestion[field]}</span>
                  </button>
                );
              })}
            </div>

            <div className="question-panel__footer">
              <button
                type="button"
                className="btn btn--secondary"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft size={16} />
                <span>Previous</span>
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                >
                  <span>Next</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={submitting}
                  onClick={() => submitExam(false)}
                >
                  <Send size={16} />
                  <span>{submitting ? 'Submitting...' : 'Submit Exam'}</span>
                </button>
              )}
            </div>
          </section>

          <aside className="card palette-panel">
            <h4>Question Palette</h4>
            <div className="palette-grid">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.questionId]);
                const isCurrent = idx === currentIdx;
                return (
                  <button
                    key={q.questionId}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`palette-btn ${isCurrent ? 'is-current' : ''} ${
                      isAnswered ? 'is-answered' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="btn btn--primary btn--full"
              disabled={submitting}
              onClick={() => submitExam(false)}
            >
              <Send size={16} />
              <span>{submitting ? 'Submitting...' : 'Finish & Submit'}</span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
