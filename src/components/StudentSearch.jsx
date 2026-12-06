import { useDispatch, useSelector } from 'react-redux';
import { Filter, RotateCcw, Search, X } from 'lucide-react';
import {
  resetFilters,
  selectAvailableDepartments,
  selectDepartmentFilter,
  selectPageSize,
  selectSearchQuery,
  setDepartmentFilter,
  setPageSize,
  setSearchQuery,
} from '../features/students/studentSlice';

export default function StudentSearch() {
  const dispatch = useDispatch();
  const searchQuery = useSelector(selectSearchQuery);
  const departmentFilter = useSelector(selectDepartmentFilter);
  const pageSize = useSelector(selectPageSize);
  const departments = useSelector(selectAvailableDepartments);

  const hasActiveFilters = searchQuery.trim() !== '' || departmentFilter !== 'All';

  return (
    <section className="card search-card" aria-label="Search and filter students">
      <div className="search-row">
        <div className="search-input-wrap">
          <Search className="input-icon" size={18} aria-hidden="true" />
          <label htmlFor="student-search-input" className="sr-only">
            Search students by name
          </label>
          <input
            id="student-search-input"
            type="text"
            className="text-input with-icon"
            placeholder="Search students by name..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-input-btn"
              onClick={() => dispatch(setSearchQuery(''))}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="filter-controls">
          <div className="select-wrap">
            <Filter className="input-icon" size={16} aria-hidden="true" />
            <label htmlFor="department-filter-select" className="sr-only">
              Filter by department
            </label>
            <select
              id="department-filter-select"
              className="select-input with-icon"
              value={departmentFilter}
              onChange={(e) => dispatch(setDepartmentFilter(e.target.value))}
            >
              <option value="All">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="select-wrap page-size-wrap">
            <label htmlFor="page-size-select" className="sr-only">
              Students per page
            </label>
            <select
              id="page-size-select"
              className="select-input"
              value={pageSize}
              onChange={(e) => dispatch(setPageSize(Number(e.target.value)))}
            >
              <option value={5}>5 / page</option>
              <option value={8}>8 / page</option>
              <option value={10}>10 / page</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => dispatch(resetFilters())}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
