import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiLock, FiPhone, FiEye, FiEyeOff, FiCheckCircle } from 'react-icons/fi';
import { GiVote } from 'react-icons/gi';

const RegisterPage = () => {
  const [form, setForm] = useState({
    fullName: '', cnic: '', phone: '', email: '', password: '', confirmPassword: ''
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const formatCnic = (val) => {
    const digits = val.replace(/\D/g, '');
    if (digits.length <= 5) return digits;
    if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
  };

  const handleCnicChange = (e) => {
    setForm({ ...form, cnic: formatCnic(e.target.value) });
  };

  const validateForm = () => {
    if (!form.fullName || form.fullName.length < 3) return 'Full name must be at least 3 characters';
    if (!/^\d{5}-\d{7}-\d{1}$/.test(form.cnic)) return 'CNIC format: XXXXX-XXXXXXX-X';
    if (!/^(\+92|0)[0-9]{10}$/.test(form.phone)) return 'Enter valid Pakistani phone (03XXXXXXXXX)';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Enter a valid email address';
    if (form.password.length < 6) return 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) return 'Passwords do not match';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = validateForm();
    if (error) return toast.error(error);
    setLoading(true);
    try {
      const res = await register(form);
      toast.success(res.message || 'Registration successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const cnicValid = /^\d{5}-\d{7}-\d{1}$/.test(form.cnic);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-pakistan-green flex items-center justify-center mx-auto mb-4 shadow-lg">
            <GiVote className="text-white text-2xl" />
          </div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Voter Registration</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Create your voter account to participate</p>
        </div>

        <div className="card p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="label">Full Name <span className="text-red-500">*</span></label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" className="input-field pl-10" placeholder="Muhammad Ali Khan"
                  value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
            </div>

            {/* CNIC */}
            <div>
              <label className="label">CNIC Number <span className="text-red-500">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🪪</span>
                <input type="text" className="input-field pl-10 pr-10" placeholder="XXXXX-XXXXXXX-X"
                  value={form.cnic} onChange={handleCnicChange} maxLength={15} />
                {form.cnic && (
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${cnicValid ? 'text-green-500' : 'text-red-400'}`}>
                    {cnicValid ? <FiCheckCircle /> : '✗'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">Format: 42101-1234567-1</p>
            </div>

            {/* Phone */}
            <div>
              <label className="label">Phone Number <span className="text-red-500">*</span></label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="tel" className="input-field pl-10" placeholder="03XX-XXXXXXX"
                  value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="label">Email Address <span className="text-red-500">*</span></label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" className="input-field pl-10" placeholder="your@email.com"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Password <span className="text-red-500">*</span></label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={showPass ? 'text' : 'password'} className="input-field pl-10 pr-8" placeholder="Min. 6 chars"
                    value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPass ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Confirm Password <span className="text-red-500">*</span></label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="password" className="input-field pl-10" placeholder="Repeat password"
                    value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Registering...
                </span>
              ) : 'Create Voter Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Already registered?{' '}
            <Link to="/login" className="text-pakistan-green dark:text-emerald-400 font-semibold hover:underline">Sign in here</Link>
            {' '}or{' '}
            <Link to="/admin/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Admin login</Link>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
