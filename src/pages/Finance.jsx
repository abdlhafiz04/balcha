import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CreditCard, Plus } from 'lucide-react';
import Modal from '../components/Modal';
import { formatETB, getFeeStatus, useErp } from '../context/ErpContext';

export default function Finance() {
  const { students, transactions, recordStudentPayment, addTransaction } = useErp();

  const [tab, setTab] = useState('fees');
  const [payingStudent, setPayingStudent] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('CBE Birr');

  const [trxOpen, setTrxOpen] = useState(false);
  const [trxForm, setTrxForm] = useState({
    type: 'Expense',
    category: 'Utilities & ICT',
    description: '',
    amount: '',
    method: 'Bank Transfer',
  });

  const totalBilled = students.reduce((s, st) => s + st.tuitionTotal, 0);
  const totalCollected = students.reduce((s, st) => s + st.tuitionPaid, 0);
  const totalIncome = transactions.filter((t) => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);

  const openPaymentModal = (student) => {
    const remaining = Math.max(0, student.tuitionTotal - student.tuitionPaid);
    setPayingStudent(student);
    setPayAmount(String(remaining));
    setPayMethod('CBE Birr');
  };

  const handlePaySubmit = (e) => {
    e.preventDefault();
    if (!payingStudent) return;
    recordStudentPayment(payingStudent.id, Number(payAmount), payMethod);
    setPayingStudent(null);
  };

  const handleTrxSubmit = (e) => {
    e.preventDefault();
    if (!trxForm.description.trim() || !trxForm.amount) return;
    addTransaction(trxForm);
    setTrxForm({
      type: 'Expense',
      category: 'Utilities & ICT',
      description: '',
      amount: '',
      method: 'Bank Transfer',
    });
    setTrxOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Expected Annual Tuition</div>
            <div className="kpi-value">{formatETB(totalBilled)}</div>
            <div className="kpi-foot">{students.length} enrolled accounts</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Tuition Collected</div>
            <div className="kpi-value" style={{ color: '#059669' }}>{formatETB(totalCollected)}</div>
            <div className="kpi-foot">Outstanding: {formatETB(totalBilled - totalCollected)}</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Ledger Income</div>
            <div className="kpi-value" style={{ color: '#2563eb' }}>{formatETB(totalIncome)}</div>
            <div className="kpi-foot">Tuition, exam & lab fees</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Operating Expenses</div>
            <div className="kpi-value" style={{ color: '#dc2626' }}>{formatETB(totalExpense)}</div>
            <div className="kpi-foot">Payroll, labs & campus utilities</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="tabs-bar">
          <button className={`tab-btn ${tab === 'fees' ? 'active' : ''}`} onClick={() => setTab('fees')}>
            Student Fee Accounts
          </button>
          <button className={`tab-btn ${tab === 'ledger' ? 'active' : ''}`} onClick={() => setTab('ledger')}>
            Income & Expense Ledger
          </button>
        </div>

        <button className="btn btn-primary" onClick={() => setTrxOpen(true)}>
          <Plus size={15} /> Record Income / Expense
        </button>
      </div>

      {tab === 'fees' && (
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Grade & Section</th>
                <th>Annual Fee</th>
                <th>Paid</th>
                <th>Balance Due</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((stu) => {
                const balance = Math.max(0, stu.tuitionTotal - stu.tuitionPaid);
                const status = getFeeStatus(stu);
                return (
                  <tr key={stu.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{stu.fullName}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{stu.id}</div>
                    </td>
                    <td>{stu.grade} · Sec {stu.section}</td>
                    <td>{formatETB(stu.tuitionTotal)}</td>
                    <td style={{ color: '#059669', fontWeight: 600 }}>{formatETB(stu.tuitionPaid)}</td>
                    <td style={{ color: balance > 0 ? '#d97706' : 'var(--text-muted)', fontWeight: 600 }}>
                      {formatETB(balance)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          status === 'Paid' ? 'badge-green' : status === 'Partial' ? 'badge-amber' : 'badge-red'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {balance > 0 ? (
                        <button className="btn btn-primary btn-sm" onClick={() => openPaymentModal(stu)}>
                          <CreditCard size={13} /> Collect Fee
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Settled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'ledger' && (
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Ref ID</th>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Description</th>
                <th>Method</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{t.id}</td>
                  <td>{t.date}</td>
                  <td>
                    <span className={`badge ${t.type === 'Income' ? 'badge-green' : 'badge-red'}`}>
                      {t.type === 'Income' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                      {t.type}
                    </span>
                  </td>
                  <td>{t.category}</td>
                  <td style={{ fontWeight: 500 }}>{t.description}</td>
                  <td>{t.method}</td>
                  <td
                    style={{
                      textAlign: 'right',
                      fontWeight: 700,
                      color: t.type === 'Income' ? '#059669' : '#dc2626',
                    }}
                  >
                    {t.type === 'Income' ? '+' : '-'}{formatETB(t.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Fee Payment Modal */}
      {payingStudent && (
        <Modal
          title={`Collect Tuition Fee — ${payingStudent.fullName}`}
          onClose={() => setPayingStudent(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setPayingStudent(null)}>Cancel</button>
              <button className="btn btn-primary" form="pay-form" type="submit">Confirm Payment</button>
            </>
          }
        >
          <form id="pay-form" className="form-grid" onSubmit={handlePaySubmit}>
            <div className="form-field full">
              <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', fontSize: 13 }}>
                Outstanding Balance: <strong>{formatETB(payingStudent.tuitionTotal - payingStudent.tuitionPaid)}</strong>
              </div>
            </div>
            <div className="form-field">
              <label className="form-label">Payment Amount (ETB) *</label>
              <input
                type="number"
                min={1}
                max={payingStudent.tuitionTotal - payingStudent.tuitionPaid}
                required
                className="input"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Payment Method</label>
              <select className="select" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                <option value="CBE Birr">CBE Birr</option>
                <option value="Telebirr">Telebirr</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="School Cashier">School Cashier</option>
              </select>
            </div>
          </form>
        </Modal>
      )}

      {/* Add General Transaction Modal */}
      {trxOpen && (
        <Modal
          title="Record Financial Transaction"
          onClose={() => setTrxOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setTrxOpen(false)}>Cancel</button>
              <button className="btn btn-primary" form="trx-form" type="submit">Save Entry</button>
            </>
          }
        >
          <form id="trx-form" className="form-grid" onSubmit={handleTrxSubmit}>
            <div className="form-field">
              <label className="form-label">Type</label>
              <select className="select" value={trxForm.type} onChange={(e) => setTrxForm({ ...trxForm, type: e.target.value })}>
                <option value="Expense">Expense</option>
                <option value="Income">Income</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Category</label>
              <select className="select" value={trxForm.category} onChange={(e) => setTrxForm({ ...trxForm, category: e.target.value })}>
                <option value="Payroll">Payroll</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Utilities & ICT">Utilities & ICT</option>
                <option value="Facilities & Maintenance">Facilities & Maintenance</option>
                <option value="Exam & Lab Fee">Exam & Lab Fee</option>
                <option value="Grants & Donations">Grants & Donations</option>
              </select>
            </div>

            <div className="form-field full">
              <label className="form-label">Description *</label>
              <input
                className="input"
                required
                placeholder="e.g. Science lab microscope maintenance"
                value={trxForm.description}
                onChange={(e) => setTrxForm({ ...trxForm, description: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Amount (ETB) *</label>
              <input
                type="number"
                min={1}
                required
                className="input"
                value={trxForm.amount}
                onChange={(e) => setTrxForm({ ...trxForm, amount: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Payment Method</label>
              <select className="select" value={trxForm.method} onChange={(e) => setTrxForm({ ...trxForm, method: e.target.value })}>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="School Check">School Check</option>
                <option value="Cashier">Cashier</option>
                <option value="CBE Birr">CBE Birr</option>
              </select>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
