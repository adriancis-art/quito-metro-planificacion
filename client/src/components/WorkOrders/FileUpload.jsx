import { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import './WorkOrders.css';

const API_URL = 'http://localhost:3001/api';

export default function FileUpload() {
  const { state, dispatch } = useApp();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedContractor, setSelectedContractor] = useState('');
  const fileInputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) uploadFile(file);
  };

  const uploadFile = async (file) => {
    if (!selectedContractor) {
      setError('Seleccione un contratista antes de cargar el archivo');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('contractor', selectedContractor);

      const res = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (data.success) {
        dispatch({ type: 'ADD_WORK_ORDERS', payload: data.workOrders });
      } else {
        setError(data.error || 'Error procesando archivo');
      }
    } catch (err) {
      setError('Error de conexión con el servidor. Asegúrese de que el servidor esté corriendo.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="file-upload-section">
      <div className="upload-controls">
        <label className="control-label">Contratista:</label>
        <select
          value={selectedContractor}
          onChange={(e) => setSelectedContractor(e.target.value)}
          className="contractor-select"
        >
          <option value="">-- Seleccionar contratista --</option>
          {state.contractors.map(c => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      <div
        className={`drop-zone ${dragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        {uploading ? (
          <div className="upload-status">
            <div className="spinner"></div>
            <p>Procesando archivo...</p>
          </div>
        ) : (
          <>
            <div className="drop-icon">📁</div>
            <p>Arrastre un archivo PDF o Excel aquí</p>
            <p className="drop-hint">o haga clic para seleccionar</p>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.xlsx,.xls,.csv"
          onChange={handleFileSelect}
          hidden
        />
      </div>

      {error && <div className="upload-error">{error}</div>}

      {state.workOrders.length > 0 && (
        <div className="upload-summary">
          <span>{state.workOrders.length} órdenes de trabajo cargadas</span>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => dispatch({ type: 'CLEAR_WORK_ORDERS' })}
          >
            Limpiar todo
          </button>
        </div>
      )}
    </div>
  );
}
