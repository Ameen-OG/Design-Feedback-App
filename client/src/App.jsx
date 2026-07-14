import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from './contexts/AuthContext';
import { designAPI } from './services/api';
import Header from './components/Layout/Header';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';
import Dashboard from './components/Dashboard/Dashboard';
import DesignViewer from './components/DesignView/DesignViewer';
import ImageUpload from './components/Upload/ImageUpload';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-xl text-white">
        Loading...
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

const DesignViewerWrapper = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadDesign();
  }, [id]);
  
  const loadDesign = async () => {
    try {
      setLoading(true);
      const response = await designAPI.getOne(id);
      setDesign(response.data);
    } catch (error) {
      console.error('Error loading design:', error);
      toast.error('Failed to load design');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAnnotationAdded = (annotation) => {
    setDesign(prev => ({
      ...prev,
      annotations: [...(prev.annotations || []), annotation]
    }));
  };
  
  const handleDelete = async (designId) => {
    try {
      await designAPI.delete(designId);
      toast.success('Design deleted successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to delete design');
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-xl text-white">
        Loading design...
      </div>
    );
  }
  
  if (!design) {
    return <Navigate to="/" replace />;
  }
  
  return (
    <DesignViewer
      design={design}
      onAnnotationAdded={handleAnnotationAdded}
      onBack={() => navigate('/')}
      onDelete={handleDelete}
    />
  );
};

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 p-8 max-w-[1400px] mx-auto w-full max-md:p-4">
        <Routes>
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/" replace /> : <Login />
          } />
          <Route path="/register" element={
            isAuthenticated ? <Navigate to="/" replace /> : <Register />
          } />
          <Route path="/forgot-password" element={
            isAuthenticated ? <Navigate to="/" replace /> : <ForgotPassword />
          } />
          <Route path="/reset-password/:token" element={
            isAuthenticated ? <Navigate to="/" replace /> : <ResetPassword />
          } />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/design/:id" element={
            <ProtectedRoute>
              <DesignViewerWrapper />
            </ProtectedRoute>
          } />
          
          <Route path="/upload" element={
            <ProtectedRoute>
              <ImageUpload />
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        limit={3}
      />
    </div>
  );
}

export default App;
