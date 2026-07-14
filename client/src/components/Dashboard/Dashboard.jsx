import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiPlus, FiTrash2, FiEye, FiEdit2, FiShare2, FiLock, FiUnlock, 
  FiGrid, FiList, FiClock, FiMessageSquare, FiCpu, FiPieChart, 
  FiActivity, FiImage, FiGlobe, FiLayers
} from 'react-icons/fi';
import { designAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';
import { btnPrimary, btnOutline, btnDanger, spinnerLg } from '../../utils/classes';

const cardActionBtn =
  'flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent text-gray-400 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900 hover:border-gray-200';

const Dashboard = () => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDesigns, setSelectedDesigns] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [sortBy, setSortBy] = useState('-createdAt');
  const [filterBy, setFilterBy] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [expandedStats, setExpandedStats] = useState(false);
  const [recentActivity, setRecentActivity] = useState([]);
  
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    loadDashboard();
    generateRecentActivity();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [designsRes, statsRes] = await Promise.all([
        designAPI.getAll(),
        designAPI.getStats()
      ]);
      setDesigns(designsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const generateRecentActivity = () => {
    // Replaced emojis with react-icons for a cleaner look
    const activities = [
      { id: 1, type: 'upload', message: 'You uploaded a new design', time: '2 hours ago', icon: <FiImage /> },
      { id: 2, type: 'annotation', message: 'You added an annotation to "home page"', time: '3 hours ago', icon: <FiMessageSquare /> },
      { id: 3, type: 'ai', message: 'AI suggestion generated for "home page"', time: '5 hours ago', icon: <FiCpu /> }
    ];
    setRecentActivity(activities);
  };

  const getSortedDesigns = () => {
    const sorted = [...filteredDesigns];
    switch (sortBy) {
      case '-createdAt':
        return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      case 'createdAt':
        return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      case 'title':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case '-title':
        return sorted.sort((a, b) => b.title.localeCompare(a.title));
      case '-annotations':
        return sorted.sort((a, b) => (b.annotations?.length || 0) - (a.annotations?.length || 0));
      default:
        return sorted;
    }
  };

  const getFilteredDesigns = () => {
    let filtered = designs.filter(design =>
      design.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    switch (filterBy) {
      case 'public':
        return filtered.filter(d => d.isPublic);
      case 'private':
        return filtered.filter(d => !d.isPublic);
      case 'hasAI':
        return filtered.filter(d => d.annotations?.some(a => a.aiSuggestion));
      default:
        return filtered;
    }
  };

  const filteredDesigns = getFilteredDesigns();
  const sortedDesigns = getSortedDesigns();

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSelectDesign = (designId) => {
    setSelectedDesigns(prev => {
      const newSelection = prev.includes(designId)
        ? prev.filter(id => id !== designId)
        : [...prev, designId];
      setShowBulkActions(newSelection.length > 0);
      return newSelection;
    });
  };

  const handleSelectAll = () => {
    if (selectedDesigns.length === sortedDesigns.length) {
      setSelectedDesigns([]);
      setShowBulkActions(false);
    } else {
      setSelectedDesigns(sortedDesigns.map(d => d._id));
      setShowBulkActions(true);
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedDesigns.length} design(s)?`)) return;
    
    try {
      await designAPI.bulkDelete(selectedDesigns);
      toast.success(`${selectedDesigns.length} design(s) deleted`);
      setSelectedDesigns([]);
      setShowBulkActions(false);
      loadDashboard();
    } catch (error) {
      toast.error('Failed to delete designs');
    }
  };

  const handleBulkPublic = async (isPublic) => {
    try {
      await designAPI.bulkUpdatePublic(selectedDesigns, isPublic);
      toast.success(`Updated ${selectedDesigns.length} design(s)`);
      setSelectedDesigns([]);
      setShowBulkActions(false);
      loadDashboard();
    } catch (error) {
      toast.error('Failed to update designs');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this design?')) return;
    
    try {
      await designAPI.delete(id);
      toast.success('Design deleted successfully');
      loadDashboard();
    } catch (error) {
      toast.error('Failed to delete design');
    }
  };

  const handleShare = async (design) => {
    const url = `${window.location.origin}/design/${design._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard');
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

  const handleTogglePublic = async (design) => {
    try {
      await designAPI.update(design._id, { isPublic: !design.isPublic });
      toast.success(`Design is now ${!design.isPublic ? 'public' : 'private'}`);
      loadDashboard();
    } catch (error) {
      toast.error('Failed to update design');
    }
  };

  const getAnnotationCount = (design) => design.annotations?.length || 0;
  const getAICount = (design) => design.annotations?.filter(a => a.aiSuggestion)?.length || 0;

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <div className={spinnerLg}></div>
        <p className="text-sm text-gray-500 font-medium">Loading workspace...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in rounded-xl border border-gray-100 bg-white p-8 shadow-sm max-md:p-4">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 max-md:flex-col max-md:items-stretch">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 max-md:text-xl">
            Welcome back, {user?.name || 'Designer'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">Manage your designs and feedback</p>
        </div>
        <div className="flex gap-3">
          <button className={btnPrimary} onClick={() => navigate('/upload')}>
            <FiPlus className="mr-2" /> New Design
          </button>
        </div>
      </div>

      {stats && (
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-2">
            <h3 className="flex items-center text-sm font-semibold text-gray-900 uppercase tracking-wider">
              <FiPieChart className="mr-2" /> Overview
            </h3>
            <button
              className="cursor-pointer rounded-md border-none bg-transparent px-3 py-1 text-xs font-medium text-gray-500 hover:text-gray-900"
              onClick={() => setExpandedStats(!expandedStats)}
            >
              {expandedStats ? 'Show Less' : 'Show More'}
            </button>
          </div>
          <div
            className={`grid gap-4 transition-all duration-300 max-[480px]:grid-cols-1 max-md:grid-cols-2 ${
              expandedStats
                ? 'grid-cols-[repeat(auto-fit,minmax(200px,1fr))]'
                : 'grid-cols-[repeat(auto-fit,minmax(180px,1fr))]'
            }`}
          >
            {[
              { icon: <FiLayers />, value: stats.totalDesigns, label: 'Total Designs' },
              { icon: <FiMessageSquare />, value: stats.totalAnnotations, label: 'Comments' },
              { icon: <FiCpu />, value: Math.round(stats.aiCoverage || 0) + '%', label: 'AI Coverage' },
              { icon: <FiGlobe />, value: stats.publicDesigns || 0, label: 'Public Designs' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-4 rounded-lg border border-gray-100 bg-gray-50/50 p-4"
              >
                <div className="text-xl text-gray-400">{stat.icon}</div>
                <div>
                  <h3 className="m-0 text-xl font-semibold text-gray-900">{stat.value}</h3>
                  <p className="m-0 text-xs font-medium text-gray-500">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {recentActivity.length > 0 && (
        <div className="mb-8 rounded-lg border border-gray-100 bg-gray-50/50 px-6 py-4">
          <h3 className="mb-4 flex items-center text-sm font-semibold text-gray-900 uppercase tracking-wider">
            <FiActivity className="mr-2" /> Recent Activity
          </h3>
          <div className="flex flex-col gap-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center gap-3 text-sm text-gray-600">
                <span className="text-gray-400">{activity.icon}</span>
                <span className="flex-1">{activity.message}</span>
                <span className="text-xs text-gray-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 max-md:flex-col max-md:items-stretch border-t border-gray-100 pt-6">
        <div className="min-w-[200px] max-w-[400px] flex-1 max-md:max-w-full">
          <input
            type="text"
            placeholder="Search designs..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-4 py-2 text-sm transition-all duration-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4 max-[480px]:gap-2 max-md:justify-between">
          <div className="flex gap-2 max-[480px]:w-full">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="cursor-pointer rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 transition-all duration-200 focus:border-blue-500 focus:outline-none max-[480px]:flex-1"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="title">Alphabetical A-Z</option>
              <option value="-title">Alphabetical Z-A</option>
              <option value="-annotations">Most Comments</option>
            </select>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="cursor-pointer rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 transition-all duration-200 focus:border-blue-500 focus:outline-none max-[480px]:flex-1"
            >
              <option value="all">All Designs</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
              <option value="hasAI">Has AI Suggestions</option>
            </select>
          </div>
          <div className="flex gap-1 rounded-md border border-gray-200 bg-gray-50 p-1">
            <button
              className={`cursor-pointer rounded border-none px-2.5 py-1.5 transition-all duration-200 ${
                viewMode === 'grid'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'bg-transparent text-gray-400 hover:text-gray-700'
              }`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <FiGrid />
            </button>
            <button
              className={`cursor-pointer rounded border-none px-2.5 py-1.5 transition-all duration-200 ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'bg-transparent text-gray-400 hover:text-gray-700'
              }`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <FiList />
            </button>
          </div>
        </div>
      </div>

      {showBulkActions && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-100 bg-blue-50/50 px-4 py-3 max-md:flex-col max-md:items-stretch">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              checked={selectedDesigns.length === sortedDesigns.length && sortedDesigns.length > 0}
              onChange={handleSelectAll}
            />
            <span className="text-sm font-medium text-blue-900">{selectedDesigns.length} selected</span>
          </div>
          <div className="flex flex-wrap gap-2 max-md:justify-center">
            <button className={`${btnOutline} px-3 py-1.5 text-xs`} onClick={() => handleBulkPublic(true)}>
              <FiUnlock className="mr-1.5" /> Make Public
            </button>
            <button className={`${btnOutline} px-3 py-1.5 text-xs`} onClick={() => handleBulkPublic(false)}>
              <FiLock className="mr-1.5" /> Make Private
            </button>
            <button className={`${btnDanger} px-3 py-1.5 text-xs`} onClick={handleBulkDelete}>
              <FiTrash2 className="mr-1.5" /> Delete Selected
            </button>
          </div>
        </div>
      )}

      {filteredDesigns.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 px-8 py-16 text-center">
          <FiImage className="mx-auto mb-4 text-4xl text-gray-300" />
          <h3 className="mb-1 text-lg font-medium text-gray-900">No designs yet</h3>
          <p className="mb-6 text-sm text-gray-500">Upload your first design to start gathering feedback</p>
          <button className={btnPrimary} onClick={() => navigate('/upload')}>
            <FiPlus className="mr-2" /> Upload File
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6 max-md:grid-cols-1'
              : 'flex flex-col gap-4'
          }
        >
          {sortedDesigns.map((design) => (
            <div
              key={design._id}
              className={`group overflow-hidden rounded-lg border border-gray-200 bg-white transition-all duration-200 hover:border-gray-300 hover:shadow-sm ${
                viewMode === 'list'
                  ? 'flex max-lg:flex-col lg:flex-row'
                  : ''
              }`}
            >
              {/* Simplified Image Container - Clickable */}
              <div
                onClick={() => navigate(`/design/${design._id}`)}
                className={`relative cursor-pointer overflow-hidden bg-gray-50 ${
                  viewMode === 'list'
                    ? 'w-full shrink-0 pt-[75%] lg:w-[200px] lg:min-h-[150px] lg:pt-0 lg:[&_img]:relative lg:[&_img]:h-full'
                    : 'pt-[75%]'
                }`}
              >
                <img
                  src={design.imageUrl}
                  alt={design.title}
                  className="absolute left-0 top-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gray-900/0 transition-colors duration-200 group-hover:bg-gray-900/5"></div>
                
                {design.isPublic && (
                  <span className="absolute left-3 top-3 rounded-md bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-700 shadow-sm backdrop-blur-sm">
                    Public
                  </span>
                )}
                <div className="absolute bottom-3 left-3 flex gap-2">
                  <span className="flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-xs font-medium text-gray-700 shadow-sm backdrop-blur-sm">
                    <FiMessageSquare className="text-gray-400" /> {getAnnotationCount(design)}
                  </span>
                  {getAICount(design) > 0 && (
                    <span className="flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-xs font-medium text-gray-700 shadow-sm backdrop-blur-sm">
                      <FiCpu className="text-indigo-400" /> {getAICount(design)}
                    </span>
                  )}
                </div>
              </div>

              <div
                className={`flex flex-col justify-between p-4 ${
                  viewMode === 'list' ? 'flex-1' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={selectedDesigns.includes(design._id)}
                    onChange={() => handleSelectDesign(design._id)}
                  />
                  <div className="min-w-0 flex-1">
                    <h4 
                      className="m-0 cursor-pointer truncate text-sm font-semibold text-gray-900 hover:text-blue-600"
                      onClick={() => navigate(`/design/${design._id}`)}
                    >
                      {design.title}
                    </h4>
                    <span className="mt-1 flex items-center text-xs text-gray-500">
                       Added {new Date(design.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-end gap-1 border-t border-gray-50 pt-3">
                  <button
                    className={`${cardActionBtn} ${design.isPublic ? 'text-gray-900' : ''}`}
                    onClick={() => handleTogglePublic(design)}
                    title={design.isPublic ? 'Make Private' : 'Make Public'}
                  >
                    {design.isPublic ? <FiUnlock size={14} /> : <FiLock size={14} />}
                  </button>
                  <button className={cardActionBtn} onClick={() => handleShare(design)} title="Share Link">
                    <FiShare2 size={14} />
                  </button>
                  <button className={`${cardActionBtn} hover:!border-red-200 hover:!bg-red-50 hover:!text-red-600`} onClick={() => handleDelete(design._id)} title="Delete">
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;