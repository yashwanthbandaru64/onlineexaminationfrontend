import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, Clock, PlayCircle, RefreshCw } from 'lucide-react';
import { examApi } from '../api/examApi';
import { submissionApi } from '../api/submissionApi';
import { evaluationApi } from '../api/evaluationApi';
import { extractErrorMessage } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [activeExams, studentSubs, studentEvals] = await Promise.all([
        examApi.getExamsByStatus('ACTIVE'),
        submissionApi.getSubmissionsByStudent(user.id).catch(() => []),
        evaluationApi.getEvaluationsByStudentId(user.id).catch(() => []),
      ]);
      setExams(Array.isArray(activeExams) ? activeExams : []);
      setSubmissions(Array.isArray(studentSubs) ? studentSubs : []);
      setEvaluations(Array.isArray(studentEvals) ? studentEvals : []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load exams'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const submissionByExamId = useMemo(() => {
    const map = new Map();
    submissions.forEach((s) => map.set(s.examId, s));
    return map;
  }, [submissions]);

  const evalBySubmissionId = useMemo(() => {
    const map = new Map();
    evaluations.forEach((ev) => map.set(ev.submissionId, ev));
    return map;
  }, [evaluations]);

  const stats = useMemo(() => {
    const passed = evaluations.filter((e) => e.resultStatus === 'PASS').length;
    const avgPct =
      evaluations.length > 0
        ? (
            evaluations.reduce((acc, e) => acc + (e.percentage || 0), 0) / evaluations.length
          ).toFixed(1)
        : '—';
    return {
      activeCount: exams.length,
      submittedCount: submissions.length,
      passedCount: passed,
      avgPercentage: avgPct === '—' ? '—' : `${avgPct}%`,
    };
  }, [exams, submissions, evaluations]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.name}</h1>
          <p className="muted">Choose an active exam below to begin your assessment.</p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={loadData} disabled={loading}>
          <RefreshCw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card__label">Active Exams</div>
          <div className="stat-card__value">{stats.activeCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Attempted</div>
          <div className="stat-card__value">{stats.submittedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Passed</div>
          <div className="stat-card__value">{stats.passedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Average Score</div>
          <div className="stat-card__value">{stats.avgPercentage}</div>
        </div>
      </div>

      {loading ? (
        <div className="card empty-state">Loading available examinations...</div>
      ) : exams.length === 0 ? (
        <div className="card empty-state">
          <BookOpen size={36} className="muted" />
          <h3>No Active Exams Right Now</h3>
          <p className="muted">Check back later once an administrator activates an exam.</p>
        </div>
      ) : (
        <div className="exam-grid">
          {exams.map((exam) => {
            const sub = submissionByExamId.get(exam.examId);
            const ev = sub ? evalBySubmissionId.get(sub.submissionId) : null;
            const questionCount = exam.questions?.length ?? 0;

            return (
              <article key={exam.examId} className="card exam-card">
                <div className="exam-card__top">
                  <StatusBadge value={exam.status} />
                  <span className="muted small">{questionCount} Questions</span>
                </div>

                <h3>{exam.title}</h3>
                <p className="exam-card__desc">{exam.description || 'No description provided.'}</p>

                <div className="exam-card__meta">
                  <span>
                    <Clock size={15} /> {exam.duration} mins
                  </span>
                  <span>
                    <Award size={15} /> {exam.totalMarks} marks
                  </span>
                </div>

                <div className="exam-card__actions">
                  {sub ? (
                    <Link to="/results" className="btn btn--secondary btn--full">
                      {ev
                        ? `Completed (${ev.score}/${ev.totalMarks} · ${ev.resultStatus})`
                        : `Submitted (${sub.status}) — View Results`}
                    </Link>
                  ) : (
                    <Link to={`/exam/${exam.examId}`} className="btn btn--primary btn--full">
                      <PlayCircle size={17} />
                      <span>Start Exam</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
