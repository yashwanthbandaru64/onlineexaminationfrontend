import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { examApi } from '../api/examApi';
import { extractErrorMessage } from '../api/http';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function AdminExamsPage() {
  const { showToast } = useToast();

  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    duration: 30,
  });

  const loadExams = async () => {
    setLoading(true);
    try {
      const data = await examApi.getAllExams();
      setExams(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load exams'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await examApi.createExam({
        title: form.title.trim(),
        description: form.description.trim(),
        duration: Number(form.duration),
        status: 'DRAFT',
      });
      showToast(`Exam "${created.title}" created as DRAFT. Now add questions!`, 'success');
      setForm({ title: '', description: '', duration: 30 });
      await loadExams();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to create exam'), 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (exam, nextStatus) => {
    try {
      await examApi.updateExam(exam.examId, {
        title: exam.title,
        description: exam.description,
        duration: exam.duration,
        status: nextStatus,
      });
      showToast(`Exam #${exam.examId} status updated to ${nextStatus}`, 'success');
      await loadExams();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Unable to update status'), 'error');
    }
  };

  const handleDeleteExam = async (examId) => {
    if (!window.confirm(`Delete Exam #${examId} and all its questions?`)) return;
    try {
      await examApi.deleteExam(examId);
      showToast('Exam deleted.', 'success');
      await loadExams();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete exam'), 'error');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Manage Examinations</h1>
          <p className="muted">
            Create exams as DRAFT, add questions (total marks auto-calculate), then set to ACTIVE.
          </p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={loadExams} disabled={loading}>
          <RefreshCw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      <form className="card create-exam-form" onSubmit={handleCreateExam}>
        <h3>Create New Exam</h3>
        <div className="form-grid">
          <label className="field">
            <span>Exam Title</span>
            <input
              type="text"
              required
              placeholder="Core Java Assessment"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Duration (minutes)</span>
            <input
              type="number"
              min={1}
              required
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </label>
          <label className="field field--wide">
            <span>Description</span>
            <input
              type="text"
              placeholder="OOP, Collections, and Exception Handling"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
        </div>
        <div>
          <button type="submit" className="btn btn--primary" disabled={creating}>
            <Plus size={16} />
            <span>{creating ? 'Creating...' : 'Create Exam (DRAFT)'}</span>
          </button>
        </div>
      </form>

      {loading ? (
        <div className="card empty-state">Loading exams...</div>
      ) : exams.length === 0 ? (
        <div className="card empty-state">No exams found. Create your first exam above.</div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Duration</th>
                <th>Questions</th>
                <th>Total Marks</th>
                <th>Status</th>
                <th>Change Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam.examId}>
                  <td>#{exam.examId}</td>
                  <td>
                    <strong>{exam.title}</strong>
                    <div className="muted small">{exam.description}</div>
                  </td>
                  <td>{exam.duration} mins</td>
                  <td>{exam.questions?.length ?? 0}</td>
                  <td>{exam.totalMarks ?? 0}</td>
                  <td>
                    <StatusBadge value={exam.status} />
                  </td>
                  <td>
                    <select
                      className="inline-select"
                      value={exam.status}
                      onChange={(e) => handleStatusChange(exam, e.target.value)}
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </td>
                  <td>
                    <div className="row-actions">
                      <Link to={`/admin/exams/${exam.examId}`} className="btn btn--secondary btn--sm">
                        <Edit3 size={14} />
                        <span>Questions</span>
                      </Link>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => handleDeleteExam(exam.examId)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
