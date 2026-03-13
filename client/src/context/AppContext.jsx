import { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

const STORAGE_KEY = 'quito-metro-planificacion';

const defaultState = {
  workOrders: [],
  personnel: [],
  contractors: [{ id: 'siemens', name: 'Siemens' }],
  categories: [
    'Inspección técnica de equipos',
    'Mantenimiento de equipo',
    'Mantenimiento de sistema de ventilación',
    'Mantenimiento de catenaria',
    'Mantenimiento de módulo normal/socorro',
    'Mantenimiento preventivo y correctivo',
    'Mantenimiento de alimentador',
    'Inspección y supervisión de seguridad',
    'Reabastecimiento de combustible',
    'Mantenimiento del ferrocamión',
    'Inspección visual',
    'Recolección de desechos',
    'Atención de incidencias',
    'Limpieza',
    'Mantenimiento y pruebas',
    'Otro',
    'Sin categoría'
  ],
  selectedWeek: getCurrentWeekStart(),
  activeTab: 'workorders'
};

function getCurrentWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0];
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_WORK_ORDERS':
      return { ...state, workOrders: [...state.workOrders, ...action.payload] };

    case 'SET_WORK_ORDERS':
      return { ...state, workOrders: action.payload };

    case 'TOGGLE_ACTION': {
      const updated = state.workOrders.map(wo =>
        wo.id === action.payload ? { ...wo, isAction: !wo.isAction } : wo
      );
      return { ...state, workOrders: updated };
    }

    case 'ASSIGN_PERSONNEL': {
      const { workOrderId, personnelIds } = action.payload;
      const updated = state.workOrders.map(wo =>
        wo.id === workOrderId ? { ...wo, assignedPersonnel: personnelIds } : wo
      );
      return { ...state, workOrders: updated };
    }

    case 'ADD_PERSONNEL':
      return { ...state, personnel: [...state.personnel, action.payload] };

    case 'UPDATE_PERSONNEL': {
      const updated = state.personnel.map(p =>
        p.id === action.payload.id ? action.payload : p
      );
      return { ...state, personnel: updated };
    }

    case 'DELETE_PERSONNEL':
      return { ...state, personnel: state.personnel.filter(p => p.id !== action.payload) };

    case 'ADD_CONTRACTOR':
      return { ...state, contractors: [...state.contractors, action.payload] };

    case 'DELETE_CONTRACTOR': {
      const filtered = state.contractors.filter(c => c.id !== action.payload);
      return { ...state, contractors: filtered };
    }

    case 'SET_SELECTED_WEEK':
      return { ...state, selectedWeek: action.payload };

    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };

    case 'CLEAR_WORK_ORDERS':
      return { ...state, workOrders: [] };

    default:
      return state;
  }
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultState, ...parsed };
    }
  } catch (e) {
    console.error('Error cargando datos:', e);
  }
  return defaultState;
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadState);

  useEffect(() => {
    const { activeTab, ...toSave } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
