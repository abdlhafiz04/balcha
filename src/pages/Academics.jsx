import { useState } from 'react';
import { BookOpen, Clock, School } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { SUBJECTS } from '../data/initialData';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIOD_TIMES = [
  '08:00 - 08:45',
  '08:50 - 09:35',
  '09:50 - 10:35',
  '10:40 - 11:25',
  '11:30 - 12:15',
  '01:30 - 02:15',
];

export default function Academics() {
  const { classes, students, timetable, updateTimetableSlot } = useErp();
  const [tab, setTab] = useState('sections');
  const [selectedClassId, setSelectedClassId] = useState('CLS-12A');

  const classTimetable = timetable[selectedClassId] || {
    Monday: Array(6).fill('Free Period'),
    Tuesday: Array(6).fill('Free Period'),
    Wednesday: Array(6).fill('Free Period'),
    Thursday: Array(6).fill('Free Period'),
    Friday: Array(6).fill('Free Period'),
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="tabs-bar">
          <button className={`tab-btn ${tab === 'sections' ? 'active' : ''}`} onClick={() => setTab('sections')}>
            Class Sections & Streams
          </button>
          <button className={`tab-btn ${tab === 'timetable' ? 'active' : ''}`} onClick={() => setTab('timetable')}>
            Weekly Timetable
          </button>
          <button className={`tab-btn ${tab === 'subjects' ? 'active' : ''}`} onClick={() => setTab('subjects')}>
            Subject Catalog
          </button>
        </div>
      </div>

      {tab === 'sections' && (
        <div className="grid-3">
          {classes.map((cls) => {
            const enrolled = students.filter(
              (s) => s.grade === cls.grade && s.section === cls.section && s.status === 'Active'
            ).length;
            const isPrep = cls.grade === 'Grade 11' || cls.grade === 'Grade 12';
            const fillPct = Math.min(100, Math.round((enrolled / cls.capacity) * 100));

            return (
              <div className="card" key={cls.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <School size={17} color={isPrep ? '#4f46e5' : '#059669'} />
                      <strong style={{ fontSize: 16 }}>{cls.grade} — Section {cls.section}</strong>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      Room: {cls.room}
                    </div>
                  </div>
                  <span className={`badge ${isPrep ? 'badge-indigo' : 'badge-green'}`}>
                    {cls.stream}
                  </span>
                </div>

                <div style={{ fontSize: 13, marginBottom: 12 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Homeroom Teacher: </span>
                  <strong>{cls.homeroomTeacher}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 5 }}>
                  <span>Enrolled Students</span>
                  <strong>{enrolled} / {cls.capacity} seats</strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${fillPct}%`, background: isPrep ? '#4f46e5' : '#059669' }}
                  />
                </div>

                <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSelectedClassId(cls.id);
                      setTab('timetable');
                    }}
                  >
                    <Clock size={14} /> Open Timetable
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'timetable' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Interactive Weekly Schedule</h3>
              <p className="card-subtitle">Select any period dropdown to reassign a subject immediately</p>
            </div>
            <select
              className="select"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.grade} Sec {c.section} ({c.stream})
                </option>
              ))}
            </select>
          </div>

          <div className="table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Period & Time</th>
                  {DAYS.map((d) => (
                    <th key={d}>{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERIOD_TIMES.map((timeLabel, periodIdx) => (
                  <tr key={timeLabel}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <strong>Period {periodIdx + 1}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{timeLabel}</div>
                    </td>
                    {DAYS.map((day) => {
                      const subjectVal = classTimetable[day]?.[periodIdx] || 'Free Period';
                      return (
                        <td key={day}>
                          <select
                            className="select"
                            style={{ width: '100%', minWidth: 130, fontSize: 12.5, padding: '6px 8px' }}
                            value={subjectVal}
                            onChange={(e) =>
                              updateTimetableSlot(selectedClassId, day, periodIdx, e.target.value)
                            }
                          >
                            {SUBJECTS.map((s) => (
                              <option key={s.id} value={s.name}>{s.name}</option>
                            ))}
                            <option value="Free Period">Free Period</option>
                          </select>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'subjects' && (
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject Name</th>
                <th>Department</th>
                <th>Taught Levels</th>
              </tr>
            </thead>
            <tbody>
              {SUBJECTS.map((sub) => (
                <tr key={sub.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{sub.code}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                      <BookOpen size={15} color="#059669" />
                      {sub.name}
                    </div>
                  </td>
                  <td>{sub.department}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {sub.levels.map((lvl) => (
                        <span key={lvl} className="badge badge-slate">{lvl}</span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
