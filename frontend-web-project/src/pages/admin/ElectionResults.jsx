import { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiRefreshCw, FiFilter } from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';

const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || '';

const ElectionResults = () => {
  const [results, setResults] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [electionStatus, setElectionStatus] = useState('open');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('all');

  const fetchResults = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getAdminResults();
      setResults(res.data.results || []);
      setTotalVotes(res.data.totalVotes || 0);
      setElectionStatus(res.data.electionStatus || 'open');
    } catch (err) {
      console.error('Admin results error:', err);
      setError(err.response?.data?.message || 'Failed to load results. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResults(); }, []);

  const getChartData = () => {
    if (!results || results.length === 0) return [];
    
    if (filterType === 'top5') {
      return results.slice(0, 5);
    }
    
    if (filterType === 'grouped') {
      const threshold = 3.0; // Group parties with less than 3% votes
      const mainParties = results.filter(r => Number(r.percentage || 0) >= threshold);
      const smallParties = results.filter(r => Number(r.percentage || 0) < threshold);
      
      if (smallParties.length > 0) {
        const othersVotes = smallParties.reduce((sum, r) => sum + (r.votes || 0), 0);
        const othersPercentage = smallParties.reduce((sum, r) => sum + Number(r.percentage || 0), 0).toFixed(1);
        return [...mainParties, {
          id: 'others',
          partyName: 'Others',
          votes: othersVotes,
          percentage: othersPercentage,
          partyColor: '#94a3b8'
        }];
      }
    }
    
    return results; // 'all'
  };

  const chartData = getChartData();

  if (loading) return <LoadingSpinner text="Loading results..." />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4">⚠️</div>
        <h3 className="font-bold text-lg text-slate-700 dark:text-slate-200 mb-2">Failed to Load Results</h3>
        <p className="text-slate-500 text-sm mb-4">{error}</p>
        <button
          onClick={fetchResults}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <FiRefreshCw /> Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">Election Results</h1>
          <p className="text-sm text-slate-500 mt-1">
            Total votes cast: <strong className="text-blue-600">{totalVotes.toLocaleString()}</strong>
            <span className={`ml-3 text-xs font-bold px-2 py-0.5 rounded uppercase ${electionStatus === 'open' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
              {electionStatus === 'open' ? 'Polls Open' : 'Polls Closed'}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 shadow-sm">
            <FiFilter className="text-slate-400 mr-2" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="grouped">Group Small Parties (&lt; 3%)</option>
              <option value="top5">Top 5 Parties</option>
              <option value="all">Show All Parties</option>
            </select>
          </div>
          <button
            onClick={fetchResults}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 shadow-sm"
          >
            <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p className="text-5xl mb-3">🗳️</p>
          <p className="font-semibold text-lg">No votes have been cast yet</p>
          <p className="text-sm mt-1">Results will appear here once voting begins.</p>
        </div>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
              <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center justify-between">
                <span>Vote Distribution (Bar)</span>
                <span className="text-xs font-normal text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md">{filterType === 'all' ? 'All Data' : 'Filtered'}</span>
              </h2>
              <ResponsiveContainer width="100%" height={340}>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis
                    dataKey="partyName"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                  <Tooltip 
                    formatter={(v) => [v.toLocaleString(), 'Votes']} 
                    cursor={{ fill: 'rgba(148,163,184,0.1)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                  />
                  <Bar dataKey="votes" radius={[6, 6, 0, 0]} maxBarSize={50}>
                    {chartData.map(r => <Cell key={r.id} fill={r.partyColor || '#3b82f6'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
              <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center justify-between">
                <span>Vote Share (Pie)</span>
                <span className="text-xs font-normal text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md">{filterType === 'all' ? 'All Data' : 'Filtered'}</span>
              </h2>
              <ResponsiveContainer width="100%" height={340}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="votes"
                    nameKey="partyName"
                    cx="50%"
                    cy="45%"
                    outerRadius={90}
                    label={(props) => {
                      const { x, y, fill, textAnchor, partyName, percentage } = props;
                      return (
                        <text x={x} y={y} fill={fill} textAnchor={textAnchor} dominantBaseline="central" fontSize={11} fontWeight="500">
                          {`${partyName} (${percentage}%)`}
                        </text>
                      );
                    }}
                    labelLine={{ stroke: 'rgba(148,163,184,0.4)', strokeWidth: 1.5 }}
                  >
                    {chartData.map(r => <Cell key={r.id} fill={r.partyColor || '#3b82f6'} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />)}
                  </Pie>
                  <Tooltip
                    formatter={(v) => [v.toLocaleString(), 'Votes']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Results Table (Always shows all results) */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
              <h2 className="font-bold text-slate-700 dark:text-slate-200">Detailed Breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-600">
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Rank</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Candidate</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Party</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Votes</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">%</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {results.map((r, i) => (
                    <tr key={r.id} className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors ${i === 0 ? 'bg-yellow-50/20 dark:bg-yellow-900/10' : ''}`}>
                      <td className="px-6 py-4">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${i === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                          {i === 0 ? '🏆' : `#${i + 1}`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {r.image
                            ? <img src={`${UPLOADS_URL}${r.image}`} className="w-10 h-10 rounded-xl object-cover shadow-sm" alt="" onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${r.name}&background=01411C&color=fff`; }} />
                            : <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500">{r.name.charAt(0)}</div>
                          }
                          <span className="font-semibold text-slate-700 dark:text-slate-200">{r.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-medium">{r.partyName}</td>
                      <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-200 text-base">{(r.votes || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 font-bold" style={{ color: r.partyColor }}>{r.percentage ?? '0.0'}%</td>
                      <td className="px-6 py-4 w-40">
                        <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-1000 ease-out"
                            style={{ width: `${r.percentage ?? 0}%`, backgroundColor: r.partyColor || '#3b82f6' }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ElectionResults;
