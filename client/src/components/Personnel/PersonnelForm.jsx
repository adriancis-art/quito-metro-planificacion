import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

export default function PersonnelForm({ person, onClose }) {
  const { state, dispatch } = useApp();
  const isEdit = !!person;

  const [form, setForm] = useState({
    name: '',
    role: '',
    skills: [],
    maxWeeklyHours: 48,
    contractor: state.contractors[0]?.name || ''
  });

  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (person) {
      setForm({ ...person });
    }
  }, [person]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (isEdit) {
      dispatch({ type: 'UPDATE_PERSONNEL', payload: form });
    } else {
      dispatch({
        type: 'ADD_PERSONNEL',
        payload: { ...form, id: 'p-' + Date.now() }
      });
    }
    onClose();
  };

  const addSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm({ ...form, skills: [...form.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setForm({ ...form, skills: form.skills.filter(s => s !== skill) });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEdit ? 'Editar Personal' : 'Agregar Personal'}</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>Nombre:</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Rol:</label>
            <input
              type="text"
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
              placeholder="Ej: Técnico eléctrico, Supervisor..."
            />
          </div>
          <div className="form-group">
            <label>Contratista:</label>
            <select
              value={form.contractor}
              onChange={e => setForm({ ...form, contractor: e.target.value })}
            >
              <option value="">Sin asignar</option>
              {state.contractors.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Horas máximas semanales:</label>
            <input
              type="number"
              value={form.maxWeeklyHours}
              onChange={e => setForm({ ...form, maxWeeklyHours: parseInt(e.target.value) || 0 })}
              min="1"
              max="168"
            />
          </div>
          <div className="form-group">
            <label>Habilidades:</label>
            <div className="skill-input-row">
              <input
                type="text"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                placeholder="Ej: Mantenimiento de equipo"
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
              />
              <button type="button" className="btn btn-sm btn-primary" onClick={addSkill}>+</button>
            </div>
            <div className="skill-tags">
              {form.skills.map(skill => (
                <span key={skill} className="skill-tag">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)}>&times;</button>
                </span>
              ))}
            </div>
            <div className="skill-suggestions">
              {state.categories.filter(c => c !== 'Otro' && c !== 'Sin categoría').map(cat => (
                <button
                  key={cat}
                  type="button"
                  className="suggestion-btn"
                  onClick={() => {
                    if (!form.skills.includes(cat)) {
                      setForm({ ...form, skills: [...form.skills, cat] });
                    }
                  }}
                >
                  + {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? 'Guardar' : 'Agregar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
