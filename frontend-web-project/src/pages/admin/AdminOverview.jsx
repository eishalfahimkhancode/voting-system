import { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiUsers, FiBarChart2, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';
import { MdHowToVote } from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboard()
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;
  if (!data) return <p className="text-slate-500">Failed to load data.</p>;

  const { stats, candidateResults, recentVotes, recentUsers, dailyVotes } = data;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">Dashboard Overview</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<FiUsers />} title="Total Voters" value={stats.totalUsers.toLocaleString()} color="blue" />
        <StatCard icon={<MdHowToVote />} title="Total Votes" value={stats.totalVotes.toLocaleString()} color="green" />
        <StatCard icon={<FiCheckCircle />} title="Participated" value={stats.votersParticipated.toLocaleString()} color="purple" />
        <StatCard icon={<FiTrendingUp />} title="Participation" value={`${stats.participationRate}%`} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Candidate Votes Bar Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-4">Votes per Candidate</h2>
          {candidateResults.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={candidateResults}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={40} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="voteCount" radius={[6, 6, 0, 0]}>
                  {candidateResults.map((c) => <Cell key={c._id} fill={c.partyColor || '#3b82f6'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-400 text-sm py-10 text-center">No votes yet</p>}
        </div>

        {/* Daily Votes */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-4">Daily Vote Activity</h2>
          {dailyVotes.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailyVotes}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-400 text-sm py-10 text-center">No vote activity in last 7 days</p>}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-4">Recent Votes</h2>
          {recentVotes.length === 0 ? <p className="text-slate-400 text-sm text-center py-6">No votes yet</p> : (
            <div className="space-y-3">
              {recentVotes.map((v, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{v.voterName || 'Anonymous Voter'}</p>
                    <p className="text-xs text-slate-400">Vote activity recorded</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">Vote recorded</p>
                    <p className="text-xs text-slate-400">{new Date(v.time).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-4">Recent Registrations</h2>
          {recentUsers.length === 0 ? <p className="text-slate-400 text-sm text-center py-6">No users yet</p> : (
            <div className="space-y-3">
              {recentUsers.map((u, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{u.fullName}</p>
                    <p className="text-xs text-slate-400">{u.cnic}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${u.hasVoted ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                    {u.hasVoted ? 'Voted' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
