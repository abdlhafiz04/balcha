import { useState } from 'react';
import { BookOpen, Megaphone, Plus, RotateCcw, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { useErp } from '../context/ErpContext';

export default function LibraryNotices() {
  const { books, notices, students, toggleBookLoan, addBook, addNotice, deleteNotice } = useErp();

  const [tab, setTab] = useState('notices');
  const [noticeModal, setNoticeModal] = useState(false);
  const [bookModal, setBookModal] = useState(false);
  const [borrowModalBook, setBorrowModalBook] = useState(null);
  const [selectedBorrower, setSelectedBorrower] = useState(students[0]?.id || '');

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    audience: 'All School',
    priority: 'Normal',
    author: 'Principal Office',
    body: '',
  });

  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    category: 'Natural Science',
    copies: 10,
  });

  const handleNoticeSubmit = (e) => {
    e.preventDefault();
    if (!noticeForm.title.trim()) return;
    addNotice(noticeForm);
    setNoticeForm({
      title: '',
      audience: 'All School',
      priority: 'Normal',
      author: 'Principal Office',
      body: '',
    });
    setNoticeModal(false);
  };

  const handleBookSubmit = (e) => {
    e.preventDefault();
    if (!bookForm.title.trim()) return;
    addBook(bookForm);
    setBookForm({ title: '', author: '', category: 'Natural Science', copies: 10 });
    setBookModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="tabs-bar">
          <button className={`tab-btn ${tab === 'notices' ? 'active' : ''}`} onClick={() => setTab('notices')}>
            School Notice Board ({notices.length})
          </button>
          <button className={`tab-btn ${tab === 'library' ? 'active' : ''}`} onClick={() => setTab('library')}>
            Library Catalog ({books.length})
          </button>
        </div>

        {tab === 'notices' ? (
          <button className="btn btn-primary" onClick={() => setNoticeModal(true)}>
            <Plus size={15} /> Publish Notice
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setBookModal(true)}>
            <Plus size={15} /> Add Textbook / Reference
          </button>
        )}
      </div>

      {tab === 'notices' && (
        <div className="grid-2">
          {notices.map((n) => (
            <div className="card" key={n.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <Megaphone size={16} color={n.priority === 'High' ? '#dc2626' : '#059669'} />
                  <span className={`badge ${n.priority === 'High' ? 'badge-red' : 'badge-green'}`}>
                    {n.priority} Priority
                  </span>
                  <span className="badge badge-blue">{n.audience}</span>
                </div>
                <button
                  className="icon-btn"
                  title="Delete notice"
                  onClick={() => deleteNotice(n.id)}
                >
                  <Trash2 size={14} color="#dc2626" />
                </button>
              </div>
              <h3 style={{ margin: 0, fontSize: 15.5 }}>{n.title}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>{n.body}</p>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 'auto', paddingTop: 6 }}>
                Posted by <strong>{n.author}</strong> · {n.date}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'library' && (
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title & Author</th>
                <th>Category</th>
                <th>Availability</th>
                <th>Last Borrower</th>
                <th style={{ textAlign: 'right' }}>Circulation</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => {
                const borrowerObj = students.find((s) => s.id === b.borrower);
                return (
                  <tr key={b.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{b.id}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                        <BookOpen size={15} color="#4f46e5" />
                        {b.title}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.author}</div>
                    </td>
                    <td><span className="badge badge-slate">{b.category}</span></td>
                    <td>
                      <strong>{b.available}</strong> / {b.copies} copies
                    </td>
                    <td>
                      {borrowerObj ? `${borrowerObj.fullName} (${borrowerObj.id})` : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        {b.available > 0 && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setBorrowModalBook(b);
                              setSelectedBorrower(students[0]?.id || '');
                            }}
                          >
                            Issue Copy
                          </button>
                        )}
                        {b.available < b.copies && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => toggleBookLoan(b.id, '')}
                          >
                            <RotateCcw size={13} /> Return
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* New Notice Modal */}
      {noticeModal && (
        <Modal
          title="Publish Campus Notice"
          onClose={() => setNoticeModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setNoticeModal(false)}>Cancel</button>
              <button className="btn btn-primary" form="notice-form" type="submit">Publish Notice</button>
            </>
          }
        >
          <form id="notice-form" className="form-grid" onSubmit={handleNoticeSubmit}>
            <div className="form-field full">
              <label className="form-label">Headline *</label>
              <input
                className="input"
                required
                value={noticeForm.title}
                onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                placeholder="e.g. Parent-Teacher Conference Schedule"
              />
            </div>

            <div className="form-field">
              <label className="form-label">Audience</label>
              <select
                className="select"
                value={noticeForm.audience}
                onChange={(e) => setNoticeForm({ ...noticeForm, audience: e.target.value })}
              >
                <option value="All School">All School</option>
                <option value="Secondary (G9–10)">Secondary (G9–10)</option>
                <option value="Preparatory (G11–12)">Preparatory (G11–12)</option>
                <option value="Teachers & Staff">Teachers & Staff</option>
                <option value="Parents & Students">Parents & Students</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Priority</label>
              <select
                className="select"
                value={noticeForm.priority}
                onChange={(e) => setNoticeForm({ ...noticeForm, priority: e.target.value })}
              >
                <option value="Normal">Normal</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="form-field full">
              <label className="form-label">Message Details *</label>
              <textarea
                rows={4}
                required
                className="textarea"
                value={noticeForm.body}
                onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })}
                placeholder="Enter full announcement details..."
              />
            </div>
          </form>
        </Modal>
      )}

      {/* New Book Modal */}
      {bookModal && (
        <Modal
          title="Add Library Book"
          onClose={() => setBookModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setBookModal(false)}>Cancel</button>
              <button className="btn btn-primary" form="book-form" type="submit">Add Book</button>
            </>
          }
        >
          <form id="book-form" className="form-grid" onSubmit={handleBookSubmit}>
            <div className="form-field full">
              <label className="form-label">Book Title *</label>
              <input
                className="input"
                required
                value={bookForm.title}
                onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Author / Publisher *</label>
              <input
                className="input"
                required
                value={bookForm.author}
                onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Category</label>
              <select
                className="select"
                value={bookForm.category}
                onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
              >
                <option value="Natural Science">Natural Science</option>
                <option value="Social Science">Social Science</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Languages">Languages</option>
                <option value="ICT">ICT</option>
              </select>
            </div>
            <div className="form-field full">
              <label className="form-label">Number of Copies</label>
              <input
                type="number"
                min={1}
                className="input"
                value={bookForm.copies}
                onChange={(e) => setBookForm({ ...bookForm, copies: Number(e.target.value) })}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Borrow Book Modal */}
      {borrowModalBook && (
        <Modal
          title={`Issue Book — ${borrowModalBook.title}`}
          onClose={() => setBorrowModalBook(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setBorrowModalBook(null)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  toggleBookLoan(borrowModalBook.id, selectedBorrower);
                  setBorrowModalBook(null);
                }}
              >
                Confirm Checkout
              </button>
            </>
          }
        >
          <div className="form-field">
            <label className="form-label">Select Borrowing Student</label>
            <select
              className="select"
              value={selectedBorrower}
              onChange={(e) => setSelectedBorrower(e.target.value)}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.grade} {s.section} — {s.id})
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
}
