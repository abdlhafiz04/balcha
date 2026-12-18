import { useEffect, useMemo, useState } from 'react';
import { CheckCheck, Save } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { GRADES, SECTIONS } from '../data/initialData';

const STATUSES = ['Present', 'Absent', 'Late', 'Excused'];

export default function Attendance() {
  const { students, attendance, saveAttendanceRecord } = useErp();

  const [date, setDate] = useState('2026-12-17');
  const [gradeFilter, setGradeFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [draft, setDraft] = useState({});

  const visibleStudents = useMemo(() => {
    return students.filter((s) => {
      if (s.status !== 'Active') return false;
      if (gradeFilter !== 'All' && s.grade !== gradeFilter) return false;
      if (sectionFilter !== 'All' && s.section !== sectionFilter) return false;
      return true;
    });
  }, [students, gradeFilter, sectionFilter]);

  useEffect(() => {
    const existingForDate = attendance[date] || {};
    const initial = {};
    students.forEach((s) => {
      initial[s.id] = existingForDate[s.id] || 'Present';
    });
    setDraft(initial);
  }, [date, attendance, students]);

  const counts = useMemo(() => {
    const tally = { Present: 0, Absent: 0, Late: 0, Excused: 0 };
    visibleStudents.forEach((s) => {
      const st = draft[s.id] || 'Present';
      tally[st] = (tally[st] || 0) + 1;
    });
    return tally;
  }, [visibleStudents, draft]);

  const markAllPresent = () => {
    const next = { ...draft };
    visibleStudents.forEach((s) => {
      next[s.id] = 'Present';
    });
    setDraft(next);
  };

  const handleSave = () => {
    const subset = {};
    visibleStudents.forEach((s) => {
      subset[s.id] = draft[s.id] || 'Present';
    });
    saveAttendanceRecord(date, subset);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Present</div>
            <div className="kpi-value" style={{ color: '#059669' }}>{counts.Present}</div>
            <div className="kpi-foot">On-time attendance</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Late</div>
            <div className="kpi-value" style={{ color: '#d97706' }}>{counts.Late}</div>
            <div className="kpi-foot">Arrived after 08:00 AM</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Absent</div>
            <div className="kpi-value" style={{ color: '#dc2626' }}>{counts.Absent}</div>
            <div className="kpi-foot">Requires guardian follow-up</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Excused</div>
            <div className="kpi-value" style={{ color: '#2563eb' }}>{counts.Excused}</div>
            <div className="kpi-foot">Approved leave / medical</div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label className="form-label" style={{ margin: 0 }}>Date:</label>
            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <select className="select" value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
            <option value="All">All Grades</option>
            {GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          <select className="select" value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)}>
            <option value="All">All Sections</option>
            {SECTIONS.map((s) => (
              <option key={s} value={s}>Section {s}</option>
            ))}
          </select>
        </div>

        <div className="toolbar-group">
          <button className="btn btn-secondary" onClick={markAllPresent}>
            <CheckCheck size={15} /> Mark All Present
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={15} /> Save Roll Call
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Grade & Section</th>
              <th>Stream</th>
              <th>Attendance Status</th>
            </tr>
          </thead>
          <tbody>
            {visibleStudents.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                  No active students in this filter.
                </td>
              </tr>
            ) : (
              visibleStudents.map((s) => {
                const current = draft[s.id] || 'Present';
                return (
                  <tr key={s.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{s.id}</td>
                    <td style={{ fontWeight: 600 }}>{s.fullName}</td>
                    <td>{s.grade} · Sec {s.section}</td>
                    <td><span className="badge badge-slate">{s.stream}</span></td>
                    <td>
                      <div className="att-group">
                        {STATUSES.map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`att-pill ${current === st ? `active-${st}` : ''}`}
                            onClick={() => setDraft((prev) => ({ ...prev, [s.id]: st }))}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
