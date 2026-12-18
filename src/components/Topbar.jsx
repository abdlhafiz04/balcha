import { Calendar, Menu, ShieldCheck } from 'lucide-react';
import { useErp } from '../context/ErpContext';

const PAGE_TITLES = {
  dashboard: { title: 'Executive Dashboard', sub: 'Real-time overview of Balcha Secondary & Preparatory School' },
  students: { title: 'Students & Admissions', sub: 'Manage student profiles, grades, streams, and enrollments' },
  teachers: { title: 'Faculty & Staff Directory', sub: 'Departments, subject allocations, and payroll overview' },
  academics: { title: 'Classes, Streams & Timetable', sub: 'Grades 9–12 sections, Natural/Social streams & weekly schedules' },
  attendance: { title: 'Daily Attendance Register', sub: 'Track student attendance across secondary & preparatory sections' },
  grades: { title: 'Exams, Gradebook & Report Cards', sub: 'Enter assessment scores and print official student report cards' },
  finance: { title: 'Tuition Fees & Financial Ledger', sub: 'Monitor fee collections in ETB, receipts, and school expenses' },
  library: { title: 'Library & School Notices', sub: 'Textbook circulation and campus announcements' },
  settings: { title: 'School Profile & System Settings', sub: 'Academic calendar, school details, and backup utilities' },
};

const ROLES = [
  'Principal / Admin',
  'Academic Registrar',
  'Finance Officer',
  'Department Head',
];

export default function Topbar({ activePage, onOpenMobile }) {
  const { schoolInfo, currentRole, setRole } = useErp();
  const page = PAGE_TITLES[activePage] || PAGE_TITLES.dashboard;

  return (
    <header className="erp-topbar">
      <div className="topbar-left">
        <button className="mobile-menu-btn" onClick={onOpenMobile} aria-label="Open menu">
          <Menu size={19} />
        </button>
        <div style={{ minWidth: 0 }}>
          <h1 className="topbar-title">{page.title}</h1>
          <div className="topbar-meta">{page.sub}</div>
        </div>
      </div>

      <div className="topbar-right">
        <span className="term-pill">
          <Calendar size={14} />
          {schoolInfo.academicYear} · {schoolInfo.semester}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={16} color="#059669" />
          <select
            className="role-select"
            value={currentRole}
            onChange={(e) => setRole(e.target.value)}
            aria-label="Active ERP Role"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
