import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { DEPARTMENTS, fetchStudentsFromAPI, studentApi } from './studentAPI';

export const fetchStudents = createAsyncThunk(
  'students/fetchStudents',
  async (options = {}, { rejectWithValue }) => {
    try {
      return await fetchStudentsFromAPI(options);
    } catch (error) {
      return rejectWithValue(error.message || 'Unable to fetch student data.');
    }
  }
);

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  searchQuery: '',
  departmentFilter: 'All',
  currentPage: 1,
  pageSize: 5,
  editingId: null,
  deleteTargetId: null,
  dataSourceMode: 'rtkQuery', // 'rtkQuery' | 'thunk'
  lastSyncSource: null,
};

function generateInternalId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `stu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatRtkQueryError(action) {
  const payload = action.payload;
  if (payload && typeof payload === 'object') {
    if (payload.error) {
      return `API request failed: ${payload.error}`;
    }
    if (payload.status) {
      return `Failed to fetch student records (HTTP ${payload.status}).`;
    }
  }
  return action.error?.message || 'Unable to fetch student data.';
}

const studentSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    addStudent: (state, action) => {
      const { studentId, name, email, department, semester } = action.payload;
      state.items.unshift({
        id: generateInternalId(),
        studentId: studentId.trim(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        department,
        semester,
      });
      state.currentPage = 1;
    },
    updateStudent: (state, action) => {
      const { id, studentId, name, email, department, semester } = action.payload;
      const existing = state.items.find((student) => student.id === id);
      if (existing) {
        existing.studentId = studentId.trim();
        existing.name = name.trim();
        existing.email = email.trim().toLowerCase();
        existing.department = department;
        existing.semester = semester;
      }
      state.editingId = null;
    },
    deleteStudent: (state, action) => {
      const idToDelete = action.payload;
      state.items = state.items.filter((student) => student.id !== idToDelete);
      if (state.editingId === idToDelete) {
        state.editingId = null;
      }
      if (state.deleteTargetId === idToDelete) {
        state.deleteTargetId = null;
      }
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
      state.currentPage = 1;
    },
    setDepartmentFilter: (state, action) => {
      state.departmentFilter = action.payload;
      state.currentPage = 1;
    },
    setCurrentPage: (state, action) => {
      const nextPage = Number(action.payload);
      state.currentPage = Number.isFinite(nextPage) && nextPage >= 1 ? nextPage : 1;
    },
    setPageSize: (state, action) => {
      const nextSize = Number(action.payload);
      state.pageSize = Number.isFinite(nextSize) && nextSize >= 1 ? nextSize : 5;
      state.currentPage = 1;
    },
    startEditingStudent: (state, action) => {
      state.editingId = action.payload;
    },
    cancelEditingStudent: (state) => {
      state.editingId = null;
    },
    requestDeleteStudent: (state, action) => {
      state.deleteTargetId = action.payload;
    },
    cancelDeleteStudent: (state) => {
      state.deleteTargetId = null;
    },
    setDataSourceMode: (state, action) => {
      state.dataSourceMode = action.payload === 'thunk' ? 'thunk' : 'rtkQuery';
    },
    resetFilters: (state) => {
      state.searchQuery = '';
      state.departmentFilter = 'All';
      state.currentPage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
        state.currentPage = 1;
        state.editingId = null;
        state.deleteTargetId = null;
        state.lastSyncSource = 'createAsyncThunk';
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Unable to fetch student data.';
      })
      .addMatcher(studentApi.endpoints.getStudents.matchPending, (state) => {
        if (state.dataSourceMode === 'rtkQuery') {
          state.status = 'loading';
          state.error = null;
        }
      })
      .addMatcher(studentApi.endpoints.getStudents.matchFulfilled, (state, action) => {
        if (state.dataSourceMode === 'rtkQuery') {
          state.status = 'succeeded';
          state.items = action.payload;
          state.error = null;
          state.currentPage = 1;
          state.editingId = null;
          state.deleteTargetId = null;
          state.lastSyncSource = 'RTK Query';
        }
      })
      .addMatcher(studentApi.endpoints.getStudents.matchRejected, (state, action) => {
        if (state.dataSourceMode === 'rtkQuery') {
          state.status = 'failed';
          state.error = formatRtkQueryError(action);
        }
      });
  },
});

export const {
  addStudent,
  updateStudent,
  deleteStudent,
  setSearchQuery,
  setDepartmentFilter,
  setCurrentPage,
  setPageSize,
  startEditingStudent,
  cancelEditingStudent,
  requestDeleteStudent,
  cancelDeleteStudent,
  setDataSourceMode,
  resetFilters,
} = studentSlice.actions;

// Base selectors
export const selectStudentsState = (state) => state.students;
export const selectAllStudents = (state) => state.students.items;
export const selectStudentStatus = (state) => state.students.status;
export const selectStudentError = (state) => state.students.error;
export const selectSearchQuery = (state) => state.students.searchQuery;
export const selectDepartmentFilter = (state) => state.students.departmentFilter;
export const selectCurrentPage = (state) => state.students.currentPage;
export const selectPageSize = (state) => state.students.pageSize;
export const selectEditingId = (state) => state.students.editingId;
export const selectDeleteTargetId = (state) => state.students.deleteTargetId;
export const selectDataSourceMode = (state) => state.students.dataSourceMode;
export const selectLastSyncSource = (state) => state.students.lastSyncSource;

// Derived selectors
export const selectEditingStudent = createSelector(
  [selectAllStudents, selectEditingId],
  (items, editingId) => items.find((student) => student.id === editingId) || null
);

export const selectDeleteTargetStudent = createSelector(
  [selectAllStudents, selectDeleteTargetId],
  (items, deleteTargetId) => items.find((student) => student.id === deleteTargetId) || null
);

export const selectAvailableDepartments = createSelector([selectAllStudents], (items) => {
  const unique = new Set(DEPARTMENTS);
  items.forEach((student) => {
    if (student.department) {
      unique.add(student.department);
    }
  });
  return Array.from(unique);
});

export const selectFilteredStudents = createSelector(
  [selectAllStudents, selectSearchQuery, selectDepartmentFilter],
  (items, searchQuery, departmentFilter) => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return items.filter((student) => {
      const matchesName =
        normalizedQuery === '' || student.name.toLowerCase().includes(normalizedQuery);
      const matchesDepartment =
        departmentFilter === 'All' || student.department === departmentFilter;
      return matchesName && matchesDepartment;
    });
  }
);

export const selectPaginatedStudents = createSelector(
  [selectFilteredStudents, selectCurrentPage, selectPageSize],
  (filtered, currentPage, pageSize) => {
    const totalFiltered = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
    const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
    const startIndex = (safeCurrentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalFiltered);

    return {
      students: filtered.slice(startIndex, endIndex),
      totalFiltered,
      totalPages,
      safeCurrentPage,
      startIndex,
      endIndex,
    };
  }
);

export const selectDashboardStats = createSelector([selectAllStudents], (items) => {
  const departmentCounts = items.reduce((acc, student) => {
    acc[student.department] = (acc[student.department] || 0) + 1;
    return acc;
  }, {});

  return {
    totalStudents: items.length,
    totalDepartments: Object.keys(departmentCounts).length,
    departmentCounts,
  };
});

export default studentSlice.reducer;
