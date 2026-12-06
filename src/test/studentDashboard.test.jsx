import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createAppStore } from '../app/store';
import App from '../App';
import studentReducer, {
  addStudent,
  deleteStudent,
  fetchStudents,
  selectPaginatedStudents,
  setDepartmentFilter,
  setSearchQuery,
  updateStudent,
} from '../features/students/studentSlice';

const MOCK_API_USERS = Array.from({ length: 7 }, (_, i) => ({
  id: i + 1,
  name: `Student ${i + 1}`,
  email: `student${i + 1}@example.edu`,
}));

function mockFetchSuccess(users = MOCK_API_USERS) {
  return vi.fn(async (input) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('invalid-students-endpoint')) {
      return new Response(JSON.stringify({ message: 'Not Found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify(users), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

describe('studentSlice reducer and async thunk states', () => {
  it('handles add, update, delete, search, department filter, and pagination', () => {
    let state = studentReducer(undefined, { type: '@@INIT' });

    state = studentReducer(
      state,
      addStudent({
        studentId: 'STU-2001',
        name: 'Alice Johnson',
        email: 'alice@university.edu',
        department: 'Computer Science',
        semester: '4th',
      })
    );
    state = studentReducer(
      state,
      addStudent({
        studentId: 'STU-2002',
        name: 'Bob Smith',
        email: 'bob@university.edu',
        department: 'Mathematics',
        semester: '2nd',
      })
    );

    expect(state.items).toHaveLength(2);
    const alice = state.items.find((s) => s.studentId === 'STU-2001');

    state = studentReducer(
      state,
      updateStudent({
        id: alice.id,
        studentId: 'STU-2001',
        name: 'Alice Updated',
        email: 'alice.updated@university.edu',
        department: 'Data Science',
        semester: '5th',
      })
    );
    expect(state.items.find((s) => s.id === alice.id).name).toBe('Alice Updated');

    state = studentReducer(state, setSearchQuery('alice'));
    let paginated = selectPaginatedStudents({ students: state });
    expect(paginated.totalFiltered).toBe(1);
    expect(paginated.students[0].name).toBe('Alice Updated');

    state = studentReducer(state, setSearchQuery(''));
    state = studentReducer(state, setDepartmentFilter('Mathematics'));
    paginated = selectPaginatedStudents({ students: state });
    expect(paginated.totalFiltered).toBe(1);
    expect(paginated.students[0].name).toBe('Bob Smith');

    state = studentReducer(state, deleteStudent(alice.id));
    expect(state.items).toHaveLength(1);
  });

  it('handles createAsyncThunk pending, fulfilled, and rejected states', () => {
    let state = studentReducer(undefined, fetchStudents.pending('req-1'));
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();

    state = studentReducer(
      state,
      fetchStudents.fulfilled(
        [
          {
            id: '1',
            studentId: 'STU-1001',
            name: 'Leanne Graham',
            email: 'sincere@april.biz',
            department: 'Computer Science',
            semester: '1st',
          },
        ],
        'req-1'
      )
    );
    expect(state.status).toBe('succeeded');
    expect(state.items).toHaveLength(1);
    expect(state.lastSyncSource).toBe('createAsyncThunk');

    state = studentReducer(
      state,
      fetchStudents.rejected(new Error('Network error'), 'req-2', {}, 'Network error')
    );
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Network error');
  });
});

describe('Student Management Dashboard integration', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetchSuccess());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('fetches students on load, supports CRUD with delete confirmation, search, filter, and pagination', async () => {
    const store = createAppStore();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    // Loading state appears first, then fetched students render
    expect(screen.getByText(/Loading student records/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Student 1')).toBeInTheDocument();
    });

    // Pagination: 7 students with default pageSize 5 -> page 1 shows 5, page 2 shows 2
    expect(screen.getByText(/Showing 1–5 of 7 students/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('Student 6')).toBeInTheDocument();

    // Add a new student
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Zara Khan' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'zara.khan@university.edu' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Student/i }));

    expect(screen.getByText('Zara Khan')).toBeInTheDocument();

    // Edit Zara Khan
    fireEvent.click(screen.getByRole('button', { name: 'Edit Zara Khan' }));
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Zara K. Updated' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(screen.getByText('Zara K. Updated')).toBeInTheDocument();

    // Search by name
    fireEvent.change(screen.getByPlaceholderText(/Search students by name/i), {
      target: { value: 'Zara' },
    });
    expect(screen.getByText('Zara K. Updated')).toBeInTheDocument();
    expect(screen.queryByText('Student 1')).not.toBeInTheDocument();

    // Delete with confirmation dialog
    fireEvent.click(screen.getByRole('button', { name: 'Delete Zara K. Updated' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Delete Student Record\?/i)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(screen.queryByText('Zara K. Updated')).not.toBeInTheDocument();
    });
  });

  it('displays error message when API fails and recovers on Retry, and supports AsyncThunk mode', async () => {
    const store = createAppStore();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Student 1')).toBeInTheDocument();
    });

    // Trigger simulated error
    fireEvent.click(screen.getByRole('button', { name: /Simulate Error/i }));
    await waitFor(() => {
      expect(screen.getByText(/Failed to load students/i)).toBeInTheDocument();
    });

    // Retry recovers
    fireEvent.click(screen.getByRole('button', { name: /Retry Request/i }));
    await waitFor(() => {
      expect(screen.getByText('Student 1')).toBeInTheDocument();
    });

    // Switch to AsyncThunk mode
    fireEvent.click(screen.getByRole('button', { name: 'AsyncThunk' }));
    await waitFor(() => {
      expect(store.getState().students.lastSyncSource).toBe('createAsyncThunk');
    });
  });
});
