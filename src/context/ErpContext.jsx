import { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ATTENDANCE,
  INITIAL_BOOKS,
  INITIAL_CLASSES,
  INITIAL_GRADES,
  INITIAL_NOTICES,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  INITIAL_TIMETABLE,
  INITIAL_TRANSACTIONS,
  SCHOOL_INFO,
} from '../data/initialData';

const STORAGE_KEY = 'balcha_school_erp_v1';

const ErpContext = createContext(null);

export function formatETB(amount) {
  return `${Number(amount || 0).toLocaleString('en-US')} ETB`;
}

export function computeLetterGrade(score) {
  if (score >= 90) return { letter: 'A+', gpa: 4.0, remark: 'Distinction' };
  if (score >= 85) return { letter: 'A', gpa: 4.0, remark: 'Excellent' };
  if (score >= 75) return { letter: 'B+', gpa: 3.5, remark: 'Very Good' };
  if (score >= 65) return { letter: 'B', gpa: 3.0, remark: 'Good' };
  if (score >= 55) return { letter: 'C', gpa: 2.0, remark: 'Satisfactory' };
  if (score >= 50) return { letter: 'D', gpa: 1.0, remark: 'Pass' };
  return { letter: 'F', gpa: 0.0, remark: 'Needs Improvement' };
}

export function getFeeStatus(student) {
  if (student.tuitionPaid >= student.tuitionTotal) return 'Paid';
  if (student.tuitionPaid > 0) return 'Partial';
  return 'Unpaid';
}

function getInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.students && parsed.teachers) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    schoolInfo: SCHOOL_INFO,
    currentRole: 'Principal / Admin',
    students: INITIAL_STUDENTS,
    teachers: INITIAL_TEACHERS,
    classes: INITIAL_CLASSES,
    timetable: INITIAL_TIMETABLE,
    grades: INITIAL_GRADES,
    attendance: INITIAL_ATTENDANCE,
    transactions: INITIAL_TRANSACTIONS,
    books: INITIAL_BOOKS,
    notices: INITIAL_NOTICES,
    activities: [
      { id: 'ACT-1', time: 'Today, 08:35 AM', text: 'Grade 12A morning attendance submitted (100% present)', type: 'attendance' },
      { id: 'ACT-2', time: 'Yesterday', text: 'Tuition payment recorded for Sara Tesfaye (5,000 ETB)', type: 'finance' },
      { id: 'ACT-3', time: '2 days ago', text: 'Mock Exam schedule posted for Preparatory Wing', type: 'notice' },
    ],
  };
}

export function ErpProvider({ children }) {
  const [state, setState] = useState(getInitialState);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const notify = (message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  const logActivity = (text, type = 'general') => {
    return {
      id: `ACT-${Date.now()}`,
      time: 'Just now',
      text,
      type,
    };
  };

  const setRole = (role) => {
    setState((prev) => ({ ...prev, currentRole: role }));
    notify(`Switched active view to ${role}`, 'info');
  };

  const updateSchoolInfo = (updates) => {
    setState((prev) => ({
      ...prev,
      schoolInfo: { ...prev.schoolInfo, ...updates },
      activities: [logActivity('Updated school profile & academic settings', 'settings'), ...prev.activities.slice(0, 14)],
    }));
    notify('School settings saved');
  };

  // Students CRUD
  const addStudent = (studentData) => {
    const nextNum = state.students.length + 1;
    const id = `BSP-2026-${String(nextNum).padStart(3, '0')}`;
    const newStudent = {
      ...studentData,
      id,
      enrollmentDate: new Date().toISOString().slice(0, 10),
      tuitionTotal: Number(studentData.tuitionTotal) || 12500,
      tuitionPaid: Number(studentData.tuitionPaid) || 0,
    };
    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      activities: [logActivity(`Enrolled new student ${newStudent.fullName} (${newStudent.grade} ${newStudent.section})`, 'student'), ...prev.activities.slice(0, 14)],
    }));
    notify(`Enrolled ${newStudent.fullName} (${id})`);
  };

  const updateStudent = (id, updates) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      activities: [logActivity(`Updated student profile for ${updates.fullName || id}`, 'student'), ...prev.activities.slice(0, 14)],
    }));
    notify('Student record updated');
  };

  const deleteStudent = (id) => {
    const target = state.students.find((s) => s.id === id);
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
      grades: prev.grades.filter((g) => g.studentId !== id),
      activities: [logActivity(`Removed student ${target?.fullName || id}`, 'student'), ...prev.activities.slice(0, 14)],
    }));
    notify('Student record removed', 'info');
  };

  // Teachers CRUD
  const addTeacher = (teacherData) => {
    const id = `TCH-${101 + state.teachers.length}`;
    const newTeacher = { ...teacherData, id, salary: Number(teacherData.salary) || 18000 };
    setState((prev) => ({
      ...prev,
      teachers: [newTeacher, ...prev.teachers],
      activities: [logActivity(`Added faculty member ${newTeacher.fullName} (${newTeacher.subject})`, 'teacher'), ...prev.activities.slice(0, 14)],
    }));
    notify(`Added ${newTeacher.fullName}`);
  };

  const updateTeacher = (id, updates) => {
    setState((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
    notify('Faculty record updated');
  };

  const deleteTeacher = (id) => {
    setState((prev) => ({
      ...prev,
      teachers: prev.teachers.filter((t) => t.id !== id),
    }));
    notify('Faculty record removed', 'info');
  };

  // Timetable update
  const updateTimetableSlot = (classId, day, periodIdx, subjectName) => {
    setState((prev) => {
      const currentClass = prev.timetable[classId] || {
        Monday: Array(6).fill('Free Period'),
        Tuesday: Array(6).fill('Free Period'),
        Wednesday: Array(6).fill('Free Period'),
        Thursday: Array(6).fill('Free Period'),
        Friday: Array(6).fill('Free Period'),
      };
      const updatedDay = [...currentClass[day]];
      updatedDay[periodIdx] = subjectName;
      return {
        ...prev,
        timetable: {
          ...prev.timetable,
          [classId]: { ...currentClass, [day]: updatedDay },
        },
      };
    });
    notify('Timetable slot updated');
  };

  // Attendance
  const saveAttendanceRecord = (date, updatesMap) => {
    setState((prev) => ({
      ...prev,
      attendance: {
        ...prev.attendance,
        [date]: {
          ...(prev.attendance[date] || {}),
          ...updatesMap,
        },
      },
      activities: [logActivity(`Saved attendance register for ${date}`, 'attendance'), ...prev.activities.slice(0, 14)],
    }));
    notify(`Attendance saved for ${date}`);
  };

  // Grades
  const upsertGrade = ({ studentId, subject, midterm, labAssign, finalExam }) => {
    setState((prev) => {
      const existing = prev.grades.find((g) => g.studentId === studentId && g.subject === subject);
      let nextGrades;
      if (existing) {
        nextGrades = prev.grades.map((g) =>
          g.id === existing.id
            ? { ...g, midterm: Number(midterm), labAssign: Number(labAssign), finalExam: Number(finalExam) }
            : g
        );
      } else {
        nextGrades = [
          ...prev.grades,
          {
            id: `GRD-${Date.now()}`,
            studentId,
            subject,
            midterm: Number(midterm),
            labAssign: Number(labAssign),
            finalExam: Number(finalExam),
          },
        ];
      }
      return {
        ...prev,
        grades: nextGrades,
        activities: [logActivity(`Updated ${subject} score for ${studentId}`, 'grade'), ...prev.activities.slice(0, 14)],
      };
    });
    notify('Grade saved');
  };

  // Finance
  const recordStudentPayment = (studentId, amount, method) => {
    const payAmount = Number(amount);
    if (!payAmount || payAmount <= 0) return;
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;

    const newTrx = {
      id: `TRX-${5001 + state.transactions.length}`,
      date: new Date().toISOString().slice(0, 10),
      type: 'Income',
      category: 'Tuition Fee',
      description: `Tuition payment - ${student.fullName} (${student.id})`,
      amount: payAmount,
      method: method || 'CBE Birr',
    };

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, tuitionPaid: Math.min(s.tuitionTotal, s.tuitionPaid + payAmount) } : s
      ),
      transactions: [newTrx, ...prev.transactions],
      activities: [logActivity(`Recorded ${formatETB(payAmount)} fee payment for ${student.fullName}`, 'finance'), ...prev.activities.slice(0, 14)],
    }));
    notify(`Payment of ${formatETB(payAmount)} recorded`);
  };

  const addTransaction = (trxData) => {
    const newTrx = {
      ...trxData,
      id: `TRX-${5001 + state.transactions.length}`,
      amount: Number(trxData.amount),
      date: trxData.date || new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      transactions: [newTrx, ...prev.transactions],
      activities: [logActivity(`${newTrx.type}: ${newTrx.description} (${formatETB(newTrx.amount)})`, 'finance'), ...prev.activities.slice(0, 14)],
    }));
    notify(`${newTrx.type} transaction recorded`);
  };

  // Library
  const toggleBookLoan = (bookId, studentId) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) => {
        if (b.id !== bookId) return b;
        if (studentId) {
          return { ...b, borrower: studentId, available: Math.max(0, b.available - 1) };
        }
        return { ...b, borrower: '', available: Math.min(b.copies, b.available + 1) };
      }),
    }));
    notify(studentId ? 'Book issued to student' : 'Book returned to library');
  };

  const addBook = (bookData) => {
    const copies = Number(bookData.copies) || 1;
    const newBook = {
      ...bookData,
      id: `LIB-${String(state.books.length + 1).padStart(2, '0')}`,
      copies,
      available: copies,
      borrower: '',
    };
    setState((prev) => ({ ...prev, books: [newBook, ...prev.books] }));
    notify(`Added "${newBook.title}" to library`);
  };

  // Notices
  const addNotice = (noticeData) => {
    const newNotice = {
      ...noticeData,
      id: `NTC-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      notices: [newNotice, ...prev.notices],
      activities: [logActivity(`Published notice: ${newNotice.title}`, 'notice'), ...prev.activities.slice(0, 14)],
    }));
    notify('Notice published to school board');
  };

  const deleteNotice = (id) => {
    setState((prev) => ({ ...prev, notices: prev.notices.filter((n) => n.id !== id) }));
    notify('Notice removed', 'info');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      schoolInfo: SCHOOL_INFO,
      currentRole: 'Principal / Admin',
      students: INITIAL_STUDENTS,
      teachers: INITIAL_TEACHERS,
      classes: INITIAL_CLASSES,
      timetable: INITIAL_TIMETABLE,
      grades: INITIAL_GRADES,
      attendance: INITIAL_ATTENDANCE,
      transactions: INITIAL_TRANSACTIONS,
      books: INITIAL_BOOKS,
      notices: INITIAL_NOTICES,
      activities: [
        { id: 'ACT-RESET', time: 'Just now', text: 'Demo school database restored to defaults', type: 'settings' },
      ],
    });
    notify('Demo data restored');
  };

  return (
    <ErpContext.Provider
      value={{
        ...state,
        toast,
        setRole,
        updateSchoolInfo,
        addStudent,
        updateStudent,
        deleteStudent,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        updateTimetableSlot,
        saveAttendanceRecord,
        upsertGrade,
        recordStudentPayment,
        addTransaction,
        toggleBookLoan,
        addBook,
        addNotice,
        deleteNotice,
        resetDemoData,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}
