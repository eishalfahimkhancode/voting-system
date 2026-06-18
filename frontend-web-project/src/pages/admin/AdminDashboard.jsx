import { useState, useEffect } from 'react';
import { Routes, Route, Link, NavLink, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/api';
import { toast } from 'react-toastify';
import {
  FiHome, FiUsers, FiBarChart2, FiLogOut, FiMenu, FiX,
  FiShield, FiSun, FiMoon, FiPieChart
} from 'react-icons/fi';
import { GiVote } from 'react-icons/gi';
import { MdHowToVote, MdPeopleAlt } from 'react-icons/md';
import AdminOverview from './AdminOverview';
import CandidateManagement from './CandidateManagement';
import UserManagement from './UserManagement';
import ElectionResults from './ElectionResults';
import DemographicsDashboard from './DemographicsDashboard';

const AdminDashboard = () => {
  const { logout, darkMode, toggleDarkMode, isAdmin, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  if (loading) return null;
  if (!isAdmin) return <Navigate to="/admin/login" replace />;

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
    toast.info('Logged out from admin panel');
  };

  const navItems = [
    { to: '/admin', icon: <FiHome />, label: 'Dashboard', end: true },
    { to: '/admin/candidates', icon: <MdHowToVote />, label: 'Candidates' },
    { to: '/admin/users', icon: <FiUsers />, label: 'Users' },
    { to: '/admin/demographics', icon: <FiPieChart />, label: 'Demographics' },
    { to: '/admin/results', icon: <FiBarChart2 />, label: 'Results' },
  ];

  return (
    <div className={`${darkMode ? 'dark' : ''} flex h-screen bg-slate-100 dark:bg-slate-900 overflow-hidden`}>

      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-60' : 'w-16'} flex-shrink-0 bg-slate-900 dark:bg-slate-950 text-white flex flex-col transition-all duration-300`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
            <FiShield className="text-lg" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <div className="font-bold text-sm leading-none">Admin Panel</div>
              <div className="text-slate-400 text-xs mt-0.5">Karachi Voting</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`
              }>
              <span className="text-lg flex-shrink-0">{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="px-2 pb-4 space-y-1 border-t border-slate-700 pt-4">
          <button onClick={toggleDarkMode}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
            <span className="text-lg flex-shrink-0">{darkMode ? <FiSun /> : <FiMoon />}</span>
            {sidebarOpen && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors">
            <span className="text-lg flex-shrink-0"><FiLogOut /></span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            {sidebarOpen ? <FiX /> : <FiMenu />}
          </button>
          <div className="flex items-center gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">Admin Portal</div>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">A</div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="candidates" element={<CandidateManagement />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="demographics" element={<DemographicsDashboard />} />
            <Route path="results" element={<ElectionResults />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
