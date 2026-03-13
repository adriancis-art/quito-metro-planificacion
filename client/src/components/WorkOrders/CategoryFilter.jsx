import { useState } from 'react';
import './WorkOrders.css';

export default function CategoryFilter({ categories, selected, onChange }) {
  const [open, setOpen] = useState(false);

  const toggleCategory = (cat) => {
    if (selected.includes(cat)) {
      onChange(selected.filter(c => c !== cat));
    } else {
      onChange([...selected, cat]);
    }
  };

  const selectAll = () => onChange([...categories]);
  const clearAll = () => onChange([]);

  return (
    <div className="category-filter">
      <button className="filter-toggle" onClick={() => setOpen(!open)}>
        🔍 Filtrar por categoría ({selected.length}/{categories.length})
        <span className={`arrow ${open ? 'open' : ''}`}>▼</span>
      </button>

      {open && (
        <div className="filter-dropdown">
          <div className="filter-actions">
            <button className="btn btn-sm" onClick={selectAll}>Seleccionar todo</button>
            <button className="btn btn-sm" onClick={clearAll}>Limpiar</button>
          </div>
          <div className="filter-options">
            {categories.map(cat => (
              <label key={cat} className="filter-option">
                <input
                  type="checkbox"
                  checked={selected.includes(cat)}
                  onChange={() => toggleCategory(cat)}
                />
                <span>{cat}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
