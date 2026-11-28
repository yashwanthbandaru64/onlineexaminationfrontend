import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { examApi } from '../api/examApi';
import { extractErrorMessage } from '../api/http';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

const EMPTY_QUESTION = {
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctOption: 'A',
  marks: 5,
};

export default function AdminExamDetailPage() {
  const { examId } = useParams();
  const { showToast } = useToast();

  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [questionForm, setQuestionForm] = useState(EMPTY_QUESTION);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadExam = async () => {
    setLoading(true);
    try {
      const data = await examApi.getExamWithAnswersById(examId);
      setExam(data);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load exam details'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExam();
  }, [examId]);

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...questionForm,
        marks: Number(questionForm.marks),
      };
      if (editingId) {
        await examApi.updateQuestion(editingId, payload);
        showToast('Question updated and total marks recalculated.', 'success');
      } else {
        await examApi.addQuestion(examId, payload);
        showToast('Question added and total marks recalculated.', 'success');
      }
      setQuestionForm(EMPTY_QUESTION);
      setEditingId(null);
      await loadExam();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to save question'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (q) => {
    setEditingId(q.questionId);
    setQuestionForm({
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctOption: q.correctOption || 'A',
      marks: q.marks,
    });
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!window.confirm(`Delete Question #${questionId}?`)) return;
    try {
      await examApi.deleteQuestion(questionId);
      showToast('Question deleted and total marks updated.', 'success');
      await loadExam();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete question'), 'error');
    }
  };

  const handleToggleActive = async () => {
    if (!exam) return;
    const nextStatus = exam.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await examApi.updateExam(exam.examId, {
        title: exam.title,
        description: exam.description,
        duration: exam.duration,
        status: nextStatus,
      });
      showToast(`Exam status changed to ${nextStatus}.`, 'success');
      await loadExam();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Status update failed'), 'error');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="card empty-state">Loading question bank...</div>
      </div>
    );
  }

  if (!exam) return null;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <Link to="/admin/exams" className="back-link">
            <ArrowLeft size={16} /> Back to Exams
          </Link>
          <h1>
            {exam.title} <StatusBadge value={exam.status} />
          </h1>
          <p className="muted">
            Duration: {exam.duration} mins · Auto-Calculated Total Marks:{' '}
            <strong>{exam.totalMarks}</strong> · Questions: {exam.questions?.length ?? 0}
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={handleToggleActive}>
          {exam.status === 'ACTIVE' ? 'Deactivate Exam' : 'Activate Exam'}
        </button>
      </div>

      <form className="card form-stack" onSubmit={handleSaveQuestion}>
        <h3>{editingId ? `Edit Question #${editingId}` : 'Add New Question'}</h3>

        <label className="field">
          <span>Question Text</span>
          <textarea
            rows={2}
            required
            placeholder="What is the size of an int in Java?"
            value={questionForm.questionText}
            onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
          />
        </label>

        <div className="form-grid">
          <label className="field">
            <span>Option A</span>
            <input
              type="text"
              required
              value={questionForm.optionA}
              onChange={(e) => setQuestionForm({ ...questionForm, optionA: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Option B</span>
            <input
              type="text"
              required
              value={questionForm.optionB}
              onChange={(e) => setQuestionForm({ ...questionForm, optionB: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Option C</span>
            <input
              type="text"
              required
              value={questionForm.optionC}
              onChange={(e) => setQuestionForm({ ...questionForm, optionC: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Option D</span>
            <input
              type="text"
              required
              value={questionForm.optionD}
              onChange={(e) => setQuestionForm({ ...questionForm, optionD: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Correct Option</span>
            <select
              value={questionForm.correctOption}
              onChange={(e) =>
                setQuestionForm({ ...questionForm, correctOption: e.target.value })
              }
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </label>
          <label className="field">
            <span>Marks</span>
            <input
              type="number"
              min={0.5}
              step="0.5"
              required
              value={questionForm.marks}
              onChange={(e) => setQuestionForm({ ...questionForm, marks: e.target.value })}
            />
          </label>
        </div>

        <div className="row-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {editingId ? <Save size={16} /> : <Plus size={16} />}
            <span>{saving ? 'Saving...' : editingId ? 'Update Question' : 'Add Question'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setEditingId(null);
                setQuestionForm(EMPTY_QUESTION);
              }}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="question-list">
        {(exam.questions || []).map((q, index) => (
          <div key={q.questionId} className="card question-item">
            <div className="question-item__top">
              <strong>
                Q{index + 1}. {q.questionText}
              </strong>
              <span className="badge badge--info">{q.marks} Marks</span>
            </div>
            <div className="question-item__options">
              {['A', 'B', 'C', 'D'].map((opt) => (
                <div
                  key={opt}
                  className={`opt-chip ${q.correctOption === opt ? 'opt-chip--correct' : ''}`}
                >
                  <strong>{opt}:</strong> {q[`option${opt}`]}
                </div>
              ))}
            </div>
            <div className="row-actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => startEdit(q)}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => handleDeleteQuestion(q.questionId)}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
