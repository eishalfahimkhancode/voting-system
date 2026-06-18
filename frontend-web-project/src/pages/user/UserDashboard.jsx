import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { voteService } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiCheckCircle, FiUser, FiBarChart2, FiClock, FiDownload } from 'react-icons/fi';
import { GiVote } from 'react-icons/gi';
import AnimatedPage, { staggerContainer, staggerItem } from '../../components/common/AnimatedPage';

const UserDashboard = () => {
  const { user } = useAuth();
  const [voteStatus, setVoteStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || '';

  useEffect(() => {
    fetchVoteStatus();
  }, []);

  const fetchVoteStatus = async () => {
    try {
      const res = await voteService.getStatus();
      setVoteStatus(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const maskedCnic = user?.cnic?.replace(/(\d{5})-(\d{7})-(\d{1})/, (_, a, b, c) => `${a}-${'*'.repeat(7)}-${c}`);

  return (
    <AnimatedPage>
      <div className="page-container">
        {/* Welcome Banner */}
        <motion.div
          className="rounded-2xl bg-pakistan-gradient p-8 mb-8 text-white hero-pattern relative overflow-hidden"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="relative">
            <p className="text-green-200 text-sm mb-1">Welcome back,</p>
            <h1 className="font-display text-3xl font-bold mb-1">{user?.fullName}</h1>
            <p className="text-green-200 text-sm">{maskedCnic}</p>
            {!user?.hasVoted && (
              <motion.div
                className="mt-4"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Link to="/vote" className="btn-gold text-sm px-5 py-2.5">
                  <GiVote /> Cast Your Vote Now
                </Link>
              </motion.div>
            )}
          </div>
        </motion.div>

        {user?.hasVoted && voteStatus?.votedFor && (
          <motion.div
            className="rounded-3xl border border-green-200 bg-green-50/90 dark:bg-green-900/20 dark:border-green-800 p-6 mb-8 shadow-sm"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="uppercase text-xs font-semibold tracking-[0.2em] text-green-700 dark:text-green-300">Vote Confirmed</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">Thank you for participating!</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                  Your vote for <span className="font-semibold text-green-800 dark:text-green-200">{voteStatus.votedFor.name}</span> has been recorded securely. A confirmation email has been sent to <span className="font-medium">{user?.email}</span>.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-slate-800 px-4 py-3 shadow-sm">
                <GiVote className="text-green-600 dark:text-green-300 text-2xl" />
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Selected candidate</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{voteStatus.votedFor.name}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Stats */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          {[
            { icon: user?.hasVoted ? <FiCheckCircle /> : <GiVote />, title: 'Voting Status', value: user?.hasVoted ? 'Voted ✅' : 'Not Voted', color: user?.hasVoted ? 'green' : 'yellow' },
            { icon: <FiUser />, title: 'Account Status', value: 'Verified', subtitle: 'CNIC Validated', color: 'blue' },
            { icon: <FiBarChart2 />, title: 'Election', value: '2026', subtitle: 'Karachi General', color: 'purple' },
            { icon: <FiClock />, title: 'Registered', value: new Date(user?.registeredAt || Date.now()).toLocaleDateString('en-PK', { month: 'short', year: 'numeric' }), color: 'green' },
          ].map((stat, i) => (
            <motion.div key={i} variants={staggerItem} transition={{ duration: 0.4 }}>
              <StatCard icon={stat.icon} title={stat.title} value={stat.value} subtitle={stat.subtitle} color={stat.color} />
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          {/* Vote Status Card */}
          <motion.div className="card p-6" variants={staggerItem} transition={{ duration: 0.5 }}>
            <h2 className="font-bold text-lg mb-5" style={{ color: 'var(--text-primary)' }}>Your Voting Status</h2>
            {voteStatus?.hasVoted ? (
              <motion.div
                className="flex items-center gap-4 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <div className="w-14 h-14 rounded-xl bg-pakistan-green flex items-center justify-center text-white text-xl font-bold">
                  <FiCheckCircle size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-pakistan-green" />
                    <span className="font-semibold text-pakistan-green dark:text-emerald-400">Vote Successfully Recorded</span>
                  </div>
                  <p className="font-bold mt-1 text-slate-700 dark:text-slate-300">Your vote is securely encrypted.</p>
                  <p className="text-sm text-slate-500 mt-2">To guarantee absolute anonymity, your choice is not visible here or in the database.</p>
                  
                  <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <button 
                      onClick={() => window.open(voteService.getReceiptUrl(), '_blank')}
                      className="flex items-center gap-2 bg-pakistan-green text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors shadow-md"
                    >
                      <FiDownload /> Download Cryptographic Receipt
                    </button>

                    {voteStatus.votedAt && (
                      <p className="text-xs text-slate-400">
                        Timestamp: {new Date(voteStatus.votedAt).toLocaleString('en-PK')}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-8">
                <GiVote className="text-5xl text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 dark:text-slate-400 mb-4">You haven't voted yet. Cast your vote now!</p>
                <Link to="/vote" className="btn-primary text-sm px-6 py-2.5">
                  <GiVote /> Vote Now
                </Link>
              </div>
            )}
          </motion.div>

          {/* Quick Links */}
          <motion.div className="card p-6" variants={staggerItem} transition={{ duration: 0.5 }}>
            <h2 className="font-bold text-lg mb-5" style={{ color: 'var(--text-primary)' }}>Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { to: '/vote', icon: <GiVote />, label: 'Cast Vote', color: 'bg-green-50 dark:bg-green-900/20 text-pakistan-green', disabled: user?.hasVoted },
                { to: '/candidates', icon: <FiUser />, label: 'Candidates', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600' },
                { to: '/results', icon: <FiBarChart2 />, label: 'Live Results', color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600' },
                { to: '/profile', icon: <FiUser />, label: 'My Profile', color: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600' },
              ].map((item, i) => (
                <motion.div key={item.to} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to={item.to}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all hover:shadow-md ${item.color} ${item.disabled ? 'opacity-50 pointer-events-none' : ''}`}
                  >
                    <div className="text-2xl">{item.icon}</div>
                    <span className="text-sm font-semibold">{item.label}</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </AnimatedPage>
  );
};

export default UserDashboard;
