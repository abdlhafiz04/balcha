import { useMemo, useState } from 'react';
import { Edit2, Mail, Phone, Plus, Search, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { formatETB, useErp } from '../context/ErpContext';
import { GRADES } from '../data/initialData';

const DEPARTMENTS = ['Mathematics', 'Natural Sciences', 'Social Sciences', 'Languages', 'ICT & Technical'];

const EMPTY_TEACHER = {
  fullName: '',
  department: 'Mathematics',
  subject: '',
  qualification: 'B.Sc. / B.Ed.',
  assignedGrades: ['Grade 9', 'Grade 10'],
  phone: '',
  email: '',
  salary: 18500,
  status: 'Active',
};

export default function Teachers() {
  const { teachers, addTeacher, updateTeacher, deleteTeacher } = useErp();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_TEACHER);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter((t) => {
      if (deptFilter !== 'All' && t.department !== deptFilter) return false;
      if (q && !t.fullName.toLowerCase().includes(q) && !t.subject.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [teachers, search, deptFilter]);

  const totalMonthlyPayroll = teachers.reduce((sum, t) => sum + Number(t.salary || 0), 0);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_TEACHER);
    setModalOpen(true);
  };

  const openEdit = (teacher) => {
    setEditing(teacher);
    setForm({ ...teacher });
    setModalOpen(true);
  };

  const toggleGrade = (grade) => {
    setForm((prev) => {
      const exists = prev.assignedGrades.includes(grade);
      return {
        ...prev,
        assignedGrades: exists
          ? prev.assignedGrades.filter((g) => g !== grade)
          : [...prev.assignedGrades, grade],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    if (editing) {
      updateTeacher(editing.id, { ...form, salary: Number(form.salary) });
    } else {
      addTeacher(form);
    }
    setModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Faculty</div>
            <div className="kpi-value">{teachers.length}</div>
            <div className="kpi-foot">{teachers.filter((t) => t.status === 'Active').length} actively teaching</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Academic Departments</div>
            <div className="kpi-value">{DEPARTMENTS.length}</div>
            <div className="kpi-foot">Secondary & Preparatory divisions</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Monthly Faculty Payroll</div>
            <div className="kpi-value">{formatETB(totalMonthlyPayroll)}</div>
            <div className="kpi-foot">Estimated gross salary commitment</div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <div className="search-box">
            <Search size={15} />
            <input
              className="input"
              placeholder="Search teacher or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={15} /> Add Faculty Member
        </button>
      </div>

      <div className="table-wrap">
        <table className="erp-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name & Qualification</th>
              <th>Department & Subject</th>
              <th>Assigned Grades</th>
              <th>Contact</th>
              <th>Monthly Salary</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id}>
                <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{t.id}</td>
                <td>
                  <div style={{ fontWeight: 700 }}>{t.fullName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.qualification}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{t.subject}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.department}</div>
                </td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {t.assignedGrades.map((g) => (
                      <span key={g} className="badge badge-blue">{g.replace('Grade ', 'G')}</span>
                    ))}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5 }}>
                    <Phone size={12} color="#64748b" /> {t.phone}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)' }}>
                    <Mail size={12} color="#64748b" /> {t.email}
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{formatETB(t.salary)}</td>
                <td>
                  <span className={`badge ${t.status === 'Active' ? 'badge-green' : 'badge-amber'}`}>
                    {t.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    <button className="icon-btn" onClick={() => openEdit(t)} title="Edit">
                      <Edit2 size={14} />
                    </button>
                    <button
                      className="icon-btn"
                      title="Delete"
                      onClick={() => {
                        if (window.confirm(`Remove ${t.fullName}?`)) deleteTeacher(t.id);
                      }}
                    >
                      <Trash2 size={14} color="#dc2626" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal
          title={editing ? `Edit Faculty — ${editing.fullName}` : 'Add Faculty Member'}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" form="teacher-form" type="submit">
                {editing ? 'Save Changes' : 'Add Teacher'}
              </button>
            </>
          }
        >
          <form id="teacher-form" className="form-grid" onSubmit={handleSubmit}>
            <div className="form-field full">
              <label className="form-label">Full Name *</label>
              <input
                className="input"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Ato Dawit Hailu"
              />
            </div>

            <div className="form-field">
              <label className="form-label">Department</label>
              <select className="select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Primary Subject *</label>
              <input
                className="input"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g. Mathematics"
              />
            </div>

            <div className="form-field">
              <label className="form-label">Qualification</label>
              <input
                className="input"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Monthly Salary (ETB)</label>
              <input
                type="number"
                className="input"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+251 91 ..."
              />
            </div>

            <div className="form-field">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@balchaschool.edu.et"
              />
            </div>

            <div className="form-field">
              <label className="form-label">Status</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>

            <div className="form-field full">
              <label className="form-label">Assigned Grade Levels</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                {GRADES.map((g) => {
                  const checked = form.assignedGrades.includes(g);
                  return (
                    <button
                      type="button"
                      key={g}
                      className={`btn btn-sm ${checked ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => toggleGrade(g)}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
