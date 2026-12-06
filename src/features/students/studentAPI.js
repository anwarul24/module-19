import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

export const DEPARTMENTS = [
  'Computer Science',
  'Electrical Engineering',
  'Data Science',
  'Business Administration',
  'Mathematics',
];

export const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

/**
 * Maps public API user objects into Student Management Dashboard records.
 */
export function mapUsersToStudents(users) {
  if (!Array.isArray(users)) {
    return [];
  }

  return users.map((user, index) => {
    const numericId = Number(user.id) || index + 1;
    return {
      id: String(user.id ?? index + 1),
      studentId: `STU-${1000 + numericId}`,
      name: user.name || `Student ${numericId}`,
      email: (user.email || `student${numericId}@university.edu`).toLowerCase(),
      department: DEPARTMENTS[(numericId - 1) % DEPARTMENTS.length],
      semester: SEMESTERS[((numericId - 1) * 2) % SEMESTERS.length],
    };
  });
}

/**
 * Plain async fetcher used by createAsyncThunk() in studentSlice.js.
 */
export async function fetchStudentsFromAPI({ simulateError = false } = {}) {
  const endpoint = simulateError ? '/invalid-students-endpoint' : '/users';
  const response = await fetch(`${API_BASE_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch student records (HTTP ${response.status}).`);
  }

  const data = await response.json();
  return mapUsersToStudents(data);
}

/**
 * RTK Query API slice for fetching student data (Bonus Task).
 */
export const studentApi = createApi({
  reducerPath: 'studentApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL }),
  tagTypes: ['Students'],
  endpoints: (builder) => ({
    getStudents: builder.query({
      query: (simulateError = false) =>
        simulateError ? '/invalid-students-endpoint' : '/users',
      transformResponse: (response) => mapUsersToStudents(response),
      providesTags: ['Students'],
    }),
  }),
});

export const { useGetStudentsQuery, useLazyGetStudentsQuery } = studentApi;
