import { useMemo } from 'react';
import './Schedule.css';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function WeeklyCalendar({ actionItems, weekStart, personnel, onAssign }) {
  const weekDates = useMemo(() => {
    const start = new Date(weekStart);
    return DAYS.map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d.toISOString().split('T')[0];
    });
  }, [weekStart]);

  const ordersByDay = useMemo(() => {
    const map = {};
    DAYS.forEach((_, i) => { map[i] = []; });

    for (const wo of actionItems) {
      const start = new Date(wo.startDate);
      const end = new Date(wo.endDate);

      for (let i = 0; i < 7; i++) {
        const dayDate = new Date(weekDates[i]);
        if (dayDate >= start && dayDate <= end) {
          map[i].push(wo);
        }
      }
    }
    return map;
  }, [actionItems, weekDates]);

  const getPersonnelNames = (ids) => {
    return ids.map(id => personnel.find(p => p.id === id)?.name || '???').join(', ');
  };

  return (
    <div className="weekly-calendar">
      <div className="calendar-grid">
        {DAYS.map((day, i) => (
          <div key={day} className="calendar-day">
            <div className="day-header">
              <span className="day-name">{day}</span>
              <span className="day-date">{weekDates[i]}</span>
              <span className="day-count">{ordersByDay[i].length} tareas</span>
            </div>
            <div className="day-content">
              {ordersByDay[i].length === 0 ? (
                <div className="day-empty">Sin tareas</div>
              ) : (
                ordersByDay[i].map(wo => (
                  <div key={wo.id} className={`task-card priority-${wo.otNumber !== 'NA' ? 'high' : 'normal'}`}>
                    <div className="task-header">
                      <span className="task-iot">IOT-{wo.iotNumber}</span>
                      <span className="task-time">{wo.startTime}-{wo.endTime}</span>
                    </div>
                    <div className="task-station">{wo.station}</div>
                    <div className="task-desc">{wo.maintenanceDescription.substring(0, 80)}...</div>
                    <div className="task-category">{wo.category}</div>
                    <div className="task-personnel">
                      {wo.assignedPersonnel.length > 0 ? (
                        <span className="assigned">{getPersonnelNames(wo.assignedPersonnel)}</span>
                      ) : (
                        <span className="unassigned">Sin asignar</span>
                      )}
                      <select
                        className="assign-select"
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            const newIds = [...new Set([...wo.assignedPersonnel, e.target.value])];
                            onAssign(wo.id, newIds);
                          }
                        }}
                      >
                        <option value="">+ Asignar</option>
                        {personnel
                          .filter(p => !wo.assignedPersonnel.includes(p.id))
                          .map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))
                        }
                      </select>
                    </div>
                    {wo.assignedPersonnel.length > 0 && (
                      <div className="assigned-tags">
                        {wo.assignedPersonnel.map(pid => {
                          const p = personnel.find(pp => pp.id === pid);
                          return p ? (
                            <span key={pid} className="assigned-tag">
                              {p.name}
                              <button onClick={() => {
                                onAssign(wo.id, wo.assignedPersonnel.filter(id => id !== pid));
                              }}>&times;</button>
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
