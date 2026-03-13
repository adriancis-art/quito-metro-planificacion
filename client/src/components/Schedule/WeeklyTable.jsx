import { useMemo } from 'react';
import './Schedule.css';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function WeeklyTable({ actionItems, weekStart, personnel, onAssign }) {
  const weekDates = useMemo(() => {
    const start = new Date(weekStart);
    return DAYS.map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d.toISOString().split('T')[0];
    });
  }, [weekStart]);

  const getOrdersForPersonDay = (personId, dayIndex) => {
    const dayDate = new Date(weekDates[dayIndex]);
    return actionItems.filter(wo => {
      if (!wo.assignedPersonnel.includes(personId)) return false;
      const start = new Date(wo.startDate);
      const end = new Date(wo.endDate);
      return dayDate >= start && dayDate <= end;
    });
  };

  const unassigned = actionItems.filter(wo => wo.assignedPersonnel.length === 0);

  return (
    <div className="weekly-table-view">
      <div className="table-container">
        <table className="schedule-table">
          <thead>
            <tr>
              <th className="col-person">Personal</th>
              {DAYS.map((day, i) => (
                <th key={day}>
                  <div>{day}</div>
                  <div className="th-date">{weekDates[i]}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {personnel.map(person => (
              <tr key={person.id}>
                <td className="col-person">
                  <div className="person-name">{person.name}</div>
                  <div className="person-meta">{person.role}</div>
                </td>
                {DAYS.map((_, di) => {
                  const orders = getOrdersForPersonDay(person.id, di);
                  return (
                    <td key={di} className={orders.length > 0 ? 'has-tasks' : ''}>
                      {orders.map(wo => (
                        <div key={wo.id} className="table-task">
                          <span className="table-task-iot">IOT-{wo.iotNumber}</span>
                          <span className="table-task-time">{wo.startTime}-{wo.endTime}</span>
                          <span className="table-task-station">{wo.station}</span>
                        </div>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {unassigned.length > 0 && (
        <div className="unassigned-section">
          <h3>Órdenes sin asignar ({unassigned.length})</h3>
          <div className="unassigned-list">
            {unassigned.map(wo => (
              <div key={wo.id} className="unassigned-item">
                <div className="unassigned-info">
                  <span className="task-iot">IOT-{wo.iotNumber}</span>
                  <span>{wo.station}</span>
                  <span className="task-time">{wo.startTime}-{wo.endTime}</span>
                  <span>{wo.startDate} al {wo.endDate}</span>
                </div>
                <select
                  className="assign-select"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      onAssign(wo.id, [e.target.value]);
                    }
                  }}
                >
                  <option value="">Asignar a...</option>
                  {personnel.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
