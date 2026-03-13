import { useApp } from '../../context/AppContext';
import './Navbar.css';

const tabs = [
  { id: 'workorders', label: 'Órdenes de Trabajo', icon: '📋' },
  { id: 'schedule', label: 'Programación Semanal', icon: '📅' },
  { id: 'personnel', label: 'Personal', icon: '👷' },
  { id: 'contractors', label: 'Contratistas', icon: '🏢' },
];

export default function Navbar() {
  const { state, dispatch } = useApp();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h1>Metro de Quito</h1>
        <span className="navbar-subtitle">Gestión Ambiental - Planificación</span>
      </div>
      <div className="navbar-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-tab ${state.activeTab === tab.id ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', payload: tab.id })}
          >
            <span className="nav-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
