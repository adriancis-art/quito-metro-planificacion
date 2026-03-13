import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import './Contractors.css';

export default function ContractorManager() {
  const { state, dispatch } = useApp();
  const [newName, setNewName] = useState('');

  const addContractor = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const exists = state.contractors.some(
      c => c.name.toLowerCase() === newName.trim().toLowerCase()
    );
    if (exists) return;

    dispatch({
      type: 'ADD_CONTRACTOR',
      payload: {
        id: 'c-' + Date.now(),
        name: newName.trim()
      }
    });
    setNewName('');
  };

  const deleteContractor = (id) => {
    const contractor = state.contractors.find(c => c.id === id);
    const assignedPersonnel = state.personnel.filter(p => p.contractor === contractor?.name);
    const assignedOrders = state.workOrders.filter(wo => wo.contractor === contractor?.name);

    const msg = assignedPersonnel.length || assignedOrders.length
      ? `Este contratista tiene ${assignedPersonnel.length} personal y ${assignedOrders.length} órdenes asignadas. ¿Eliminar?`
      : '¿Eliminar este contratista?';

    if (confirm(msg)) {
      dispatch({ type: 'DELETE_CONTRACTOR', payload: id });
    }
  };

  return (
    <div className="contractor-section">
      <div className="section-header">
        <h2>Gestión de Contratistas</h2>
      </div>

      <form onSubmit={addContractor} className="add-contractor-form">
        <input
          type="text"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="Nombre del nuevo contratista..."
          className="contractor-input"
        />
        <button type="submit" className="btn btn-primary">Agregar</button>
      </form>

      <div className="contractor-list">
        {state.contractors.map(c => {
          const personnelCount = state.personnel.filter(p => p.contractor === c.name).length;
          const orderCount = state.workOrders.filter(wo => wo.contractor === c.name).length;

          return (
            <div key={c.id} className="contractor-item">
              <div className="contractor-info">
                <h3>{c.name}</h3>
                <div className="contractor-stats">
                  <span>{personnelCount} personal</span>
                  <span>{orderCount} órdenes</span>
                </div>
              </div>
              <button
                className="btn-icon btn-delete"
                onClick={() => deleteContractor(c.id)}
                title="Eliminar"
              >
                🗑️
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
