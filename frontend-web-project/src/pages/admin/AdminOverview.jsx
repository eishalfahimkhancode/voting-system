import { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import { io } from 'socket.io-client';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiUsers, FiBarChart2, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';
import { MdHowToVote } from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [electionStatus, setElectionStatus] = useState('open');
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const fetchData = (hideLoading = false) => {
    if (!hideLoading) setLoading(true);
    Promise.all([adminService.getDashboard(), adminService.getAdminResults()])
      .then(([dashRes, resRes]) => {
        setData(dashRes.data);
        setElectionStatus(resRes.data.electionStatus);
      })
      .catch(err => console.error(err))
      .finally(() => {
        if (!hideLoading) setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();

    const socket = io(window.location.origin, { path: '/socket.io' });
    
    socket.on('voteUpdate', () => {
      fetchData(true);
    });
    
    socket.on('electionStatusUpdate', (status) => {
      setElectionStatus(status);
    });

    return () => socket.disconnect();
  }, []);

  const handleToggle = async () => {
    if (!window.confirm(`Are you sure you want to ${electionStatus === 'open' ? 'CLOSE' : 'OPEN'} the election?`)) return;
    setToggling(true);
    try {
      const res = await adminService.toggleElection();
      setElectionStatus(res.data.electionStatus);
    } catch (err) {
      console.error(err);
      alert('Failed to toggle election status');
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;
  if (!data) return <p className="text-slate-500">Failed to load data.</p>;

  const { stats, candidateResults, recentVotes, recentUsers, dailyVotes } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">Dashboard Overview</h1>
        <div className="flex items-center gap-3 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Public Results:</span>
          <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wide ${electionStatus === 'open' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-500' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-500'}`}>
            {electionStatus === 'open' ? 'HIDDEN (Polls Open)' : 'REVEALED (Polls Closed)'}
          </span>
          <button 
            onClick={handleToggle} 
            disabled={toggling}
            className="ml-2 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            {toggling ? '...' : electionStatus === 'open' ? 'Publish Results' : 'Hide Results'}
          </button>
        </div>
      </div>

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
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={candidateResults} margin={{ top: 5, right: 10, left: 0, bottom: 85 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis
                  dataKey="partyName"
                  interval={0}
                  tick={({ x, y, payload }) => (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={0} y={0} dy={10}
                        textAnchor="end"
                        fill="#94a3b8"
                        fontSize={10}
                        transform="rotate(-35)"
                      >
                        {payload.value && payload.value.length > 15
                          ? payload.value.substring(0, 14) + '…'
                          : payload.value}
                      </text>
                    </g>
                  )}
                  height={95}
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [value, 'Votes']}
                  labelFormatter={(label) => `Party: ${label}`}
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0', fontSize: 12 }}
                />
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
                    <p className="text-xs text-slate-400 font-mono">{u.maskedCnic || 'N/A'}</p>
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
