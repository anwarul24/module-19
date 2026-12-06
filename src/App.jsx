import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertCircle,
  BookOpen,
  Building2,
  Database,
  GraduationCap,
  RefreshCw,
  Users,
} from 'lucide-react';
import StudentForm from './components/StudentForm';
import StudentSearch from './components/StudentSearch';
import StudentList from './components/StudentList';
import ConfirmDialog from './components/ConfirmDialog';
import { useLazyGetStudentsQuery } from './features/students/studentAPI';
import {
  fetchStudents,
  selectDashboardStats,
  selectDataSourceMode,
  selectFilteredStudents,
  selectLastSyncSource,
  selectStudentStatus,
  setDataSourceMode,
} from './features/students/studentSlice';

export default function App() {
  const dispatch = useDispatch();
  const dataSourceMode = useSelector(selectDataSourceMode);
  const lastSyncSource = useSelector(selectLastSyncSource);
  const status = useSelector(selectStudentStatus);
  const stats = useSelector(selectDashboardStats);
  const filteredStudents = useSelector(selectFilteredStudents);

  const [simulateError, setSimulateError] = useState(false);
  const [triggerGetStudents] = useLazyGetStudentsQuery();

  useEffect(() => {
    triggerGetStudents(false, true);
  }, [triggerGetStudents]);

  const runFetch = (mode, shouldSimulateError) => {
    if (mode === 'rtkQuery') {
      triggerGetStudents(shouldSimulateError, false);
    } else {
      dispatch(fetchStudents({ simulateError: shouldSimulateError }));
    }
  };

  const handleModeSwitch = (nextMode) => {
    if (nextMode === dataSourceMode) return;
    dispatch(setDataSourceMode(nextMode));
    runFetch(nextMode, simulateError);
  };

  const handleToggleSimulateError = () => {
    const nextValue = !simulateError;
    setSimulateError(nextValue);
    runFetch(dataSourceMode, nextValue);
  };

  const handleRetryOrRefresh = () => {
    if (simulateError) {
      setSimulateError(false);
      runFetch(dataSourceMode, false);
      return;
    }
    runFetch(dataSourceMode, false);
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-brand">
          <div className="brand-mark" aria-hidden="true">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1>Student Management Dashboard</h1>
            <p className="header-subtitle">
              Global state orchestration with Redux Toolkit, AsyncThunk &amp; RTK Query
            </p>
          </div>
        </div>

        <div className="header-controls">
          <div className="engine-switch" role="group" aria-label="API fetch engine">
            <button
              type="button"
              className={`engine-btn ${dataSourceMode === 'rtkQuery' ? 'is-active' : ''}`}
              onClick={() => handleModeSwitch('rtkQuery')}
            >
              RTK Query
            </button>
            <button
              type="button"
              className={`engine-btn ${dataSourceMode === 'thunk' ? 'is-active' : ''}`}
              onClick={() => handleModeSwitch('thunk')}
            >
              AsyncThunk
            </button>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${simulateError ? 'btn-danger-outline' : 'btn-secondary'}`}
            onClick={handleToggleSimulateError}
            aria-pressed={simulateError}
          >
            <AlertCircle size={15} aria-hidden="true" />
            {simulateError ? 'Error Mode: On' : 'Simulate Error'}
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleRetryOrRefresh}
            disabled={status === 'loading'}
          >
            <RefreshCw
              size={15}
              className={status === 'loading' ? 'spin' : ''}
              aria-hidden="true"
            />
            Sync API
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="kpi-grid" aria-label="Dashboard summary">
          <article className="kpi-card">
            <div className="kpi-icon kpi-indigo">
              <Users size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="kpi-label">Total Students</span>
              <strong className="kpi-value">{stats.totalStudents}</strong>
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-icon kpi-emerald">
              <BookOpen size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="kpi-label">Matching Filter</span>
              <strong className="kpi-value">{filteredStudents.length}</strong>
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-icon kpi-amber">
              <Building2 size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="kpi-label">Departments</span>
              <strong className="kpi-value">{stats.totalDepartments}</strong>
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-icon kpi-slate">
              <Database size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="kpi-label">Last Sync Engine</span>
              <strong className="kpi-value kpi-value-sm">
                {lastSyncSource || (dataSourceMode === 'rtkQuery' ? 'RTK Query' : 'AsyncThunk')}
              </strong>
            </div>
          </article>
        </section>

        <section className="workspace-grid">
          <div className="workspace-sidebar">
            <StudentForm />
          </div>

          <div className="workspace-content">
            <StudentSearch />
            <StudentList onRetry={handleRetryOrRefresh} />
          </div>
        </section>
      </main>

      <ConfirmDialog />
    </div>
  );
}
