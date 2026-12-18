import {
  Award,
  BookOpen,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  School,
  Settings,
  Users,
  UserCheck,
} from 'lucide-react';
import { useErp } from '../context/ErpContext';

export const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Academic Operations',
    items: [
      { id: 'students', label: 'Students & Admissions', icon: Users, badgeKey: 'students' },
      { id: 'teachers', label: 'Faculty & Staff', icon: UserCheck, badgeKey: 'teachers' },
      { id: 'academics', label: 'Classes & Timetable', icon: School },
      { id: 'attendance', label: 'Daily Attendance', icon: CalendarCheck },
      { id: 'grades', label: 'Exams & Report Cards', icon: Award },
    ],
  },
  {
    label: 'Administration',
    items: [
      { id: 'finance', label: 'Fees & Finance', icon: CreditCard },
      { id: 'library', label: 'Library & Notices', icon: BookOpen, badgeKey: 'notices' },
      { id: 'settings', label: 'School Settings', icon: Settings },
    ],
  },
];

export default function Sidebar({ activePage, onNavigate, mobileOpen, onCloseMobile }) {
  const { schoolInfo, students, teachers, notices } = useErp();

  const badges = {
    students: students.filter((s) => s.status === 'Active').length,
    teachers: teachers.length,
    notices: notices.length,
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`erp-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-crest">
            <GraduationCap size={22} />
          </div>
          <div>
            <div className="brand-title">{schoolInfo.shortName}</div>
            <div className="brand-sub">Secondary & Preparatory ERP</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="nav-section-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onNavigate(item.id);
                      onCloseMobile();
                    }}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                    {item.badgeKey && (
                      <span className="nav-badge">{badges[item.badgeKey]}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#e2e8f0', fontWeight: 600 }}>
            <Megaphone size={14} color="#10b981" />
            <span>{schoolInfo.academicYear}</span>
          </div>
          <div style={{ marginTop: 4, fontSize: 11 }}>
            {schoolInfo.location}
          </div>
        </div>
      </aside>
    </>
  );
}
