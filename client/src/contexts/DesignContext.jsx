import React, { createContext, useState, useContext, useCallback } from 'react';
import { designAPI } from '../services/api';
import { toast } from 'react-toastify';

const DesignContext = createContext();

export const useDesign = () => {
  const context = useContext(DesignContext);
  if (!context) {
    throw new Error('useDesign must be used within a DesignProvider');
  }
  return context;
};

export const DesignProvider = ({ children }) => {
  const [designs, setDesigns] = useState([]);
  const [currentDesign, setCurrentDesign] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  // Load all designs
  const loadDesigns = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.getAll(params);
      setDesigns(response.data);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to load designs';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Load a single design
  const loadDesign = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.getOne(id);
      setCurrentDesign(response.data);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to load design';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new design
  const createDesign = useCallback(async (formData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.create(formData);
      setDesigns(prev => [response.data, ...prev]);
      toast.success('Design created successfully! 🎉');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to create design';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update a design
  const updateDesign = useCallback(async (id, data) => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.update(id, data);
      
      setDesigns(prev => 
        prev.map(d => d._id === id ? response.data : d)
      );
      
      if (currentDesign?._id === id) {
        setCurrentDesign(response.data);
      }
      
      toast.success('Design updated successfully!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to update design';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [currentDesign]);

  // Delete a design
  const deleteDesign = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      await designAPI.delete(id);
      
      setDesigns(prev => prev.filter(d => d._id !== id));
      
      if (currentDesign?._id === id) {
        setCurrentDesign(null);
      }
      
      toast.success('Design deleted successfully');
      return true;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to delete design';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [currentDesign]);

  // Add annotation to a design
  const addAnnotation = useCallback(async (designId, annotationData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.addAnnotation(designId, annotationData);
      
      // Update design in state
      setDesigns(prev => 
        prev.map(d => {
          if (d._id === designId) {
            return {
              ...d,
              annotations: [...(d.annotations || []), response.data]
            };
          }
          return d;
        })
      );
      
      if (currentDesign?._id === designId) {
        setCurrentDesign({
          ...currentDesign,
          annotations: [...(currentDesign.annotations || []), response.data]
        });
      }
      
      toast.success('Annotation added with AI suggestion! 🤖');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to add annotation';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [currentDesign]);

  // Delete annotation
  const deleteAnnotation = useCallback(async (designId, annotationId) => {
    try {
      setLoading(true);
      setError(null);
      await designAPI.deleteAnnotation(designId, annotationId);
      
      // Update design in state
      setDesigns(prev => 
        prev.map(d => {
          if (d._id === designId) {
            return {
              ...d,
              annotations: d.annotations.filter(a => a._id !== annotationId)
            };
          }
          return d;
        })
      );
      
      if (currentDesign?._id === designId) {
        setCurrentDesign({
          ...currentDesign,
          annotations: currentDesign.annotations.filter(a => a._id !== annotationId)
        });
      }
      
      toast.success('Annotation deleted');
      return true;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to delete annotation';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [currentDesign]);

  // Regenerate AI suggestion
  const regenerateAI = useCallback(async (designId, annotationId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.regenerateAI(designId, annotationId);
      
      // Update design in state
      setDesigns(prev => 
        prev.map(d => {
          if (d._id === designId) {
            return {
              ...d,
              annotations: d.annotations.map(a => 
                a._id === annotationId ? response.data : a
              )
            };
          }
          return d;
        })
      );
      
      if (currentDesign?._id === designId) {
        setCurrentDesign({
          ...currentDesign,
          annotations: currentDesign.annotations.map(a => 
            a._id === annotationId ? response.data : a
          )
        });
      }
      
      toast.success('AI suggestion regenerated! 🤖');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to regenerate AI';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [currentDesign]);

  // Load stats
  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.getStats();
      setStats(response.data);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to load stats';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Bulk delete designs
  const bulkDeleteDesigns = useCallback(async (ids) => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.bulkDelete(ids);
      
      setDesigns(prev => prev.filter(d => !ids.includes(d._id)));
      
      if (currentDesign && ids.includes(currentDesign._id)) {
        setCurrentDesign(null);
      }
      
      toast.success(`${response.count} design(s) deleted`);
      return response;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to delete designs';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [currentDesign]);

  // Bulk update public status
  const bulkUpdatePublic = useCallback(async (ids, isPublic) => {
    try {
      setLoading(true);
      setError(null);
      const response = await designAPI.bulkUpdatePublic(ids, isPublic);
      
      setDesigns(prev => 
        prev.map(d => 
          ids.includes(d._id) ? { ...d, isPublic } : d
        )
      );
      
      if (currentDesign && ids.includes(currentDesign._id)) {
        setCurrentDesign({ ...currentDesign, isPublic });
      }
      
      toast.success(`${response.modifiedCount} design(s) updated`);
      return response;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to update designs';
      setError(message);
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [currentDesign]);

  const value = {
    designs,
    currentDesign,
    loading,
    stats,
    error,
    loadDesigns,
    loadDesign,
    createDesign,
    updateDesign,
    deleteDesign,
    addAnnotation,
    deleteAnnotation,
    regenerateAI,
    loadStats,
    bulkDeleteDesigns,
    bulkUpdatePublic,
    setCurrentDesign,
    clearError: () => setError(null)
  };

  return (
    <DesignContext.Provider value={value}>
      {children}
    </DesignContext.Provider>
  );
};