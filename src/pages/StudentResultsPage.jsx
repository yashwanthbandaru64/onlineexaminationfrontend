import { useEffect, useMemo, useState } from 'react';
import { Award, Play, RefreshCw } from 'lucide-react';
import { submissionApi } from '../api/submissionApi';
import { evaluationApi } from '../api/evaluationApi';
import { examApi } from '../api/examApi';
import { extractErrorMessage } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function StudentResultsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [submissions, setSubmissions] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [evaluatingId, setEvaluatingId] = useState(null);

  const loadResults = async () => {
    setLoading(true);
    try {
      const [subs, evals, allExams] = await Promise.all([
        submissionApi.getSubmissionsByStudent(user.id),
        evaluationApi.getEvaluationsByStudentId(user.id).catch(() => []),
        examApi.getAllExams().catch(() => []),
      ]);
      setSubmissions(Array.isArray(subs) ? subs : []);
      setEvaluations(Array.isArray(evals) ? evals : []);
      setExams(Array.isArray(allExams) ? allExams : []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load results'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
  }, [user?.id]);

  const examTitleMap = useMemo(() => {
    const map = new Map();
    exams.forEach((e) => map.set(e.examId, e.title));
    return map;
  }, [exams]);

  const evalBySubId = useMemo(() => {
    const map = new Map();
    evaluations.forEach((ev) => map.set(ev.submissionId, ev));
    return map;
  }, [evaluations]);

  const handleEvaluateNow = async (submissionId) => {
    setEvaluatingId(submissionId);
    try {
      await evaluationApi.evaluateSubmission(submissionId);
      showToast('Automatic evaluation completed!', 'success');
      await loadResults();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Evaluation failed'), 'error');
    } finally {
      setEvaluatingId(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Exam Results</h1>
          <p className="muted">Track your submissions and automatically graded scores.</p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={loadResults} disabled={loading}>
          <RefreshCw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="card empty-state">Loading results...</div>
      ) : submissions.length === 0 ? (
        <div className="card empty-state">
          <Award size={36} className="muted" />
          <h3>No Submissions Yet</h3>
          <p className="muted">Take an active exam from your dashboard to see your results here.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Submission</th>
                <th>Exam</th>
                <th>Submitted At</th>
                <th>Status</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Result</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((sub) => {
                const ev = evalBySubId.get(sub.submissionId);
                return (
                  <tr key={sub.submissionId}>
                    <td>#{sub.submissionId}</td>
                    <td>{examTitleMap.get(sub.examId) || `Exam #${sub.examId}`}</td>
                    <td className="small muted">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : '—'}
                    </td>
                    <td>
                      <StatusBadge value={sub.status} />
                    </td>
                    <td>
                      {ev ? `${ev.score} / ${ev.totalMarks ?? '—'}` : 'Pending'}
                    </td>
                    <td>{ev?.percentage != null ? `${ev.percentage}%` : '—'}</td>
                    <td>{ev ? <StatusBadge value={ev.resultStatus} /> : '—'}</td>
                    <td>
                      {!ev && sub.status !== 'CANCELLED' ? (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          disabled={evaluatingId === sub.submissionId}
                          onClick={() => handleEvaluateNow(sub.submissionId)}
                        >
                          <Play size={14} />
                          <span>
                            {evaluatingId === sub.submissionId ? 'Grading...' : 'Evaluate Now'}
                          </span>
                        </button>
                      ) : (
                        <span className="muted small">
                          {ev ? `${ev.correctAnswers ?? 0}/${ev.totalQuestions ?? 0} correct` : '—'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
