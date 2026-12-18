import {
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarCheck,
  CreditCard,
  Megaphone,
  Plus,
  UserCheck,
  Users,
} from 'lucide-react';
import { formatETB, useErp } from '../context/ErpContext';
import { GRADES } from '../data/initialData';

export default function Dashboard({ onNavigate }) {
  const { students, teachers, attendance, transactions, notices, activities, grades } = useErp();

  const activeStudents = students.filter((s) => s.status === 'Active');
  const secondaryCount = activeStudents.filter((s) => s.grade === 'Grade 9' || s.grade === 'Grade 10').length;
  const prepCount = activeStudents.filter((s) => s.grade === 'Grade 11' || s.grade === 'Grade 12').length;

  const totalTuitionBilled = students.reduce((sum, s) => sum + s.tuitionTotal, 0);
  const totalTuitionCollected = students.reduce((sum, s) => sum + s.tuitionPaid, 0);
  const collectionPct = totalTuitionBilled ? Math.round((totalTuitionCollected / totalTuitionBilled) * 100) : 0;

  const latestDate = Object.keys(attendance).sort().pop() || '2026-12-17';
  const latestMap = attendance[latestDate] || {};
  const recordedCount = Object.keys(latestMap).length;
  const presentCount = Object.values(latestMap).filter((v) => v === 'Present' || v === 'Late').length;
  const attendanceRate = recordedCount ? Math.round((presentCount / recordedCount) * 100) : 100;

  const totalIncome = transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);

  const avgScore = grades.length
    ? Math.round(
        grades.reduce((s, g) => s + g.midterm + g.labAssign + g.finalExam, 0) / grades.length
      )
    : 0;

  // Grade distribution
  const gradeCounts = GRADES.map((grade) => ({
    grade,
    total: activeStudents.filter((s) => s.grade === grade).length,
    natural: activeStudents.filter((s) => s.grade === grade && s.stream === 'Natural Science').length,
    social: activeStudents.filter((s) => s.grade === grade && s.stream === 'Social Science').length,
  }));

  const maxGradeCount = Math.max(...gradeCounts.map((g) => g.total), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(120deg, #0f172a 0%, #064e3b 100%)',
          color: 'white',
          border: 'none',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#6ee7b7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Balcha Secondary & Preparatory School Portal
          </div>
          <h2 style={{ margin: '6px 0 4px', fontSize: 21, fontWeight: 800 }}>
            Academic & Campus Operations Overview
          </h2>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: 13 }}>
            Secondary (Grades 9–10): <strong>{secondaryCount}</strong> students · Preparatory (Grades 11–12): <strong>{prepCount}</strong> students · Average Gradebook Score: <strong>{avgScore}%</strong>
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button className="btn btn-primary" onClick={() => onNavigate('students')}>
            <Plus size={16} /> Enroll Student
          </button>
          <button
            className="btn"
            style={{ background: 'rgba(255,255,255,0.12)', color: 'white', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => onNavigate('attendance')}
          >
            <CalendarCheck size={16} /> Take Roll Call
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Active Students</div>
            <div className="kpi-value">{activeStudents.length}</div>
            <div className="kpi-foot">
              {secondaryCount} Secondary · {prepCount} Preparatory
            </div>
          </div>
          <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Users size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Faculty & Staff</div>
            <div className="kpi-value">{teachers.length}</div>
            <div className="kpi-foot">
              {teachers.filter((t) => t.status === 'Active').length} active across 5 departments
            </div>
          </div>
          <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <UserCheck size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Attendance ({latestDate})</div>
            <div className="kpi-value">{attendanceRate}%</div>
            <div className="kpi-foot">
              {presentCount} of {recordedCount || activeStudents.length} checked-in
            </div>
          </div>
          <div className="kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
            <CalendarCheck size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Tuition Collected</div>
            <div className="kpi-value">{collectionPct}%</div>
            <div className="kpi-foot">
              {formatETB(totalTuitionCollected)} of {formatETB(totalTuitionBilled)}
            </div>
          </div>
          <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <CreditCard size={21} />
          </div>
        </div>
      </div>

      {/* Middle Section: Enrollment Distribution + Financial Snapshot */}
      <div className="grid-asymmetric">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Enrollment by Grade & Preparatory Stream</h3>
              <p className="card-subtitle">Active student distribution across Grades 9–12</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('academics')}>
              View Sections <ArrowUpRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            {gradeCounts.map((item) => {
              const pct = Math.round((item.total / maxGradeCount) * 100);
              const isPrep = item.grade === 'Grade 11' || item.grade === 'Grade 12';
              return (
                <div key={item.grade}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ color: '#0f172a' }}>{item.grade}</strong>
                      <span className={`badge ${isPrep ? 'badge-indigo' : 'badge-green'}`}>
                        {isPrep ? 'Preparatory' : 'Secondary'}
                      </span>
                      {isPrep && (
                        <span style={{ fontSize: 12, color: '#64748b' }}>
                          ({item.natural} Nat Sci · {item.social} Soc Sci)
                        </span>
                      )}
                    </div>
                    <strong>{item.total} students</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background: isPrep ? '#4f46e5' : '#059669',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 22,
              paddingTop: 16,
              borderTop: '1px solid var(--border-color)',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Recorded Income</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#059669' }}>{formatETB(totalIncome)}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Operating Expenses</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#dc2626' }}>{formatETB(totalExpense)}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Outstanding Tuition</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#d97706' }}>
                {formatETB(totalTuitionBilled - totalTuitionCollected)}
              </div>
            </div>
          </div>
        </div>

        {/* Notices & Quick Modules */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Campus Notice Board</h3>
              <p className="card-subtitle">Latest announcements</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('library')}>
              Manage <ArrowUpRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notices.slice(0, 3).map((n) => (
              <div
                key={n.id}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className={`badge ${n.priority === 'High' ? 'badge-red' : 'badge-blue'}`}>
                    {n.audience}
                  </span>
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{n.date}</span>
                </div>
                <div style={{ fontWeight: 700, marginTop: 6, fontSize: 13.5 }}>{n.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                  {n.body.slice(0, 105)}...
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Quick Actions + Activity Feed */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Quick Module Shortcuts</h3>
              <p className="card-subtitle">Jump directly to common administrative tasks</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: 12 }} onClick={() => onNavigate('grades')}>
              <Award size={17} color="#4f46e5" /> Enter Grades & Report Cards
            </button>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: 12 }} onClick={() => onNavigate('finance')}>
              <CreditCard size={17} color="#059669" /> Record Tuition Payment
            </button>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: 12 }} onClick={() => onNavigate('academics')}>
              <BookOpen size={17} color="#2563eb" /> Class Timetables
            </button>
            <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', padding: 12 }} onClick={() => onNavigate('library')}>
              <Megaphone size={17} color="#d97706" /> Post School Notice
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent ERP Activity</h3>
              <p className="card-subtitle">Audit trail of recent updates</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activities.slice(0, 5).map((act) => (
              <div
                key={act.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  paddingBottom: 9,
                  borderBottom: '1px solid var(--border-color)',
                }}
              >
                <span style={{ fontSize: 13 }}>{act.text}</span>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{act.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
