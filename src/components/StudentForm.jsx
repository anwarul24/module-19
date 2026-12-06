import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, PencilLine, UserPlus, X } from 'lucide-react';
import { DEPARTMENTS, SEMESTERS } from '../features/students/studentAPI';
import {
  addStudent,
  cancelEditingStudent,
  selectAllStudents,
  selectEditingStudent,
  updateStudent,
} from '../features/students/studentSlice';

function computeNextStudentId(students) {
  const numericIds = students
    .map((student) => {
      const match = String(student.studentId || '').match(/(\d+)$/);
      return match ? Number(match[1]) : 0;
    })
    .filter((num) => num > 0);

  const nextNum = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1001;
  return `STU-${nextNum}`;
}

export default function StudentForm() {
  const dispatch = useDispatch();
  const students = useSelector(selectAllStudents);
  const editingStudent = useSelector(selectEditingStudent);

  const suggestedStudentId = useMemo(() => computeNextStudentId(students), [students]);

  const [formData, setFormData] = useState({
    studentId: suggestedStudentId,
    name: '',
    email: '',
    department: DEPARTMENTS[0],
    semester: SEMESTERS[0],
  });
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (editingStudent) {
      setFormData({
        studentId: editingStudent.studentId,
        name: editingStudent.name,
        email: editingStudent.email,
        department: editingStudent.department,
        semester: editingStudent.semester,
      });
      setErrors({});
    } else {
      setFormData((prev) => ({
        studentId: suggestedStudentId,
        name: '',
        email: '',
        department: prev.department || DEPARTMENTS[0],
        semester: prev.semester || SEMESTERS[0],
      }));
      setErrors({});
    }
  }, [editingStudent, suggestedStudentId]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(''), 3000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const validate = () => {
    const nextErrors = {};
    const trimmedId = formData.studentId.trim();
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedId) {
      nextErrors.studentId = 'Student ID is required.';
    } else {
      const duplicate = students.some(
        (student) =>
          student.studentId.toLowerCase() === trimmedId.toLowerCase() &&
          student.id !== editingStudent?.id
      );
      if (duplicate) {
        nextErrors.studentId = 'This Student ID already exists.';
      }
    }

    if (!trimmedName) {
      nextErrors.name = 'Student name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!formData.department) {
      nextErrors.department = 'Department is required.';
    }

    if (!formData.semester) {
      nextErrors.semester = 'Semester is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    if (editingStudent) {
      dispatch(
        updateStudent({
          id: editingStudent.id,
          ...formData,
        })
      );
      setFeedback(`Updated "${formData.name.trim()}" successfully.`);
    } else {
      dispatch(addStudent(formData));
      setFeedback(`Added "${formData.name.trim()}" to the directory.`);
      setFormData({
        studentId: computeNextStudentId([
          ...students,
          { studentId: formData.studentId.trim() },
        ]),
        name: '',
        email: '',
        department: DEPARTMENTS[0],
        semester: SEMESTERS[0],
      });
    }
  };

  const handleCancelEdit = () => {
    dispatch(cancelEditingStudent());
    setErrors({});
  };

  return (
    <aside className="card form-card" aria-label={editingStudent ? 'Edit student' : 'Add student'}>
      <div className="card-header">
        <div className="card-title-group">
          <span className={`card-icon ${editingStudent ? 'is-editing' : ''}`}>
            {editingStudent ? <PencilLine size={18} /> : <UserPlus size={18} />}
          </span>
          <div>
            <h2>{editingStudent ? 'Update Student' : 'Add New Student'}</h2>
            <p className="card-subtitle">
              {editingStudent
                ? `Editing ${editingStudent.studentId}`
                : 'Enroll a student into Redux global state'}
            </p>
          </div>
        </div>
        {editingStudent && (
          <button
            type="button"
            className="icon-btn"
            onClick={handleCancelEdit}
            aria-label="Cancel editing"
            title="Cancel editing"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {feedback && (
        <div className="feedback-banner" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <form className="student-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="student-id-input">Student ID</label>
          <input
            id="student-id-input"
            type="text"
            className={`text-input ${errors.studentId ? 'has-error' : ''}`}
            placeholder="e.g. STU-1011"
            value={formData.studentId}
            onChange={handleChange('studentId')}
          />
          {errors.studentId && <span className="field-error">{errors.studentId}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="student-name-input">Full Name</label>
          <input
            id="student-name-input"
            type="text"
            className={`text-input ${errors.name ? 'has-error' : ''}`}
            placeholder="e.g. Aisha Rahman"
            value={formData.name}
            onChange={handleChange('name')}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="student-email-input">Email Address</label>
          <input
            id="student-email-input"
            type="email"
            className={`text-input ${errors.email ? 'has-error' : ''}`}
            placeholder="e.g. aisha.rahman@university.edu"
            value={formData.email}
            onChange={handleChange('email')}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label htmlFor="student-department-select">Department</label>
            <select
              id="student-department-select"
              className={`select-input ${errors.department ? 'has-error' : ''}`}
              value={formData.department}
              onChange={handleChange('department')}
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && <span className="field-error">{errors.department}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="student-semester-select">Semester</label>
            <select
              id="student-semester-select"
              className={`select-input ${errors.semester ? 'has-error' : ''}`}
              value={formData.semester}
              onChange={handleChange('semester')}
            >
              {SEMESTERS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
            {errors.semester && <span className="field-error">{errors.semester}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingStudent ? 'Save Changes' : 'Add Student'}
          </button>
          {editingStudent && (
            <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </aside>
  );
}
