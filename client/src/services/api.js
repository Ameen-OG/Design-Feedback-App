import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors with better formatting
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log the full error for debugging
    console.error('API Error Details:', {
      status: error.response?.status,
      data: error.response?.data,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data
      }
    });

    // Format error message for user display
    let errorMessage = 'An unexpected error occurred. Please try again.';
    
    if (error.response) {
      const { status, data } = error.response;
      
      // Handle 400 Bad Request - Validation errors
      if (status === 400) {
        if (data.errors && Array.isArray(data.errors)) {
          // Format validation errors
          errorMessage = data.errors.map(err => 
            `${err.field || 'field'}: ${err.message}`
          ).join('; ');
        } else if (data.error) {
          errorMessage = data.error;
        } else if (data.message) {
          errorMessage = data.message;
        } else {
          errorMessage = 'Invalid data provided. Please check your input.';
        }
      }
      // Handle 401 Unauthorized
      else if (status === 401) {
        errorMessage = data.error || 'Session expired. Please login again.';
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Don't redirect immediately, let the component handle it
      }
      // Handle 403 Forbidden
      else if (status === 403) {
        errorMessage = data.error || 'You do not have permission to perform this action.';
      }
      // Handle 404 Not Found
      else if (status === 404) {
        errorMessage = data.error || 'Resource not found.';
      }
      // Handle 500 Server Error
      else if (status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }
      // Handle other status codes
      else {
        errorMessage = data.error || data.message || `Error ${status}: ${error.message}`;
      }
    } else if (error.request) {
      // Network error - no response received
      errorMessage = 'Network error. Please check your connection and try again.';
    }
    
    // Attach formatted message to error object
    error.userMessage = errorMessage;
    
    return Promise.reject(error);
  }
);

// Auth APIs with better error handling
export const authAPI = {
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      console.error('Register API error:', error);
      throw error;
    }
  },
  
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      console.error('Login API error:', error);
      throw error;
    }
  },
  
  getMe: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      console.error('GetMe API error:', error);
      throw error;
    }
  },
  
  updateDetails: async (data) => {
    try {
      const response = await api.put('/auth/updatedetails', data);
      return response.data;
    } catch (error) {
      console.error('UpdateDetails API error:', error);
      throw error;
    }
  },
  
  updatePassword: async (data) => {
    try {
      const response = await api.put('/auth/updatepassword', data);
      return response.data;
    } catch (error) {
      console.error('UpdatePassword API error:', error);
      throw error;
    }
  },
  
  logout: async () => {
    try {
      const response = await api.get('/auth/logout');
      return response.data;
    } catch (error) {
      console.error('Logout API error:', error);
      throw error;
    }
  },
  
  forgotPassword: async (email) => {
    try {
      const response = await api.post('/auth/forgotpassword', { email });
      return response.data;
    } catch (error) {
      console.error('ForgotPassword API error:', error);
      throw error;
    }
  },
  
  resetPassword: async (token, password) => {
    try {
      const response = await api.put(`/auth/resetpassword/${token}`, { password });
      return response.data;
    } catch (error) {
      console.error('ResetPassword API error:', error);
      throw error;
    }
  }
};

// Design APIs with better error handling
export const designAPI = {
  create: async (formData) => {
    try {
      const response = await api.post('/designs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      console.error('Create design API error:', error);
      throw error;
    }
  },

  getAll: async (params = {}) => {
    try {
      const response = await api.get('/designs', { params });
      return response.data;
    } catch (error) {
      console.error('Get all designs API error:', error);
      throw error;
    }
  },

  getOne: async (id) => {
    try {
      const response = await api.get(`/designs/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get design API error:', error);
      throw error;
    }
  },

  update: async (id, data) => {
    try {
      const response = await api.put(`/designs/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Update design API error:', error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/designs/${id}`);
      return response.data;
    } catch (error) {
      console.error('Delete design API error:', error);
      throw error;
    }
  },

  addAnnotation: async (designId, annotationData) => {
    try {
      const response = await api.post(`/designs/${designId}/annotations`, annotationData);
      return response.data;
    } catch (error) {
      console.error('Add annotation API error:', error);
      throw error;
    }
  },

  updateAnnotation: async (designId, annotationId, data) => {
    try {
      const response = await api.put(`/designs/${designId}/annotations/${annotationId}`, data);
      return response.data;
    } catch (error) {
      console.error('Update annotation API error:', error);
      throw error;
    }
  },

  deleteAnnotation: async (designId, annotationId) => {
    try {
      const response = await api.delete(`/designs/${designId}/annotations/${annotationId}`);
      return response.data;
    } catch (error) {
      console.error('Delete annotation API error:', error);
      throw error;
    }
  },

  regenerateAI: async (designId, annotationId) => {
    try {
      const response = await api.post(`/designs/${designId}/annotations/${annotationId}/regenerate-ai`);
      return response.data;
    } catch (error) {
      console.error('Regenerate AI API error:', error);
      throw error;
    }
  },

  getStats: async () => {
    try {
      const response = await api.get('/designs/stats/overview');
      return response.data;
    } catch (error) {
      console.error('Get stats API error:', error);
      throw error;
    }
  },

  bulkDelete: async (ids) => {
    try {
      const response = await api.delete('/designs/bulk/delete', { data: { ids } });
      return response.data;
    } catch (error) {
      console.error('Bulk delete API error:', error);
      throw error;
    }
  },

  bulkUpdatePublic: async (ids, isPublic) => {
    try {
      const response = await api.put('/designs/bulk/update-public', { ids, isPublic });
      return response.data;
    } catch (error) {
      console.error('Bulk update public API error:', error);
      throw error;
    }
  }
};

// Helper function to get error message from API error
export const getErrorMessage = (error) => {
  if (error.userMessage) {
    return error.userMessage;
  }
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
};

export default api;