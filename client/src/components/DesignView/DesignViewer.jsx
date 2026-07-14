import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowLeft, FiTrash2, FiDownload,
  FiShare2, FiZoomIn, FiZoomOut, FiMaximize,
  FiMessageSquare, FiCpu, FiGlobe, FiLock,
  FiCheck, FiSidebar, FiX
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import CommentModal from '../comments/CommentModal';
import AISuggestion from '../AI/AISuggestion';
import AnnotationPin from './AnnotationPin';
import { designAPI } from '../../services/api';
import { btnOutline, spinnerLg } from '../../utils/classes';

const DesignViewer = ({ design, onAnnotationAdded, onBack, onDelete }) => {
  const [annotations, setAnnotations] = useState(design.annotations || []);
  const [showModal, setShowModal] = useState(false);
  const [clickPosition, setClickPosition] = useState({ x: 0, y: 0 });
  const [selectedAnnotation, setSelectedAnnotation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showAnnotationList, setShowAnnotationList] = useState(true);
  const [copied, setCopied] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const imageContainerRef = useRef(null);
  const imageRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setAnnotations(design.annotations || []);
  }, [design.annotations]);

  // Collapse the sidebar automatically on narrow viewports so the canvas
  // always keeps usable space, but let the user re-open it manually.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const apply = () => setShowAnnotationList(!mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  const handleImageLoad = (e) => {
    setNaturalSize({
      width: e.target.naturalWidth,
      height: e.target.naturalHeight,
    });
    setImageLoaded(true);
  };

  const handleImageClick = (e) => {
    // Prevent adding pins if we are clicking on an existing pin
    if (e.target.closest('.annotation-pin')) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));

    setClickPosition({ x: clampedX, y: clampedY });
    setShowModal(true);
  };

  const handleAddAnnotation = async (comment) => {
    try {
      setLoading(true);
      const response = await designAPI.addAnnotation(design._id, {
        x: clickPosition.x,
        y: clickPosition.y,
        comment: comment
      });

      const newAnnotation = response.data;
      setAnnotations([...annotations, newAnnotation]);
      onAnnotationAdded(newAnnotation);
      setShowModal(false);
      toast.success('Annotation added with AI suggestion');
    } catch (error) {
      console.error('Error adding annotation:', error);
      toast.error(error.response?.data?.error || 'Failed to add annotation');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnnotation = async (annotationId) => {
    if (!window.confirm('Delete this annotation?')) return;

    try {
      await designAPI.deleteAnnotation(design._id, annotationId);
      setAnnotations(annotations.filter(a => a._id !== annotationId));
      if (selectedAnnotation?._id === annotationId) {
        setSelectedAnnotation(null);
      }
      toast.success('Annotation deleted');
    } catch (error) {
      console.error('Error deleting annotation:', error);
      toast.error('Failed to delete annotation');
    }
  };

  const handleRegenerateAI = async (annotationId) => {
    try {
      setLoading(true);
      const response = await designAPI.regenerateAI(design._id, annotationId);

      setAnnotations(annotations.map(a =>
        a._id === annotationId ? response.data : a
      ));

      if (selectedAnnotation?._id === annotationId) {
        setSelectedAnnotation(response.data);
      }

      toast.success('AI suggestion regenerated');
    } catch (error) {
      console.error('Error regenerating AI:', error);
      toast.error('Failed to regenerate AI suggestion');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await designAPI.export(design._id);
      const dataStr = JSON.stringify(response.data, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

      const exportFileDefaultName = `${design.title}_export.json`;

      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();

      toast.success('Design exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export design');
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/design/${design._id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Link copied to clipboard');
    }
  };

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  const handleZoomReset = () => setZoomLevel(1);

  const handleDeleteDesign = () => {
    if (window.confirm(`Delete "${design.title}" and all its annotations?`)) {
      onDelete(design._id);
    }
  };

  const getSortedAnnotations = () => {
    const sorted = [...annotations];
    switch (sortBy) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      case 'oldest':
        return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      case 'ai':
        return sorted.sort((a, b) => (a.aiSuggestion ? 1 : 0) - (b.aiSuggestion ? 1 : 0));
      default:
        return sorted;
    }
  };

  const sortedAnnotations = getSortedAnnotations();
  const headerBtn = 'flex items-center gap-2 px-3 py-1.5 text-sm font-medium transition-colors rounded-md';

  // Scaled pixel dimensions for the image wrapper. Using explicit width/height
  // instead of a CSS transform means the scrollable area actually grows with
  // zoom, so zoomed-in content can be scrolled into view instead of clipping.
  const scaledWidth = naturalSize.width * zoomLevel;
  const scaledHeight = naturalSize.height * zoomLevel;

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-[600px] animate-fade-in flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">

      {/* Top Navigation Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <button
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            onClick={() => (onBack ? onBack() : navigate('/'))}
            title="Back to Dashboard"
          >
            <FiArrowLeft size={18} />
          </button>

          <div className="hidden h-6 w-px bg-gray-200 sm:block"></div>

          <div className="flex min-w-0 flex-col">
            <h2 className="m-0 truncate text-base font-semibold text-gray-900 leading-tight">{design.title}</h2>
            <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
              <span className="flex items-center gap-1">
                {design.isPublic ? <FiGlobe size={12} /> : <FiLock size={12} />}
                {design.isPublic ? 'Public' : 'Private'}
              </span>
              <span className="flex items-center gap-1">
                <FiMessageSquare size={12} /> {annotations.length}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className={`${btnOutline} ${headerBtn}`} onClick={handleShare}>
            {copied ? <FiCheck /> : <FiShare2 />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
          </button>
          <button className={`${btnOutline} ${headerBtn}`} onClick={handleExport}>
            <FiDownload /> <span className="hidden sm:inline">Export</span>
          </button>
          <button
            className={`${headerBtn} ${
              showAnnotationList ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:bg-gray-100'
            }`}
            onClick={() => setShowAnnotationList(prev => !prev)}
            title={showAnnotationList ? 'Hide comments panel' : 'Show comments panel'}
          >
            <FiSidebar />
          </button>
          <div className="h-6 w-px bg-gray-200 mx-1"></div>
          <button className="flex h-8 w-8 items-center justify-center rounded-md text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors" onClick={handleDeleteDesign} title="Delete Design">
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="flex flex-1 overflow-hidden bg-gray-50/50">

        {/* Canvas Area */}
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div
            className="absolute inset-0 cursor-crosshair overflow-auto"
            ref={imageContainerRef}
          >
            <div className="flex min-h-full w-full items-center justify-center p-8">
              <div
                className="relative shrink-0 shadow-sm"
                style={
                  imageLoaded
                    ? { width: scaledWidth, height: scaledHeight }
                    : undefined
                }
                onClick={handleImageClick}
              >
                <img
                  ref={imageRef}
                  src={design.imageUrl}
                  alt={design.title}
                  className={`block h-full w-full max-w-none select-none transition-opacity duration-300 ${
                    imageLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={!imageLoaded ? { width: 'auto', height: 'auto' } : undefined}
                  onLoad={handleImageLoad}
                  draggable={false}
                />

                {/* Annotations layer */}
                {imageLoaded && annotations.map((annotation, index) => (
                  <AnnotationPin
                    key={annotation._id || index}
                    annotation={annotation}
                    index={index}
                    isActive={selectedAnnotation?._id === annotation._id}
                    onClick={() => {
                      setSelectedAnnotation(
                        selectedAnnotation?._id === annotation._id ? null : annotation
                      );
                    }}
                    onDelete={() => handleDeleteAnnotation(annotation._id)}
                  />
                ))}
              </div>
            </div>
          </div>

          {!imageLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-gray-400">
              <div className={spinnerLg}></div>
              <p className="text-sm font-medium">Loading canvas...</p>
            </div>
          )}

          {/* Floating Zoom Controls */}
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-gray-200 bg-white/90 p-1 shadow-sm backdrop-blur-md">
            <button className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40" onClick={handleZoomOut} disabled={zoomLevel <= 0.5} title="Zoom Out">
              <FiZoomOut size={16} />
            </button>
            <span className="w-12 text-center text-xs font-medium text-gray-600">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40" onClick={handleZoomIn} disabled={zoomLevel >= 3} title="Zoom In">
              <FiZoomIn size={16} />
            </button>
            <div className="mx-1 h-4 w-px bg-gray-300"></div>
            <button className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-900" onClick={handleZoomReset} title="Reset Zoom">
              <FiMaximize size={16} />
            </button>
          </div>
        </div>

        {/* Right Sidebar - Annotations & Feedback */}
        {showAnnotationList && (
          <div className="flex w-full max-w-xs shrink-0 flex-col border-l border-gray-200 bg-white sm:w-80">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-900">Comments</h4>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                {annotations.length}
              </span>
            </div>

            <div className="border-b border-gray-100 p-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full cursor-pointer rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="ai">Has AI Suggestions</option>
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {sortedAnnotations.length === 0 ? (
                <div className="mt-12 flex flex-col items-center justify-center px-4 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-50">
                    <FiMessageSquare className="text-gray-300" size={24} />
                  </div>
                  <h5 className="mb-1 text-sm font-medium text-gray-900">No feedback yet</h5>
                  <p className="text-xs text-gray-500">Click anywhere on the design canvas to drop a pin and leave a comment.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {sortedAnnotations.map((annotation, index) => {
                    const isActive = selectedAnnotation?._id === annotation._id;
                    return (
                      <div
                        key={annotation._id || index}
                        className={`cursor-pointer rounded-lg border p-3 transition-all duration-200 ${
                          isActive
                            ? 'border-blue-500 bg-blue-50/30 shadow-sm'
                            : 'border-transparent bg-white hover:border-gray-200 hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedAnnotation(isActive ? null : annotation)}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
                              {index + 1}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(annotation.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {annotation.aiSuggestion && (
                            <FiCpu className="text-indigo-400" size={14} title="AI Suggestion Attached" />
                          )}
                        </div>
                        <p className="m-0 text-sm text-gray-700 line-clamp-3">{annotation.comment}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Annotation Detail Panel */}
            {selectedAnnotation && (
              <div className="max-h-[60%] shrink-0 overflow-y-auto border-t border-gray-200 bg-gray-50 p-5 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] animate-slide-up">
                <div className="mb-3 flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-gray-900">
                    Thread #{annotations.indexOf(selectedAnnotation) + 1}
                  </h5>
                  <button
                    className="rounded-md p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-900"
                    onClick={() => setSelectedAnnotation(null)}
                  >
                    <FiX size={16} />
                  </button>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-800 leading-relaxed">
                    {selectedAnnotation.comment}
                  </p>
                </div>

                {selectedAnnotation.aiSuggestion && (
                  <div className="mb-4">
                    <AISuggestion
                      suggestion={selectedAnnotation.aiSuggestion}
                      onRegenerate={() => handleRegenerateAI(selectedAnnotation._id)}
                      loading={loading}
                    />
                  </div>
                )}

                <button
                  className={`${btnOutline} flex w-full justify-center text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200`}
                  onClick={() => handleDeleteAnnotation(selectedAnnotation._id)}
                >
                  <FiTrash2 className="mr-2" /> Delete Thread
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <CommentModal
          onClose={() => setShowModal(false)}
          onSubmit={handleAddAnnotation}
          loading={loading}
        />
      )}
    </div>
  );
};

export default DesignViewer;
