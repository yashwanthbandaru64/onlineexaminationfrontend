const STATUS_VARIANTS = {
  ACTIVE: 'success',
  EVALUATED: 'success',
  PASS: 'success',
  ADMIN: 'success',
  SUBMITTED: 'info',
  USER: 'info',
  DRAFT: 'warning',
  INACTIVE: 'neutral',
  COMPLETED: 'neutral',
  CANCELLED: 'danger',
  FAIL: 'danger',
};

export default function StatusBadge({ value }) {
  const key = String(value || 'UNKNOWN').toUpperCase();
  const variant = STATUS_VARIANTS[key] || 'neutral';
  return <span className={`badge badge--${variant}`}>{key}</span>;
}
