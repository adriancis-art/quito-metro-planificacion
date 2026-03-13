import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import WeeklyCalendar from './WeeklyCalendar';
import WeeklyTable from './WeeklyTable';
import AlertPanel from '../Alerts/AlertPanel';
import { generateAlerts } from '../../utils/alertEngine';
import './Schedule.css';

export default function ScheduleView() {
  const { state, dispatch } = useApp();
  const [viewMode, setViewMode] = useState('calendar');

  const actionItems = useMemo(
    () => state.workOrders.filter(wo => wo.isAction),
    [state.workOrders]
  );

  const alerts = useMemo(
    () => generateAlerts(state.workOrders, state.personnel),
    [state.workOrders, state.personnel]
  );

  const handleAssign = (workOrderId, personnelIds) => {
    dispatch({
      type: 'ASSIGN_PERSONNEL',
      payload: { workOrderId, personnelIds }
    });
  };

  const changeWeek = (delta) => {
    const current = new Date(state.selectedWeek);
    current.setDate(current.getDate() + delta * 7);
    dispatch({ type: 'SET_SELECTED_WEEK', payload: current.toISOString().split('T')[0] });
  };

  if (actionItems.length === 0) {
    return (
      <div className="schedule-section">
        <div className="empty-state">
          <p>No hay órdenes marcadas como Acción. Vaya a "Órdenes de Trabajo" y seleccione las que desea programar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="schedule-section">
      <div className="schedule-header">
        <h2>Programación Semanal</h2>
        <div className="schedule-controls">
          <div className="week-nav">
            <button className="btn btn-sm" onClick={() => changeWeek(-1)}>← Anterior</button>
            <span className="week-label">Semana del {state.selectedWeek}</span>
            <button className="btn btn-sm" onClick={() => changeWeek(1)}>Siguiente →</button>
          </div>
          <div className="view-toggle">
            <button
              className={`toggle-btn ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              📅 Calendario
            </button>
            <button
              className={`toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              📊 Tabla
            </button>
          </div>
        </div>
      </div>

      {alerts.length > 0 && <AlertPanel alerts={alerts} />}

      <div className="schedule-stats">
        <div className="stat">
          <span className="stat-value">{actionItems.length}</span>
          <span className="stat-label">Tareas programadas</span>
        </div>
        <div className="stat">
          <span className="stat-value">{actionItems.filter(wo => wo.assignedPersonnel.length > 0).length}</span>
          <span className="stat-label">Tareas asignadas</span>
        </div>
        <div className="stat">
          <span className="stat-value">{actionItems.filter(wo => wo.assignedPersonnel.length === 0).length}</span>
          <span className="stat-label">Sin asignar</span>
        </div>
        <div className="stat stat-alerts">
          <span className="stat-value">{alerts.length}</span>
          <span className="stat-label">Alertas</span>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <WeeklyCalendar
          actionItems={actionItems}
          weekStart={state.selectedWeek}
          personnel={state.personnel}
          onAssign={handleAssign}
        />
      ) : (
        <WeeklyTable
          actionItems={actionItems}
          weekStart={state.selectedWeek}
          personnel={state.personnel}
          onAssign={handleAssign}
        />
      )}
    </div>
  );
}
