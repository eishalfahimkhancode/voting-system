import { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiSearch, FiSlash, FiTrash2, FiCheckCircle, FiUsers } from 'react-icons/fi';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers({ search, page, limit: 15 });
      setUsers(res.data.users);
      setTotal(res.data.total);
    } catch (err) { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [search, page]);

  const handleBlock = async (id, name, blocked) => {
    try {
      await adminService.toggleBlock(id);
      toast.success(`User ${blocked ? 'unblocked' : 'blocked'} successfully`);
      fetchUsers();
    } catch (err) { toast.error('Action failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user ${name}? This cannot be undone.`)) return;
    try {
      await adminService.deleteUser(id);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">User Management</h1>
          <p className="text-sm text-slate-500 mt-1">Total: {total} registered voters</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input type="text" placeholder="Search by name, CNIC, email..." value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-500 text-slate-700 dark:text-slate-200 placeholder:text-slate-400" />
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-600">
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Voter</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300 hidden md:table-cell">CNIC</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300 hidden lg:table-cell">Phone</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Vote</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Status</th>
                  <th className="text-right px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs flex-shrink-0">
                          {u.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-700 dark:text-slate-200">{u.fullName}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400 hidden md:table-cell font-mono text-xs">
                      {u.maskedCnic || 'N/A'}
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400 hidden lg:table-cell">{u.phone}</td>
                    <td className="px-5 py-3">
                      {u.hasVoted ? (
                        <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-xs font-medium">
                          <FiCheckCircle /> Voted
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Not voted</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${u.isBlocked ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleBlock(u._id, u.fullName, u.isBlocked)}
                          className={`p-1.5 rounded-lg transition-colors ${u.isBlocked ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20'}`}
                          title={u.isBlocked ? 'Unblock' : 'Block'}>
                          <FiSlash />
                        </button>
                        <button onClick={() => handleDelete(u._id, u.fullName)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Delete">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-16 text-slate-400">
                    <FiUsers className="text-4xl mx-auto mb-2" />
                    <p>No users found</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          {total > 15 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 dark:border-slate-700">
              <p className="text-sm text-slate-500">Page {page} · {total} total</p>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1.5 rounded-lg text-sm border border-slate-200 dark:border-slate-600 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">Prev</button>
                <button disabled={page * 15 >= total} onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1.5 rounded-lg text-sm border border-slate-200 dark:border-slate-600 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserManagement;
