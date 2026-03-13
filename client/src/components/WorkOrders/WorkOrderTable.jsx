import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import CategoryFilter from './CategoryFilter';
import './WorkOrders.css';

export default function WorkOrderTable() {
  const { state, dispatch } = useApp();
  const [selectedCategories, setSelectedCategories] = useState([...state.categories]);
  const [searchText, setSearchText] = useState('');
  const [contractorFilter, setContractorFilter] = useState('');

  const filteredOrders = useMemo(() => {
    return state.workOrders.filter(wo => {
      const matchCategory = selectedCategories.includes(wo.category);
      const matchSearch = !searchText ||
        wo.maintenanceDescription.toLowerCase().includes(searchText.toLowerCase()) ||
        wo.station.toLowerCase().includes(searchText.toLowerCase()) ||
        String(wo.iotNumber).includes(searchText);
      const matchContractor = !contractorFilter || wo.contractor === contractorFilter;
      return matchCategory && matchSearch && matchContractor;
    });
  }, [state.workOrders, selectedCategories, searchText, contractorFilter]);

  const toggleAction = (id) => {
    dispatch({ type: 'TOGGLE_ACTION', payload: id });
  };

  const selectAllActions = () => {
    const updated = state.workOrders.map(wo =>
      filteredOrders.some(fo => fo.id === wo.id) ? { ...wo, isAction: true } : wo
    );
    dispatch({ type: 'SET_WORK_ORDERS', payload: updated });
  };

  const clearAllActions = () => {
    const updated = state.workOrders.map(wo =>
      filteredOrders.some(fo => fo.id === wo.id) ? { ...wo, isAction: false } : wo
    );
    dispatch({ type: 'SET_WORK_ORDERS', payload: updated });
  };

  const actionCount = state.workOrders.filter(wo => wo.isAction).length;

  if (state.workOrders.length === 0) {
    return (
      <div className="empty-state">
        <p>No hay órdenes de trabajo cargadas. Suba un archivo PDF o Excel para comenzar.</p>
      </div>
    );
  }

  return (
    <div className="work-order-table-section">
      <div className="table-toolbar">
        <div className="toolbar-left">
          <input
            type="text"
            placeholder="Buscar por estación, descripción o IOT..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="search-input"
          />
          <select
            value={contractorFilter}
            onChange={(e) => setContractorFilter(e.target.value)}
            className="contractor-filter"
          >
            <option value="">Todos los contratistas</option>
            {state.contractors.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="toolbar-right">
          <CategoryFilter
            categories={state.categories}
            selected={selectedCategories}
            onChange={setSelectedCategories}
          />
        </div>
      </div>

      <div className="action-toolbar">
        <span className="action-count">
          {actionCount} acciones seleccionadas de {state.workOrders.length} órdenes
        </span>
        <div className="action-buttons">
          <button className="btn btn-sm btn-primary" onClick={selectAllActions}>
            Marcar filtradas como Acción
          </button>
          <button className="btn btn-sm" onClick={clearAllActions}>
            Desmarcar filtradas
          </button>
        </div>
      </div>

      <div className="table-container">
        <table className="wo-table">
          <thead>
            <tr>
              <th className="col-action">Acción</th>
              <th className="col-iot"># IOT</th>
              <th className="col-dates">Fecha Inicio</th>
              <th className="col-dates">Fecha Fin</th>
              <th className="col-time">Hora</th>
              <th className="col-station">Estación</th>
              <th className="col-desc">Descripción Objeto</th>
              <th className="col-maint">Descripción Mantenimiento</th>
              <th className="col-cat">Categoría</th>
              <th className="col-ot">OT</th>
              <th className="col-day">Día</th>
              <th className="col-contractor">Contratista</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(wo => (
              <tr key={wo.id} className={wo.isAction ? 'row-action' : ''}>
                <td className="col-action">
                  <input
                    type="checkbox"
                    checked={wo.isAction}
                    onChange={() => toggleAction(wo.id)}
                    className="action-checkbox"
                  />
                </td>
                <td className="col-iot">{wo.iotNumber}</td>
                <td className="col-dates">{wo.startDate}</td>
                <td className="col-dates">{wo.endDate}</td>
                <td className="col-time">{wo.startTime} - {wo.endTime}</td>
                <td className="col-station">{wo.station}</td>
                <td className="col-desc">{wo.objectDescription}</td>
                <td className="col-maint">{wo.maintenanceDescription}</td>
                <td className="col-cat">
                  <span className="category-badge">{wo.category}</span>
                </td>
                <td className="col-ot">{wo.otNumber}</td>
                <td className="col-day">{wo.dayAssignment}</td>
                <td className="col-contractor">{wo.contractor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        Mostrando {filteredOrders.length} de {state.workOrders.length} órdenes
      </div>
    </div>
  );
}
