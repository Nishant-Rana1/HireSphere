import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../services/api';

// Async thunk to login
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await API.post('/auth/login', credentials);
      localStorage.setItem('hiresphere_token', response.data.token);
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Login failed. Please check credentials.'
      );
    }
  }
);

// Async thunk to register
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await API.post('/auth/register', userData);
      if (response.data.token) {
        localStorage.setItem('hiresphere_token', response.data.token);
      }
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Registration failed.'
      );
    }
  }
);

// Async thunk to fetch current logged in user & related profile/company
export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    const token = localStorage.getItem('hiresphere_token');
    if (!token) return rejectWithValue('No token stored');

    try {
      const response = await API.get('/auth/me');
      return response.data;
    } catch (err) {
      localStorage.removeItem('hiresphere_token');
      return rejectWithValue(err.response?.data?.message || 'Session expired');
    }
  }
);

const initialState = {
  user: null,
  token: localStorage.getItem('hiresphere_token') || null,
  role: null,
  candidateProfile: null,
  company: null,
  isAuthenticated: !!localStorage.getItem('hiresphere_token'),
  loading: false,
  initChecked: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      localStorage.removeItem('hiresphere_token');
      state.user = null;
      state.token = null;
      state.role = null;
      state.candidateProfile = null;
      state.company = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    setCandidateProfile: (state, action) => {
      state.candidateProfile = action.payload;
    },
    updateUserFields: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    setCompany: (state, action) => {
      state.company = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.role = action.payload.user.role;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.requiresApproval || !action.payload.token) {
          state.isAuthenticated = false;
          state.user = null;
          state.token = null;
          state.role = null;
        } else {
          state.isAuthenticated = true;
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.role = action.payload.user.role;
        }
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Current User
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initChecked = true;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.role = action.payload.user.role;
        state.candidateProfile = action.payload.profile || null;
        state.company = action.payload.company || null;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.initChecked = true;
        state.isAuthenticated = false;
        state.user = null;
        state.role = null;
        state.token = null;
      });
  },
});

export const { logout, setCandidateProfile, updateUserFields, setCompany, clearError } = authSlice.actions;
export default authSlice.reducer;
