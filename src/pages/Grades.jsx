import { useMemo, useState } from 'react';
import { FileText, Plus, Printer } from 'lucide-react';
import Modal from '../components/Modal';
import { computeLetterGrade, useErp } from '../context/ErpContext';
import { GRADES, SUBJECTS } from '../data/initialData';

export default function Grades() {
  const { students, grades, schoolInfo, upsertGrade } = useErp();

  const [gradeFilter, setGradeFilter] = useState('All');
  const [subjectFilter, setSubjectFilter] = useState('All');

  const [entryOpen, setEntryOpen] = useState(false);
  const [reportStudent, setReportStudent] = useState(null);

  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    subject: SUBJECTS[0].name,
    midterm: 25,
    labAssign: 18,
    finalExam: 42,
  });

  const studentById = useMemo(() => {
    const map = {};
    students.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [students]);

  const filteredGrades = useMemo(() => {
    return grades.filter((g) => {
      const stu = studentById[g.studentId];
      if (!stu) return false;
      if (gradeFilter !== 'All' && stu.grade !== gradeFilter) return false;
      if (subjectFilter !== 'All' && g.subject !== subjectFilter) return false;
      return true;
    });
  }, [grades, studentById, gradeFilter, subjectFilter]);

  const handleSaveScore = (e) => {
    e.preventDefault();
    upsertGrade(form);
    setEntryOpen(false);
  };

  const reportRecords = reportStudent
    ? grades.filter((g) => g.studentId === reportStudent.id)
    : [];

  const reportAverage = reportRecords.length
    ? (
        reportRecords.reduce((s, r) => s + r.midterm + r.labAssign + r.finalExam, 0) /
        reportRecords.length
      ).toFixed(1)
    : '0.0';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="toolbar">
        <div className="toolbar-group">
          <select className="select" value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
            <option value="All">All Grades</option>
            {GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          <select className="select" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
            <option value="All">All Subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="toolbar-group">
          <button
            className="btn btn-secondary"
            onClick={() => setReportStudent(students[0] || null)}
          >
            <FileText size={15} /> Preview Report Card
          </button>
          <button className="btn btn-primary" onClick={() => setEntryOpen(true)}>
            <Plus size={15} /> Enter / Update Score
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Grade & Stream</th>
              <th>Subject</th>
              <th>Midterm (30%)</th>
              <th>Lab / Assign (20%)</th>
              <th>Final Exam (50%)</th>
              <th>Total / 100</th>
              <th>Grade</th>
              <th style={{ textAlign: 'right' }}>Report Card</th>
            </tr>
          </thead>
          <tbody>
            {filteredGrades.map((g) => {
              const stu = studentById[g.studentId];
              const total = g.midterm + g.labAssign + g.finalExam;
              const info = computeLetterGrade(total);
              return (
                <tr key={g.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{stu.fullName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{stu.id}</div>
                  </td>
                  <td>
                    {stu.grade} ({stu.section})
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{stu.stream}</div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{g.subject}</td>
                  <td>{g.midterm}</td>
                  <td>{g.labAssign}</td>
                  <td>{g.finalExam}</td>
                  <td><strong>{total}%</strong></td>
                  <td>
                    <span className={`badge ${total >= 75 ? 'badge-green' : total >= 50 ? 'badge-blue' : 'badge-red'}`}>
                      {info.letter} · {info.remark}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setReportStudent(stu)}
                    >
                      <FileText size={13} /> Report
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Score Entry Modal */}
      {entryOpen && (
        <Modal
          title="Enter or Update Assessment Score"
          onClose={() => setEntryOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setEntryOpen(false)}>Cancel</button>
              <button className="btn btn-primary" form="grade-form" type="submit">Save Score</button>
            </>
          }
        >
          <form id="grade-form" className="form-grid" onSubmit={handleSaveScore}>
            <div className="form-field full">
              <label className="form-label">Student</label>
              <select
                className="select"
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.grade} {s.section} — {s.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field full">
              <label className="form-label">Subject</label>
              <select
                className="select"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              >
                {SUBJECTS.map((sub) => (
                  <option key={sub.id} value={sub.name}>{sub.name}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Midterm Exam (max 30)</label>
              <input
                type="number"
                min={0}
                max={30}
                className="input"
                value={form.midterm}
                onChange={(e) => setForm({ ...form, midterm: Number(e.target.value) })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Lab / Assignment (max 20)</label>
              <input
                type="number"
                min={0}
                max={20}
                className="input"
                value={form.labAssign}
                onChange={(e) => setForm({ ...form, labAssign: Number(e.target.value) })}
              />
            </div>

            <div className="form-field full">
              <label className="form-label">Final Exam (max 50)</label>
              <input
                type="number"
                min={0}
                max={50}
                className="input"
                value={form.finalExam}
                onChange={(e) => setForm({ ...form, finalExam: Number(e.target.value) })}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Printable Official Report Card Modal */}
      {reportStudent && (
        <Modal
          title="Official Student Report Card"
          wide
          onClose={() => setReportStudent(null)}
          footer={
            <>
              <select
                className="select no-print"
                value={reportStudent.id}
                onChange={(e) => {
                  const found = students.find((s) => s.id === e.target.value);
                  if (found) setReportStudent(found);
                }}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName} ({s.grade})</option>
                ))}
              </select>
              <button className="btn btn-secondary no-print" onClick={() => setReportStudent(null)}>
                Close
              </button>
              <button className="btn btn-primary no-print" onClick={() => window.print()}>
                <Printer size={15} /> Print Report Card
              </button>
            </>
          }
        >
          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 20 }}>
            <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: 14, marginBottom: 14 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>{schoolInfo.name}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                {schoolInfo.location} · Academic Transcript ({schoolInfo.academicYear} — {schoolInfo.semester})
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16, fontSize: 13 }}>
              <div><strong>Student:</strong> {reportStudent.fullName}</div>
              <div><strong>ID:</strong> {reportStudent.id}</div>
              <div><strong>Grade:</strong> {reportStudent.grade} Sec {reportStudent.section}</div>
              <div><strong>Stream:</strong> {reportStudent.stream}</div>
              <div><strong>Average:</strong> {reportAverage}%</div>
              <div><strong>Status:</strong> {Number(reportAverage) >= 50 ? 'Promoted / Passing' : 'Review Required'}</div>
            </div>

            <div className="table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Midterm (30)</th>
                    <th>Lab/Assign (20)</th>
                    <th>Final (50)</th>
                    <th>Total (100)</th>
                    <th>Letter</th>
                    <th>Remark</th>
                  </tr>
                </thead>
                <tbody>
                  {reportRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>
                        No subject assessments recorded for this student yet.
                      </td>
                    </tr>
                  ) : (
                    reportRecords.map((r) => {
                      const total = r.midterm + r.labAssign + r.finalExam;
                      const lg = computeLetterGrade(total);
                      return (
                        <tr key={r.id}>
                          <td style={{ fontWeight: 600 }}>{r.subject}</td>
                          <td>{r.midterm}</td>
                          <td>{r.labAssign}</td>
                          <td>{r.finalExam}</td>
                          <td><strong>{total}</strong></td>
                          <td><strong>{lg.letter}</strong></td>
                          <td>{lg.remark}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, fontSize: 12.5, color: 'var(--text-secondary)' }}>
              <div>Homeroom Teacher Signature: ___________________</div>
              <div>Principal ({schoolInfo.principal}): ___________________</div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
