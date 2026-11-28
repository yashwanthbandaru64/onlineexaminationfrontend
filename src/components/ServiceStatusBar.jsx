import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { checkAllBackendServices } from '../api/healthApi';

const REFRESH_INTERVAL_MS = 30000;

export default function ServiceStatusBar() {
  const [services, setServices] = useState([]);
  const [checking, setChecking] = useState(true);
  const [lastChecked, setLastChecked] = useState(null);

  const runHealthCheck = useCallback(async () => {
    setChecking(true);
    try {
      const results = await checkAllBackendServices();
      setServices(results);
      setLastChecked(new Date());
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    runHealthCheck();
    const timer = setInterval(runHealthCheck, REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [runHealthCheck]);

  const totalCount = services.length || 4;
  const onlineCount = services.filter((s) => s.online).length;

  let summaryTone = 'checking';
  let summaryText = 'Checking backend services...';
  if (services.length > 0) {
    if (onlineCount === totalCount) {
      summaryTone = 'online';
      summaryText = `All Backend Services Online (${onlineCount}/${totalCount})`;
    } else if (onlineCount > 0) {
      summaryTone = 'degraded';
      summaryText = `Partial Backend Availability (${onlineCount}/${totalCount})`;
    } else {
      summaryTone = 'offline';
      summaryText = `Backend Services Offline (0/${totalCount})`;
    }
  }

  return (
    <div className={`status-bar status-bar--${summaryTone}`} role="status" aria-live="polite">
      <div className="status-bar__summary">
        <span className={`status-light status-light--${summaryTone}`} />
        <span className="status-bar__title">{summaryText}</span>
        {lastChecked && (
          <span className="status-bar__time">
            Checked {lastChecked.toLocaleTimeString()}
          </span>
        )}
      </div>

      <div className="status-bar__services">
        {services.map((svc) => (
          <span
            key={svc.key}
            className={`service-pill ${svc.online ? 'service-pill--up' : 'service-pill--down'}`}
            title={`${svc.label} Service — ${svc.online ? 'Online' : 'Offline'} (${svc.latencyMs}ms)`}
          >
            <span className={`status-dot ${svc.online ? 'status-dot--up' : 'status-dot--down'}`} />
            <span>{svc.label}</span>
          </span>
        ))}

        <button
          type="button"
          className="status-refresh-btn"
          onClick={runHealthCheck}
          disabled={checking}
          title="Recheck backend availability"
          aria-label="Recheck backend availability"
        >
          <RefreshCw size={14} className={checking ? 'spin' : ''} />
        </button>
      </div>
    </div>
  );
}
