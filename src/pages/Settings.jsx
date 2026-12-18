import { useState } from 'react';
import { Download, RotateCcw, Save } from 'lucide-react';
import { useErp } from '../context/ErpContext';

export default function Settings() {
  const { schoolInfo, updateSchoolInfo, resetDemoData, students, teachers, transactions } = useErp();
  const [form, setForm] = useState({ ...schoolInfo });

  const handleSave = (e) => {
    e.preventDefault();
    updateSchoolInfo(form);
  };

  const exportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      schoolInfo,
      students,
      teachers,
      transactions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'balcha-erp-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid-asymmetric">
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">School Identity & Academic Calendar</h3>
            <p className="card-subtitle">These details appear on official transcripts and reports</p>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleSave}>
          <div className="form-field full">
            <label className="form-label">Official School Name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Short Display Name</label>
            <input
              className="input"
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Principal Name</label>
            <input
              className="input"
              value={form.principal}
              onChange={(e) => setForm({ ...form, principal: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Academic Year</label>
            <input
              className="input"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Active Term / Semester</label>
            <select
              className="select"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
            >
              <option value="Semester I">Semester I</option>
              <option value="Semester II">Semester II</option>
              <option value="Summer Intensive">Summer Intensive</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Phone</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Email</label>
            <input
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="form-field full">
            <label className="form-label">School Motto</label>
            <input
              className="input"
              value={form.motto}
              onChange={(e) => setForm({ ...form, motto: e.target.value })}
            />
          </div>

          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 }}>
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> Save School Profile
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <h3 className="card-title">Data & Backup Management</h3>
            <p className="card-subtitle">All edits persist automatically in browser storage</p>
          </div>
        </div>

        <div style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', fontSize: 13 }}>
          <div><strong>{students.length}</strong> Student Records</div>
          <div><strong>{teachers.length}</strong> Faculty Records</div>
          <div><strong>{transactions.length}</strong> Financial Transactions</div>
        </div>

        <button className="btn btn-secondary" onClick={exportBackup}>
          <Download size={15} /> Download JSON Backup
        </button>

        <button
          className="btn btn-danger"
          onClick={() => {
            if (window.confirm('Restore all demo data for Balcha Secondary & Preparatory School?')) {
              resetDemoData();
            }
          }}
        >
          <RotateCcw size={15} /> Reset Demo Data
        </button>
      </div>
    </div>
  );
}
