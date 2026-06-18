import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { FiUser, FiCreditCard, FiPhone, FiMail, FiLock, FiCheckCircle, FiArrowRight, FiArrowLeft, FiEye, FiEyeOff } from 'react-icons/fi';
import AnimatedPage, { scaleIn, staggerContainer, staggerItem } from '../../components/common/AnimatedPage';

const RegisterPage = () => {
  const [form, setForm] = useState({
    fullName: '', cnic: '', phone: '', email: '', password: '', confirmPassword: '',
    age: '', gender: '', district: ''
  });
  const [step, setStep] = useState(1);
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

  const nextStep = async (e) => {
    e.preventDefault();
    if (step === 1) {
      if (!form.fullName || form.fullName.length < 3) return toast.error('Full name must be at least 3 characters');
      if (!/^\d{5}-\d{7}-\d{1}$/.test(form.cnic)) return toast.error('CNIC format: XXXXX-XXXXXXX-X');
      if (!/^(\+92|0)[0-9]{10}$/.test(form.phone)) return toast.error('Enter valid Pakistani phone (03XXXXXXXXX)');
      if (!/^\S+@\S+\.\S+$/.test(form.email)) return toast.error('Enter a valid email address');
      if (!form.age || parseInt(form.age) < 18) return toast.error('You must be at least 18 years old');
      if (!form.gender) return toast.error('Please select your gender');
      if (!form.district) return toast.error('Please select your district');
      
      setLoading(true);
      try {
        const { authService } = await import('../../services/api');
        await authService.checkCnic({ cnic: form.cnic });
        setStep(2);
      } catch (err) {
        toast.error(err.response?.data?.message || 'This CNIC is already registered');
      } finally {
        setLoading(false);
      }
    } else if (step === 2) {
      if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
      if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
      setStep(3);
    }
  };

  const prevStep = () => setStep(step - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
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
    <AnimatedPage>
      <div className="page-container flex justify-center items-center min-h-[80vh]">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Form Section */}
          <motion.div 
            className="lg:col-span-8 card p-6 sm:p-8 shadow-xl"
            variants={scaleIn}
            initial="initial"
            animate="animate"
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="text-center mb-8">
              <h1 className="section-title text-3xl mb-2">Voter Registration</h1>
              <p className="text-slate-500 dark:text-slate-400">Complete your registration to participate in elections.</p>
            </div>

            {/* Stepper */}
            <div className="flex justify-between items-center mb-8 relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 dark:bg-slate-800 -z-10 rounded-full"></div>
              <div 
                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-pakistan-green transition-all duration-500 rounded-full"
                style={{ width: `${(step - 1) * 50}%` }}
              ></div>
              
              {[1, 2, 3].map((s) => (
                <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${step >= s ? 'bg-pakistan-green text-white shadow-lg shadow-pakistan-green/30' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
                  {s < step ? <FiCheckCircle className="text-lg" /> : s}
                </div>
              ))}
            </div>

            <form onSubmit={step === 3 ? handleSubmit : nextStep} className="space-y-6">
              
              {/* STEP 1 */}
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="label">Full Name (as per CNIC)</label>
                      <div className="relative">
                        <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input type="text" className="input-field pl-10" placeholder="Muhammad Ali" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label className="label">CNIC Number</label>
                      <div className="relative">
                        <FiCreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input type="text" className="input-field pl-10" placeholder="42XXX-XXXXXXX-X" value={form.cnic} onChange={handleCnicChange} maxLength={15} />
                        {form.cnic && (
                          <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${cnicValid ? 'text-pakistan-green' : 'text-red-500'}`}>
                            <FiCheckCircle />
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="label">Phone Number</label>
                      <div className="relative">
                        <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input type="tel" className="input-field pl-10" placeholder="03XX-XXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label className="label">Email Address</label>
                      <div className="relative">
                        <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input type="email" className="input-field pl-10" placeholder="your@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label className="label">Age</label>
                      <input type="number" className="input-field px-4" placeholder="18+" min="18" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
                    </div>
                    <div>
                      <label className="label">Gender</label>
                      <select className="input-field px-4 bg-transparent" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                        <option value="" disabled>Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="label">Karachi District</label>
                      <select className="input-field px-4 bg-transparent" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
                        <option value="" disabled>Select your district</option>
                        <option value="South">South District</option>
                        <option value="East">East District</option>
                        <option value="West">West District</option>
                        <option value="Central">Central District</option>
                        <option value="Malir">Malir District</option>
                        <option value="Korangi">Korangi District</option>
                        <option value="Keamari">Keamari District</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5 max-w-md mx-auto">
                  <div>
                    <label className="label">Password</label>
                    <div className="relative">
                      <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input type={showPass ? 'text' : 'password'} className="input-field pl-10 pr-10" placeholder="Min. 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        {showPass ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="label">Confirm Password</label>
                    <div className="relative">
                      <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input type="password" className="input-field pl-10" placeholder="Repeat password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-700/50">
                    <h3 className="font-bold text-lg mb-4 text-pakistan-green">Please review your information</h3>
                    <div className="grid grid-cols-2 gap-y-4">
                      <div><p className="text-xs text-slate-500 uppercase font-bold">Full Name</p><p className="font-medium text-slate-800 dark:text-slate-200">{form.fullName}</p></div>
                      <div><p className="text-xs text-slate-500 uppercase font-bold">CNIC</p><p className="font-medium text-slate-800 dark:text-slate-200">{form.cnic}</p></div>
                      <div><p className="text-xs text-slate-500 uppercase font-bold">Phone</p><p className="font-medium text-slate-800 dark:text-slate-200">{form.phone}</p></div>
                      <div><p className="text-xs text-slate-500 uppercase font-bold">Email</p><p className="font-medium text-slate-800 dark:text-slate-200">{form.email}</p></div>
                      <div><p className="text-xs text-slate-500 uppercase font-bold">Age & Gender</p><p className="font-medium text-slate-800 dark:text-slate-200">{form.age} yrs, {form.gender}</p></div>
                      <div><p className="text-xs text-slate-500 uppercase font-bold">District</p><p className="font-medium text-slate-800 dark:text-slate-200">{form.district}</p></div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-2">
                        <FiCheckCircle /> Note: CNIC cannot be changed after registration.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center pt-6 mt-6 border-t border-slate-100 dark:border-slate-800">
                {step > 1 ? (
                  <button type="button" onClick={prevStep} className="btn-outline border-none hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2">
                    <FiArrowLeft /> Back
                  </button>
                ) : (
                  <p className="text-sm text-slate-500">
                    Already registered? <Link to="/login" className="text-pakistan-green font-bold hover:underline">Sign in</Link>
                  </p>
                )}

                {step < 3 ? (
                  <button type="submit" disabled={loading} className="btn-primary">
                    {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Next <FiArrowRight /></>}
                  </button>
                ) : (
                  <button type="submit" disabled={loading} className="btn-primary">
                    {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiCheckCircle />}
                    Complete Registration
                  </button>
                )}
              </div>
            </form>
          </motion.div>

          {/* Sidebar */}
          <motion.div 
            className="lg:col-span-4 space-y-6"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <motion.div variants={staggerItem} className="card p-6 bg-gradient-to-br from-pakistan-green to-pakistan-light text-white border-none shadow-lg shadow-pakistan-green/20">
              <h3 className="font-bold text-xl mb-4 flex items-center gap-2"><FiCheckCircle /> Why Register?</h3>
              <ul className="space-y-3 text-sm text-green-50">
                <li className="flex items-start gap-2"><span className="mt-1">✨</span> Empower the local community and influence infrastructure development.</li>
                <li className="flex items-start gap-2"><span className="mt-1">✨</span> Ensure transparency and accountability in governance.</li>
                <li className="flex items-start gap-2"><span className="mt-1">✨</span> Be part of the digital democratic future of Karachi.</li>
              </ul>
            </motion.div>

            <motion.div variants={staggerItem} className="card p-6 border-l-4 border-l-amber-500">
              <h3 className="font-bold text-lg mb-2 text-slate-800 dark:text-white flex items-center gap-2">💡 Quick Tips</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {step === 1 && "Ensure your CNIC matches exactly as printed on your card. It will be used for block verification."}
                {step === 2 && "Use a strong password. You will need it on election day to cast your vote securely."}
                {step === 3 && "Review all details carefully. An automated email will be sent to confirm your identity."}
              </p>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default RegisterPage;
