import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/api';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiPhone, FiLock, FiEdit2, FiSave } from 'react-icons/fi';

const UserProfile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const handleProfileSave = async () => {
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('fullName', form.fullName);
      fd.append('phone', form.phone);
      const res = await userService.updateProfile(fd);
      updateUser(res.data.user);
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('Passwords do not match');
    if (pwForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setPwLoading(true);
    try {
      await userService.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setPwLoading(false); }
  };

  return (
    <div className="page-container max-w-2xl mx-auto">
      <h1 className="section-title mb-8">My Profile</h1>

      {/* Profile Card */}
      <div className="card p-8 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-pakistan-green flex items-center justify-center text-white text-2xl font-bold">
              {user?.fullName?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>{user?.fullName}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button onClick={() => setEditing(!editing)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <FiEdit2 /> {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            {editing ? (
              <input type="text" className="input-field" value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            ) : (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" style={{ color: 'var(--text-primary)' }}>
                <FiUser className="text-slate-400" /> {user?.fullName}
              </div>
            )}
          </div>

          <div>
            <label className="label">Phone Number</label>
            {editing ? (
              <input type="tel" className="input-field" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            ) : (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm" style={{ color: 'var(--text-primary)' }}>
                <FiPhone className="text-slate-400" /> {user?.phone}
              </div>
            )}
          </div>

          <div>
            <label className="label">Email Address</label>
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm text-slate-500">
              <FiMail className="text-slate-400" /> {user?.email} <span className="text-xs">(cannot change)</span>
            </div>
          </div>

          <div>
            <label className="label">CNIC Number</label>
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm text-slate-500">
              🪪 {user?.cnic} <span className="text-xs">(cannot change)</span>
            </div>
          </div>

          <div>
            <label className="label">Voting Status</label>
            <div className={`px-4 py-3 rounded-xl text-sm font-medium ${user?.hasVoted ? 'bg-green-50 dark:bg-green-900/20 text-pakistan-green' : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700'}`}>
              {user?.hasVoted ? '✅ Vote Cast Successfully' : '⏳ Have not voted yet'}
            </div>
          </div>

          {editing && (
            <button onClick={handleProfileSave} disabled={loading} className="btn-primary w-full py-3">
              <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>

      {/* Change Password */}
      <div className="card p-8">
        <h3 className="font-bold text-lg mb-5 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <FiLock /> Change Password
        </h3>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input-field" placeholder="Enter current password"
              value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input-field" placeholder="Min. 6 characters"
              value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input-field" placeholder="Repeat new password"
              value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
          </div>
          <button type="submit" disabled={pwLoading} className="btn-primary w-full py-3">
            {pwLoading ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserProfile;
