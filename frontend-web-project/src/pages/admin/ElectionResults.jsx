import { useState, useEffect } from 'react';
import { voteService } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiRefreshCw, FiAward } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

const ElectionResults = () => {
  const [results, setResults] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);
  const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || '';

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await voteService.getResults();
      setResults(res.data.results);
      setTotalVotes(res.data.totalVotes);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchResults(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">Election Results</h1>
          <p className="text-sm text-slate-500 mt-1">Total votes: <strong className="text-blue-600">{totalVotes.toLocaleString()}</strong></p>
        </div>
        <button onClick={fetchResults} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50">
          <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {loading ? <LoadingSpinner /> : results.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p className="text-5xl mb-3">🗳️</p>
          <p>No votes have been cast yet.</p>
        </div>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
              <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-4">Vote Distribution (Bar)</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={results}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="partyName" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => [v.toLocaleString(), 'Votes']} />
                  <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                    {results.map(r => <Cell key={r.id} fill={r.partyColor || '#3b82f6'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
              <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-4">Vote Share (Pie)</h2>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                  <Pie 
                    data={results} 
                    dataKey="votes" 
                    nameKey="partyName" 
                    cx="50%" 
                    cy="50%" 
                    outerRadius={65} 
                    label={({ partyName, percentage }) => `${partyName} (${percentage}%)`}
                    labelLine={{ stroke: 'rgba(148,163,184,0.3)', strokeWidth: 1 }}
                  >
                    {results.map(r => <Cell key={r.id} fill={r.partyColor || '#3b82f6'} />)}
                  </Pie>
                  <Tooltip 
                    formatter={(v) => [v.toLocaleString(), 'Votes']} 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Results Table */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-600">
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Rank</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Candidate</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Party</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Votes</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Percentage</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 dark:text-slate-300">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {results.map((r, i) => (
                  <tr key={r.id} className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 ${i === 0 ? 'bg-yellow-50/50 dark:bg-yellow-900/10' : ''}`}>
                    <td className="px-5 py-3">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                        {i === 0 ? '🏆' : `#${i + 1}`}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        {r.image ? <img src={`${UPLOADS_URL}${r.image}`} className="w-8 h-8 rounded-lg object-cover" onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${r.name}&background=01411C&color=fff`; }} /> : <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold">{r.name.charAt(0)}</div>}
                        <span className="font-medium text-slate-700 dark:text-slate-200">{r.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{r.partyName}</td>
                    <td className="px-5 py-3 font-bold text-slate-700 dark:text-slate-200">{r.votes.toLocaleString()}</td>
                    <td className="px-5 py-3 font-semibold" style={{ color: r.partyColor }}>{r.percentage}%</td>
                    <td className="px-5 py-3 w-32">
                      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${r.percentage}%`, backgroundColor: r.partyColor }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ElectionResults;
