import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import { ErpProvider, useErp } from './context/ErpContext';
import Academics from './pages/Academics';
import Attendance from './pages/Attendance';
import Dashboard from './pages/Dashboard';
import Finance from './pages/Finance';
import Grades from './pages/Grades';
import LibraryNotices from './pages/LibraryNotices';
import Settings from './pages/Settings';
import Students from './pages/Students';
import Teachers from './pages/Teachers';

function ErpWorkspace() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toast } = useErp();

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={setActivePage} />;
      case 'students':
        return <Students />;
      case 'teachers':
        return <Teachers />;
      case 'academics':
        return <Academics />;
      case 'attendance':
        return <Attendance />;
      case 'grades':
        return <Grades />;
      case 'finance':
        return <Finance />;
      case 'library':
        return <LibraryNotices />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="erp-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="erp-main">
        <Topbar activePage={activePage} onOpenMobile={() => setMobileOpen(true)} />
        <main className="erp-content">{renderPage()}</main>
      </div>

      {toast && (
        <div className="toast-banner">
          <CheckCircle2 size={17} color="#10b981" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErpProvider>
      <ErpWorkspace />
    </ErpProvider>
  );
}
