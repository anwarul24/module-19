import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, X } from 'lucide-react';
import {
  cancelDeleteStudent,
  deleteStudent,
  selectDeleteTargetStudent,
} from '../features/students/studentSlice';

export default function ConfirmDialog() {
  const dispatch = useDispatch();
  const targetStudent = useSelector(selectDeleteTargetStudent);

  useEffect(() => {
    if (!targetStudent) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        dispatch(cancelDeleteStudent());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [targetStudent, dispatch]);

  if (!targetStudent) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={() => dispatch(cancelDeleteStudent())}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-description"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-icon-danger">
            <AlertTriangle size={20} aria-hidden="true" />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => dispatch(cancelDeleteStudent())}
            aria-label="Close confirmation dialog"
          >
            <X size={16} />
          </button>
        </div>

        <h3 id="confirm-delete-title">Delete Student Record?</h3>
        <p id="confirm-delete-description">
          Are you sure you want to remove <strong>{targetStudent.name}</strong> (
          <span className="mono-inline">{targetStudent.studentId}</span>, {targetStudent.department})?
          This action cannot be undone.
        </p>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => dispatch(cancelDeleteStudent())}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => dispatch(deleteStudent(targetStudent.id))}
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
}
