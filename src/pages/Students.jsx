import { useMemo, useState } from 'react';
import { Download, Edit2, Eye, Plus, Search, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { formatETB, getFeeStatus, useErp } from '../context/ErpContext';
import { GRADES, SECTIONS, STREAMS } from '../data/initialData';

const EMPTY_FORM = {
  fullName: '',
  gender: 'Male',
  grade: 'Grade 9',
  section: 'A',
  stream: 'General',
  guardianName: '',
  guardianPhone: '',
  status: 'Active',
  tuitionTotal: 12000,
  tuitionPaid: 6000,
};

export default function Students() {
  const { students, grades, addStudent, updateStudent, deleteStudent } = useErp();

  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('All');
  const [streamFilter, setStreamFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (gradeFilter !== 'All' && s.grade !== gradeFilter) return false;
      if (streamFilter !== 'All' && s.stream !== streamFilter) return false;
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (
        q &&
        !s.fullName.toLowerCase().includes(q) &&
        !s.id.toLowerCase().includes(q) &&
        !s.guardianName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, search, gradeFilter, streamFilter, statusFilter]);

  const openAdd = () => {
    setEditingStudent(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditingStudent(student);
    setForm({
      fullName: student.fullName,
      gender: student.gender,
      grade: student.grade,
      section: student.section,
      stream: student.stream,
      guardianName: student.guardianName,
      guardianPhone: student.guardianPhone,
      status: student.status,
      tuitionTotal: student.tuitionTotal,
      tuitionPaid: student.tuitionPaid,
    });
    setModalOpen(true);
  };

  const handleGradeChange = (newGrade) => {
    const isPrep = newGrade === 'Grade 11' || newGrade === 'Grade 12';
    setForm((prev) => ({
      ...prev,
      grade: newGrade,
      stream: isPrep ? (prev.stream === 'General' ? 'Natural Science' : prev.stream) : 'General',
      tuitionTotal: isPrep ? 14000 : 12500,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    if (editingStudent) {
      updateStudent(editingStudent.id, {
        ...form,
        tuitionTotal: Number(form.tuitionTotal),
        tuitionPaid: Number(form.tuitionPaid),
      });
    } else {
      addStudent(form);
    }
    setModalOpen(false);
  };

  const exportCsv = () => {
    const headers = ['ID', 'Full Name', 'Gender', 'Grade', 'Section', 'Stream', 'Guardian', 'Phone', 'Status', 'Tuition Total', 'Tuition Paid'];
    const rows = filtered.map((s) => [
      s.id,
      `"${s.fullName}"`,
      s.gender,
      s.grade,
      s.section,
      s.stream,
      `"${s.guardianName}"`,
      s.guardianPhone,
      s.status,
      s.tuitionTotal,
      s.tuitionPaid,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'balcha-students-roster.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const viewedGrades = viewingStudent
    ? grades.filter((g) => g.studentId === viewingStudent.id)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="toolbar">
        <div className="toolbar-group">
          <div className="search-box">
            <Search size={15} />
            <input
              className="input"
              placeholder="Search name, ID, or guardian..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select className="select" value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
            <option value="All">All Grades</option>
            {GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          <select className="select" value={streamFilter} onChange={(e) => setStreamFilter(e.target.value)}>
            <option value="All">All Streams</option>
            {STREAMS.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="toolbar-group">
          <button className="btn btn-secondary" onClick={exportCsv}>
            <Download size={15} /> Export CSV
          </button>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={15} /> Enroll Student
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="erp-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Full Name</th>
              <th>Grade & Section</th>
              <th>Stream</th>
              <th>Guardian Contact</th>
              <th>Fee Status</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  No students match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((student) => {
                const feeStatus = getFeeStatus(student);
                return (
                  <tr key={student.id}>
                    <td style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 12.5 }}>{student.id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{student.fullName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{student.gender}</div>
                    </td>
                    <td>
                      <strong>{student.grade}</strong> · Sec {student.section}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          student.stream === 'Natural Science'
                            ? 'badge-indigo'
                            : student.stream === 'Social Science'
                            ? 'badge-amber'
                            : 'badge-slate'
                        }`}
                      >
                        {student.stream}
                      </span>
                    </td>
                    <td>
                      <div>{student.guardianName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{student.guardianPhone}</div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          feeStatus === 'Paid'
                            ? 'badge-green'
                            : feeStatus === 'Partial'
                            ? 'badge-amber'
                            : 'badge-red'
                        }`}
                      >
                        {feeStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${student.status === 'Active' ? 'badge-green' : 'badge-slate'}`}>
                        {student.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button className="icon-btn" title="View profile" onClick={() => setViewingStudent(student)}>
                          <Eye size={14} />
                        </button>
                        <button className="icon-btn" title="Edit student" onClick={() => openEdit(student)}>
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="icon-btn"
                          title="Delete student"
                          onClick={() => {
                            if (window.confirm(`Remove ${student.fullName} from roster?`)) {
                              deleteStudent(student.id);
                            }
                          }}
                        >
                          <Trash2 size={14} color="#dc2626" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <Modal
          title={editingStudent ? `Edit Student (${editingStudent.id})` : 'Enroll New Student'}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" form="student-form" type="submit">
                {editingStudent ? 'Save Changes' : 'Complete Enrollment'}
              </button>
            </>
          }
        >
          <form id="student-form" className="form-grid" onSubmit={handleSubmit}>
            <div className="form-field full">
              <label className="form-label">Full Name *</label>
              <input
                className="input"
                required
                placeholder="e.g. Kidist Workneh"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Gender</label>
              <select className="select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Status</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Grade Level</label>
              <select className="select" value={form.grade} onChange={(e) => handleGradeChange(e.target.value)}>
                {GRADES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Section</label>
              <select className="select" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>
                {SECTIONS.map((s) => (
                  <option key={s} value={s}>Section {s}</option>
                ))}
              </select>
            </div>

            <div className="form-field full">
              <label className="form-label">Academic Stream</label>
              <select className="select" value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })}>
                {STREAMS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Guardian Name *</label>
              <input
                className="input"
                required
                placeholder="Parent / Guardian full name"
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Guardian Phone *</label>
              <input
                className="input"
                required
                placeholder="+251 91 ..."
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Annual Tuition (ETB)</label>
              <input
                type="number"
                className="input"
                value={form.tuitionTotal}
                onChange={(e) => setForm({ ...form, tuitionTotal: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Initial Paid (ETB)</label>
              <input
                type="number"
                className="input"
                value={form.tuitionPaid}
                onChange={(e) => setForm({ ...form, tuitionPaid: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Profile Drawer Modal */}
      {viewingStudent && (
        <Modal
          title={`Student Profile — ${viewingStudent.fullName}`}
          onClose={() => setViewingStudent(null)}
          footer={
            <button className="btn btn-primary" onClick={() => setViewingStudent(null)}>
              Close
            </button>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, background: 'var(--bg-subtle)', padding: 14, borderRadius: 10, border: '1px solid var(--border-color)' }}>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Student ID</span><div style={{ fontWeight: 700 }}>{viewingStudent.id}</div></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Class</span><div style={{ fontWeight: 700 }}>{viewingStudent.grade} · Section {viewingStudent.section}</div></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Stream</span><div style={{ fontWeight: 700 }}>{viewingStudent.stream}</div></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Enrolled</span><div style={{ fontWeight: 700 }}>{viewingStudent.enrollmentDate}</div></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Guardian</span><div style={{ fontWeight: 700 }}>{viewingStudent.guardianName}</div></div>
              <div><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Phone</span><div style={{ fontWeight: 700 }}>{viewingStudent.guardianPhone}</div></div>
            </div>

            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 13.5 }}>Tuition Balance</h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span>Paid: <strong>{formatETB(viewingStudent.tuitionPaid)}</strong></span>
                <span>Balance: <strong style={{ color: '#d97706' }}>{formatETB(viewingStudent.tuitionTotal - viewingStudent.tuitionPaid)}</strong></span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.round((viewingStudent.tuitionPaid / viewingStudent.tuitionTotal) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 13.5 }}>Recorded Subject Scores</h4>
              {viewedGrades.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No subject scores recorded yet.</div>
              ) : (
                <div className="table-wrap">
                  <table className="erp-table">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Midterm</th>
                        <th>Lab/Assign</th>
                        <th>Final</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewedGrades.map((g) => (
                        <tr key={g.id}>
                          <td style={{ fontWeight: 600 }}>{g.subject}</td>
                          <td>{g.midterm}</td>
                          <td>{g.labAssign}</td>
                          <td>{g.finalExam}</td>
                          <td><strong>{g.midterm + g.labAssign + g.finalExam}%</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
