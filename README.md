# Student Management Dashboard

A responsive Student Management Dashboard built with **React**, **Vite**, **Redux Toolkit**, **React-Redux**, and **RTK Query**. All student records, CRUD operations, search/filter queries, pagination, modal confirmations, and API loading/error states are managed globally through Redux without prop drilling.

![Logo](screenshots/home.png)

## Features

- **Global Redux Store (`configureStore`)**: Centralized state management connected via `<Provider>` and inspected with Redux DevTools.
- **Full Student CRUD (`createSlice`)**:
  - **Add** new students with `Student ID`, `Name`, `Email`, `Department`, and `Semester` (with form validation and duplicate ID checks).
  - **View** all enrolled students in a clean responsive directory table.
  - **Update** existing student records directly through Redux-connected editing state.
  - **Delete** students safely using a confirmation dialog before removal.
- **Search & Department Filtering**:
  - Real-time search by student name.
  - Department filter dropdown plus configurable page size (`5`, `8`, or `10` per page).
- **Pagination**:
  - Client-side pagination with `Prev` / `Next` controls, page number buttons, and automatic page adjustment after deletion or filtering.
- **API Integration (`RTK Query` & `createAsyncThunk`)**:
  - Fetches initial student records from the JSONPlaceholder public API (`https://jsonplaceholder.typicode.com/users`) mapped to student profiles.
  - Uses **RTK Query** (`createApi` + `fetchBaseQuery`) by default and includes an interactive **RTK Query / AsyncThunk** switcher in the header so both `createApi` matchers and `createAsyncThunk` (`pending`, `fulfilled`, `rejected`) lifecycle states can be observed in Redux DevTools.
  - Includes loading indicators, error state banners with retry recovery, and a **Simulate Error** toggle for testing failure handling.

## Project Structure

```text
src/
├── app/
│   └── store.js              # Redux store configured with studentReducer and studentApi
├── features/
│   └── students/
│       ├── studentAPI.js     # Public API mapper, fetch helper, and RTK Query studentApi
│       └── studentSlice.js   # createSlice, createAsyncThunk, extraReducers, and selectors
├── components/
│   ├── ConfirmDialog.jsx     # Accessible delete confirmation modal
│   ├── StudentForm.jsx       # Add & Edit student form connected to Redux
│   ├── StudentList.jsx       # Paginated student table, loading, error, and empty states
│   └── StudentSearch.jsx     # Name search, department filter, and page size controls
├── test/
│   ├── setup.js
│   └── studentDashboard.test.jsx
├── App.jsx
├── index.css
└── main.jsx
```

## Technologies Used

- **React 19** & **Vite 8**
- **Redux Toolkit (`@reduxjs/toolkit`)** — `configureStore`, `createSlice`, `createAsyncThunk`, `createSelector`, and **RTK Query** (`createApi`, `fetchBaseQuery`)
- **React-Redux (`react-redux`)** — `Provider`, `useSelector`, `useDispatch`
- **Lucide React (`lucide-react`)** — UI icons
- **Vitest** & **React Testing Library** — Unit and integration tests

## Installation & Running Locally

1. **Clone the repository**
   ```bash
   git clone <your-github-repo-url>
   cd <repo-folder>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open the local URL shown in your terminal (typically `http://localhost:5173`).

4. **Run tests**
   ```bash
   npm test
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## Exploring Redux DevTools

1. Install the **Redux DevTools** browser extension.
2. Open the app in development mode and open DevTools -> **Redux**.
3. Inspect dispatched actions such as `studentApi/executeQuery/*`, `students/fetchStudents/pending|fulfilled|rejected`, `students/addStudent`, `students/updateStudent`, `students/deleteStudent`, `students/setSearchQuery`, and `students/setDepartmentFilter`.
