import { useState, useEffect } from 'react';
import { voteService } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiBarChart2, FiRefreshCw, FiAward } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ResultsPage = () => {
  const [results, setResults] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await voteService.getResults();
      setResults(res.data.results);
      setTotalVotes(res.data.totalVotes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || '';

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 text-xs font-medium mb-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Live Results
          </div>
          <h1 className="section-title">Election Results 2026</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Total Votes Cast: <span className="font-bold text-pakistan-green">{totalVotes.toLocaleString()}</span>
          </p>
        </div>
        <button onClick={fetchResults} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
          <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {loading ? <LoadingSpinner text="Loading results..." /> : (
        <>
          {/* Bar Chart */}
          {results.length > 0 && (
            <div className="card p-6 mb-8">
              <h2 className="font-bold text-lg mb-6" style={{ color: 'var(--text-primary)' }}>
                <FiBarChart2 className="inline mr-2" />Vote Distribution
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={results} margin={{ top: 5, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}
                    formatter={(value, name) => [value.toLocaleString(), 'Votes']}
                  />
                  <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                    {results.map((r) => <Cell key={r.id} fill={r.partyColor || '#10b981'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Results list */}
          <div className="space-y-4">
            {results.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🗳️</div>
                <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>No votes cast yet</h3>
                <p className="text-slate-500 mt-1">Be the first to vote!</p>
              </div>
            ) : results.map((r, index) => (
              <div key={r.id} className={`card p-5 flex items-center gap-4 transition-all duration-300 ${index === 0 ? 'ring-2 ring-pakistan-gold ring-offset-2 ring-offset-transparent shadow-lg' : ''}`}>
                {/* Rank */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${index === 0 ? 'bg-pakistan-gold text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                  {index === 0 ? <FiAward /> : `#${index + 1}`}
                </div>

                {/* Candidate photo */}
                {r.image ? (
                  <img src={`${UPLOADS_URL}${r.image}`} alt={r.name}
                    className="w-12 h-12 rounded-xl object-cover border-2 border-slate-100 dark:border-slate-600 flex-shrink-0"
                    onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${r.name}&background=01411C&color=fff`; }} />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-pakistan-green/10 flex items-center justify-center text-pakistan-green font-bold flex-shrink-0">
                    {r.name.charAt(0)}
                  </div>
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{r.name}</span>
                    {index === 0 && <span className="badge badge-yellow">🏆 Leading</span>}
                  </div>
                  <div className="text-sm text-slate-500">
                    {r.partyName} · 🏷️ {r.electionSymbol}
                  </div>
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>{r.percentage}%</span>
                      <span>{r.votes.toLocaleString()} votes</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full vote-bar"
                        style={{ width: `${r.percentage}%`, backgroundColor: r.partyColor || '#10b981' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ResultsPage;
