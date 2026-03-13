import './Alerts.css';

export default function AlertPanel({ alerts }) {
  if (alerts.length === 0) return null;

  const highAlerts = alerts.filter(a => a.severity === 'high');
  const mediumAlerts = alerts.filter(a => a.severity === 'medium');

  return (
    <div className="alert-panel">
      <div className="alert-panel-header">
        <h3>Alertas de Asignación ({alerts.length})</h3>
      </div>
      <div className="alert-list">
        {highAlerts.length > 0 && (
          <div className="alert-group">
            <div className="alert-group-label high">Alta prioridad</div>
            {highAlerts.map((alert, i) => (
              <div key={`high-${i}`} className="alert-item high">
                <span className="alert-icon">{alert.icon}</span>
                <div className="alert-content">
                  <div className="alert-message">{alert.message}</div>
                  <div className="alert-details">{alert.details}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {mediumAlerts.length > 0 && (
          <div className="alert-group">
            <div className="alert-group-label medium">Atención</div>
            {mediumAlerts.map((alert, i) => (
              <div key={`med-${i}`} className="alert-item medium">
                <span className="alert-icon">{alert.icon}</span>
                <div className="alert-content">
                  <div className="alert-message">{alert.message}</div>
                  <div className="alert-details">{alert.details}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
