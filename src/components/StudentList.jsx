import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Loader2,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import {
  requestDeleteStudent,
  resetFilters,
  selectDepartmentFilter,
  selectEditingId,
  selectPaginatedStudents,
  selectSearchQuery,
  selectStudentError,
  selectStudentStatus,
  setCurrentPage,
  startEditingStudent,
} from '../features/students/studentSlice';

const DEPARTMENT_BADGE_MAP = {
  'Computer Science': 'badge-indigo',
  'Electrical Engineering': 'badge-amber',
  'Data Science': 'badge-cyan',
  'Business Administration': 'badge-emerald',
  Mathematics: 'badge-violet',
};

export default function StudentList({ onRetry }) {
  const dispatch = useDispatch();
  const status = useSelector(selectStudentStatus);
  const error = useSelector(selectStudentError);
  const editingId = useSelector(selectEditingId);
  const searchQuery = useSelector(selectSearchQuery);
  const departmentFilter = useSelector(selectDepartmentFilter);
  const { students, totalFiltered, totalPages, safeCurrentPage, startIndex, endIndex } =
    useSelector(selectPaginatedStudents);

  const hasFilters = searchQuery.trim() !== '' || departmentFilter !== 'All';

  if (status === 'loading') {
    return (
      <section className="card list-card" aria-live="polite">
        <div className="state-panel loading-panel">
          <Loader2 className="spin" size={28} aria-hidden="true" />
          <h3>Loading student records...</h3>
          <p>Fetching enrolled student data from the API and updating Redux state.</p>
        </div>
      </section>
    );
  }

  if (status === 'failed') {
    return (
      <section className="card list-card" aria-live="assertive">
        <div className="state-panel error-panel" role="alert">
          <AlertTriangle size={28} aria-hidden="true" />
          <h3>Failed to load students</h3>
          <p>{error || 'An unexpected network error occurred while fetching student data.'}</p>
          {onRetry && (
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              <RefreshCw size={15} aria-hidden="true" />
              Retry Request
            </button>
          )}
        </div>
      </section>
    );
  }

  if (totalFiltered === 0) {
    return (
      <section className="card list-card">
        <div className="state-panel empty-panel">
          <Users size={28} aria-hidden="true" />
          <h3>{hasFilters ? 'No matching students found' : 'No students enrolled yet'}</h3>
          <p>
            {hasFilters
              ? 'Try adjusting your search query or department filter.'
              : 'Use the form on the left to add a new student.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => dispatch(resetFilters())}
            >
              Clear Filters
            </button>
          )}
        </div>
      </section>
    );
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <section className="card list-card" aria-label="Student directory">
      <div className="list-header">
        <div>
          <h2>Student Directory</h2>
          <p className="card-subtitle">
            Showing {startIndex + 1}–{endIndex} of {totalFiltered} student
            {totalFiltered === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="table-scroll">
        <table className="student-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Semester</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const isEditing = editingId === student.id;
              const badgeClass = DEPARTMENT_BADGE_MAP[student.department] || 'badge-slate';

              return (
                <tr key={student.id} className={isEditing ? 'is-editing-row' : ''}>
                  <td className="mono-cell">{student.studentId}</td>
                  <td className="name-cell">{student.name}</td>
                  <td className="email-cell">{student.email}</td>
                  <td>
                    <span className={`dept-badge ${badgeClass}`}>{student.department}</span>
                  </td>
                  <td className="mono-cell">{student.semester}</td>
                  <td className="actions-col">
                    <div className="row-actions">
                      <button
                        type="button"
                        className="action-btn edit-btn"
                        onClick={() => dispatch(startEditingStudent(student.id))}
                        aria-label={`Edit ${student.name}`}
                        title={`Edit ${student.name}`}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="action-btn delete-btn"
                        onClick={() => dispatch(requestDeleteStudent(student.id))}
                        aria-label={`Delete ${student.name}`}
                        title={`Delete ${student.name}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <nav className="pagination-bar" aria-label="Student list pagination">
          <button
            type="button"
            className="page-btn"
            disabled={safeCurrentPage <= 1}
            onClick={() => dispatch(setCurrentPage(safeCurrentPage - 1))}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Prev
          </button>

          <div className="page-numbers">
            {pageNumbers.map((page) => (
              <button
                key={page}
                type="button"
                className={`page-num-btn ${page === safeCurrentPage ? 'is-active' : ''}`}
                aria-current={page === safeCurrentPage ? 'page' : undefined}
                onClick={() => dispatch(setCurrentPage(page))}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="page-btn"
            disabled={safeCurrentPage >= totalPages}
            onClick={() => dispatch(setCurrentPage(safeCurrentPage + 1))}
            aria-label="Next page"
          >
            Next
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </section>
  );
}
