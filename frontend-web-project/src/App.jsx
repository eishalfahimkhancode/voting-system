import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AnimatePresence } from 'framer-motion';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';

// Public Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import CandidatesPage from './pages/public/CandidatesPage';
import ResultsPage from './pages/public/ResultsPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import BlockchainLedger from './pages/public/BlockchainLedger';

// User Pages
import UserDashboard from './pages/user/UserDashboard';
import VotePage from './pages/user/VotePage';
import VoteConfirmation from './pages/user/VoteConfirmation';
import UserProfile from './pages/user/UserProfile';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import CandidateManagement from './pages/admin/CandidateManagement';
import UserManagement from './pages/admin/UserManagement';
import ElectionResults from './pages/admin/ElectionResults';
import TestingDashboard from './pages/admin/TestingDashboard';

// Layout
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/admin/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Admin Routes (no main navbar) */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/testing-dashboard" element={<AdminRoute><TestingDashboard /></AdminRoute>} />

        {/* Public + User Routes with Navbar */}
        <Route path="/*" element={
          <>
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/candidates" element={<CandidatesPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/ledger" element={<BlockchainLedger />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
                <Route path="/vote" element={<ProtectedRoute><VotePage /></ProtectedRoute>} />
                <Route path="/vote/confirmation" element={<ProtectedRoute><VoteConfirmation /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
              </Routes>
            </main>
            <Footer />
          </>
        } />
      </Routes>
    </AnimatePresence>
  );
};

const AppContent = () => {
  const { darkMode } = useAuth();

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme={darkMode ? 'dark' : 'light'}
        />
        <AnimatedRoutes />
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
