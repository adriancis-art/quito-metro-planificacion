import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import PersonnelForm from './PersonnelForm';
import './Personnel.css';

export default function PersonnelList() {
  const { state, dispatch } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editPerson, setEditPerson] = useState(null);

  const handleEdit = (person) => {
    setEditPerson(person);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('¿Está seguro de eliminar este personal?')) {
      dispatch({ type: 'DELETE_PERSONNEL', payload: id });
    }
  };

  return (
    <div className="personnel-section">
      <div className="section-header">
        <h2>Gestión de Personal</h2>
        <button className="btn btn-primary" onClick={() => { setEditPerson(null); setShowForm(true); }}>
          + Agregar Personal
        </button>
      </div>

      {state.personnel.length === 0 ? (
        <div className="empty-state">
          <p>No hay personal registrado. Agregue miembros del equipo para la asignación.</p>
        </div>
      ) : (
        <div className="personnel-grid">
          {state.personnel.map(person => (
            <div key={person.id} className="personnel-card">
              <div className="card-header">
                <h3>{person.name}</h3>
                <div className="card-actions">
                  <button className="btn-icon" onClick={() => handleEdit(person)} title="Editar">✏️</button>
                  <button className="btn-icon" onClick={() => handleDelete(person.id)} title="Eliminar">🗑️</button>
                </div>
              </div>
              <div className="card-body">
                {person.role && <p className="person-role">{person.role}</p>}
                <p className="person-contractor">{person.contractor || 'Sin contratista'}</p>
                <p className="person-hours">Máx: {person.maxWeeklyHours}h/semana</p>
                {person.skills.length > 0 && (
                  <div className="person-skills">
                    {person.skills.map(skill => (
                      <span key={skill} className="skill-tag-small">{skill}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <PersonnelForm
          person={editPerson}
          onClose={() => { setShowForm(false); setEditPerson(null); }}
        />
      )}
    </div>
  );
}
