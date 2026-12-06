import { configureStore } from '@reduxjs/toolkit';
import studentReducer from '../features/students/studentSlice';
import { studentApi } from '../features/students/studentAPI';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      students: studentReducer,
      [studentApi.reducerPath]: studentApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(studentApi.middleware),
    preloadedState,
    devTools: true,
  });
}

export const store = createAppStore();
