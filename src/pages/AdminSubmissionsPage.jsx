import { useEffect, useMemo, useState } from 'react';
import { Play, RefreshCw, Trash2 } from 'lucide-react';
import { submissionApi } from '../api/submissionApi';
import { evaluationApi } from '../api/evaluationApi';
import { examApi } from '../api/examApi';
import { extractErrorMessage } from '../api/http';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function AdminSubmissionsPage() {
  const { showToast } = useToast();

  const [submissions, setSubmissions] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [exams, setExams] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [gradingId, setGradingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subs, evals, allExams] = await Promise.all([
        submissionApi.getAllSubmissions(),
        evaluationApi.getAllEvaluations().catch(() => []),
        examApi.getAllExams().catch(() => []),
      ]);
      setSubmissions(Array.isArray(subs) ? subs : []);
      setEvaluations(Array.isArray(evals) ? evals : []);
      setExams(Array.isArray(allExams) ? allExams : []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load submissions'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const examMap = useMemo(() => {
    const map = new Map();
    exams.forEach((e) => map.set(e.examId, e.title));
    return map;
  }, [exams]);

  const evalMap = useMemo(() => {
    const map = new Map();
    evaluations.forEach((ev) => map.set(ev.submissionId, ev));
    return map;
  }, [evaluations]);

  const filtered = useMemo(() => {
    if (statusFilter === 'ALL') return submissions;
    return submissions.filter((s) => s.status === statusFilter);
  }, [submissions, statusFilter]);

  const handleEvaluate = async (submissionId) => {
    setGradingId(submissionId);
    try {
      const res = await evaluationApi.evaluateSubmission(submissionId);
      showToast(
        `Evaluated submission #${submissionId}: ${res.score}/${res.totalMarks} (${res.resultStatus})`,
        'success'
      );
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Evaluation failed'), 'error');
    } finally {
      setGradingId(null);
    }
  };

  const handleDelete = async (submissionId) => {
    if (!window.confirm(`Delete submission #${submissionId}?`)) return;
    try {
      await submissionApi.deleteSubmission(submissionId);
      showToast('Submission deleted.', 'success');
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Delete failed'), 'error');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Submissions &amp; Automatic Evaluation</h1>
          <p className="muted">Inspect student submissions and trigger or review automated grades.</p>
        </div>
        <div className="row-actions">
          <select
            className="inline-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="EVALUATED">EVALUATED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
          <button type="button" className="btn btn--secondary" onClick={loadData} disabled={loading}>
            <RefreshCw size={16} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card empty-state">Loading submissions...</div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state">No submissions match the selected filter.</div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Submission</th>
                <th>Student ID</th>
                <th>Exam</th>
                <th>Status</th>
                <th>Score</th>
                <th>%</th>
                <th>Outcome</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sub) => {
                const ev = evalMap.get(sub.submissionId);
                return (
                  <tr key={sub.submissionId}>
                    <td>#{sub.submissionId}</td>
                    <td>Student #{sub.studentId}</td>
                    <td>{examMap.get(sub.examId) || `Exam #${sub.examId}`}</td>
                    <td>
                      <StatusBadge value={sub.status} />
                    </td>
                    <td>{ev ? `${ev.score} / ${ev.totalMarks ?? '—'}` : '—'}</td>
                    <td>{ev?.percentage != null ? `${ev.percentage}%` : '—'}</td>
                    <td>{ev ? <StatusBadge value={ev.resultStatus} /> : '—'}</td>
                    <td>
                      <div className="row-actions">
                        {!ev && sub.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            disabled={gradingId === sub.submissionId}
                            onClick={() => handleEvaluate(sub.submissionId)}
                          >
                            <Play size={14} />
                            <span>
                              {gradingId === sub.submissionId ? 'Grading...' : 'Evaluate'}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => handleDelete(sub.submissionId)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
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
