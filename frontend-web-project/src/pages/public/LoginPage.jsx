import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { GiVote } from 'react-icons/gi';
import AnimatedPage, { scaleIn, staggerContainer, staggerItem } from '../../components/common/AnimatedPage';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const res = await login(form.email, form.password);
      toast.success(res.message || 'Login successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Header */}
          <motion.div
            className="text-center mb-8"
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            <motion.div
              className="w-16 h-16 rounded-2xl bg-pakistan-green flex items-center justify-center mx-auto mb-4 shadow-lg"
              variants={staggerItem}
              transition={{ duration: 0.5 }}
              animate={{ y: [0, -6, 0] }}
              whileHover={{ scale: 1.1, rotate: 5 }}
              style={{ animationDuration: '3s', animationIterationCount: 'infinite' }}
            >
              <GiVote className="text-white text-2xl" />
            </motion.div>
            <motion.h1
              className="font-display text-3xl font-bold"
              style={{ color: 'var(--text-primary)' }}
              variants={staggerItem}
              transition={{ duration: 0.5 }}
            >
              Welcome Back
            </motion.h1>
            <motion.p
              className="text-slate-500 dark:text-slate-400 mt-1"
              variants={staggerItem}
              transition={{ duration: 0.5 }}
            >
              Sign in to your voter account
            </motion.p>
          </motion.div>

          <motion.div
            className="card p-8 shadow-xl"
            variants={scaleIn}
            initial="initial"
            animate="animate"
            transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    className="input-field pl-10"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input-field pl-10 pr-10"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 text-base"
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.97 }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : 'Sign In'}
              </motion.button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-700 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Don't have an account?{' '}
                <Link to="/register" className="text-pakistan-green dark:text-emerald-400 font-semibold hover:underline">Register here</Link>
              </p>
              <p className="text-xs text-slate-400">
                Are you an admin?{' '}
                <Link to="/admin/login" className="text-blue-500 hover:underline">Admin Login</Link>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatedPage>
  );
};

export default LoginPage;
