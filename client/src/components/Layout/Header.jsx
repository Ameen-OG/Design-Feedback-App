import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiHome, FiPlus, FiLogOut, FiMenu, FiX, FiLayers } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-[1000] border-b border-gray-200 bg-white px-6 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between">
        {/* Crisp, Minimal Branding */}
        <div
          className="flex cursor-pointer select-none items-center gap-2"
          onClick={() => navigate('/')}
        >
          <FiLayers className="text-blue-600" size={18} />
          <span className="text-sm font-semibold tracking-tight text-gray-900">
            DesignFeedback
          </span>
        </div>

        {isAuthenticated && (
          <>
            <button
              className="hidden cursor-pointer border-none bg-transparent p-2 text-gray-500 max-md:block hover:text-gray-900"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>

            <nav
              className={`flex items-center gap-1 max-md:absolute max-md:left-0 max-md:right-0 max-md:top-[56px] max-md:flex-col max-md:gap-1 max-md:bg-white max-md:border-b max-md:border-gray-200 max-md:p-4 max-md:shadow-sm max-md:transition-all max-md:duration-200 ${
                menuOpen
                  ? 'max-md:visible max-md:translate-y-0 max-md:opacity-100'
                  : 'max-md:invisible max-md:-translate-y-2 max-md:opacity-0'
              }`}
            >
              <Link
                to="/"
                className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-gray-600 no-underline transition-colors hover:bg-gray-50 hover:text-gray-900 max-md:w-full max-md:py-2.5"
                onClick={() => setMenuOpen(false)}
              >
                <FiHome size={14} /> Dashboard
              </Link>
              <Link
                to="/upload"
                className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-gray-600 no-underline transition-colors hover:bg-gray-50 hover:text-gray-900 max-md:w-full max-md:py-2.5"
                onClick={() => setMenuOpen(false)}
              >
                <FiPlus size={14} /> New Design
              </Link>

              <div className="mx-2 h-4 w-px bg-gray-200 max-md:hidden"></div>

              {/* Professionalized Avatar Badge */}
              <div className="flex items-center gap-2 rounded-md py-1 px-2 max-md:w-full max-md:p-2.5 max-md:bg-gray-50">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-900 text-[10px] font-semibold text-white uppercase">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <span className="text-xs font-medium text-gray-700">{user?.name}</span>
              </div>

              <button
                className="flex cursor-pointer items-center gap-2 rounded-md bg-transparent px-3 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 max-md:w-full max-md:py-2.5"
                onClick={handleLogout}
              >
                <FiLogOut size={14} /> Logout
              </button>
            </nav>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;