import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiX, FiImage } from 'react-icons/fi';
import { designAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { btnPrimary, btnSecondary, spinner } from '../../utils/classes';

const ImageUpload = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  };

  const handleFile = (file) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.warning('Please select an image');
      return;
    }

    try {
      setLoading(true);
      setUploadProgress(0);
      
      const formData = new FormData();
      formData.append('image', file);
      formData.append('title', title || 'Untitled Design');

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await designAPI.create(formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // Removed emoji for a more professional tone
      toast.success('Design uploaded successfully');
      
      setTimeout(() => {
        navigate(`/design/${response.data._id}`);
      }, 500);
      
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.error || 'Failed to upload design');
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreview(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-[640px] animate-fade-in py-8 px-4">
      {/* Sleek, flat card container */}
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm max-md:p-6">
        <div className="mb-8">
          <h2 className="mb-1 text-2xl font-semibold tracking-tight text-gray-900">Upload Design</h2>
          <p className="text-sm text-gray-500">
            Upload a screenshot of your design to get AI-powered feedback.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Refined drag and drop zone */}
          <div 
            className={`relative flex min-h-[240px] cursor-pointer items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors duration-200 ${
              preview
                ? 'border-transparent bg-gray-50'
                : dragActive
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => !preview && fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            
            {preview ? (
              <div className="relative flex w-full flex-col items-center">
                <img src={preview} alt="Preview" className="max-h-[360px] max-w-full rounded-md object-contain border border-gray-200 shadow-sm" />
                
                {/* Subtle frosted glass remove button */}
                <button 
                  type="button"
                  className="absolute -right-3 -top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFile();
                  }}
                  disabled={loading}
                  title="Remove image"
                >
                  <FiX size={16} />
                </button>
                
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="mt-6 w-full max-w-[300px]">
                    <div className="mb-1 flex justify-between text-xs font-medium text-gray-600">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                      <div 
                        className="h-full rounded-full bg-blue-600 transition-[width] duration-300" 
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm border border-gray-100">
                  <FiUpload className="text-gray-400" size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Click to upload or drag and drop</h3>
                  <p className="mt-1 text-xs text-gray-500">SVG, PNG, JPG or GIF (max. 10MB)</p>
                </div>
              </div>
            )}
          </div>

          <div className="my-6">
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-gray-700">Design Title</label>
            <div className="relative">
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Homepage Hero Section v2"
                maxLength={100}
                disabled={loading}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50"
              />
              <span className="absolute right-3 top-2.5 text-xs text-gray-400">{title.length}/100</span>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-5 max-md:flex-col">
            <button 
              type="button" 
              className={`${btnSecondary} px-4 py-2 text-sm max-md:w-full`}
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className={`${btnPrimary} flex min-w-[140px] items-center justify-center gap-2 px-4 py-2 text-sm disabled:opacity-70`}
              disabled={!file || loading}
            >
              {loading ? (
                <>
                  <span className={spinner}></span>
                  Uploading...
                </>
              ) : (
                <>
                  <FiUpload size={16} /> Upload Design
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ImageUpload;