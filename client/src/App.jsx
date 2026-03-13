import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Layout/Navbar';
import FileUpload from './components/WorkOrders/FileUpload';
import WorkOrderTable from './components/WorkOrders/WorkOrderTable';
import ScheduleView from './components/Schedule/ScheduleView';
import PersonnelList from './components/Personnel/PersonnelList';
import ContractorManager from './components/Contractors/ContractorManager';
import './App.css';

function AppContent() {
  const { state } = useApp();

  const renderTab = () => {
    switch (state.activeTab) {
      case 'workorders':
        return (
          <div className="page">
            <h2 className="page-title">Órdenes de Trabajo</h2>
            <FileUpload />
            <WorkOrderTable />
          </div>
        );
      case 'schedule':
        return (
          <div className="page">
            <ScheduleView />
          </div>
        );
      case 'personnel':
        return (
          <div className="page">
            <PersonnelList />
          </div>
        );
      case 'contractors':
        return (
          <div className="page">
            <ContractorManager />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        {renderTab()}
      </main>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
