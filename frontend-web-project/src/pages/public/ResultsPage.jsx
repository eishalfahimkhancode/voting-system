import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { voteService } from '../../services/api';
import { io } from 'socket.io-client';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiBarChart2, FiRefreshCw, FiAward } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import AnimatedPage, { staggerContainer, staggerItem } from '../../components/common/AnimatedPage';
import { useTranslation } from 'react-i18next';

const ResultsPage = () => {
  const [results, setResults] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [electionStatus, setElectionStatus] = useState('open');
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  const fetchResults = async (hideLoading = false) => {
    if (!hideLoading) setLoading(true);
    try {
      const res = await voteService.getResults();
      setElectionStatus(res.data.electionStatus || 'open');
      setResults(res.data.results || []);
      setTotalVotes(res.data.totalVotes || 0);
    } catch (err) {
      console.error(err);
    } finally {
      if (!hideLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
    
    // Connect to WebSocket server
    const socket = io(window.location.origin, { path: '/socket.io' });
    
    socket.on('voteUpdate', () => {
      fetchResults(true); // fetch seamlessly in background
    });

    socket.on('electionStatusUpdate', (status) => {
      fetchResults(true);
    });

    return () => socket.disconnect();
  }, []);

  const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || '';

  return (
    <AnimatedPage>
      <div className="page-container">
        <motion.div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div>
            {electionStatus === 'open' ? (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 text-xs font-medium mb-2 border border-yellow-200 dark:border-yellow-800">
                <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                {t('pollsOpen')}
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 text-xs font-medium mb-2 border border-green-200 dark:border-green-800">
                <FiAward className="w-3 h-3" />
                {t('officialResults')}
              </div>
            )}
            <h1 className="section-title">{t('resultsTitle')}</h1>
            {electionStatus === 'closed' && (
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Total Votes Cast: <span className="font-bold text-pakistan-green">{totalVotes.toLocaleString()}</span>
              </p>
            )}
          </div>
          <motion.button
            onClick={fetchResults}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <FiRefreshCw className={loading ? 'animate-spin' : ''} /> {t('refresh')}
          </motion.button>
        </motion.div>

        {loading ? <LoadingSpinner text="Loading results..." /> : (
          <>
            {/* Bar Chart - grouped by party */}
            {results.length > 0 && (() => {
              // Group votes by party
              const partyMap = {};
              results.forEach(r => {
                const key = r.partyName;
                if (!partyMap[key]) {
                  partyMap[key] = { partyName: r.partyName, votes: 0, partyColor: r.partyColor || '#10b981', partyImage: r.partyImage || '' };
                }
                partyMap[key].votes += r.votes || 0;
              });
              const partyData = Object.values(partyMap).sort((a, b) => b.votes - a.votes);

              const CustomTooltip = ({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: 'var(--bg-card)', borderRadius: 12, padding: '10px 16px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', border: `2px solid ${d.partyColor}` }}>
                    <div className="flex items-center gap-2 mb-1">
                      {d.partyImage && <img src={`${UPLOADS_URL}${d.partyImage}`} alt="" className="w-5 h-5 rounded-full object-cover" />}
                      <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{d.partyName}</span>
                    </div>
                    {electionStatus === 'open' ? (
                      <div className="text-sm font-bold text-slate-500">Live Trend Active</div>
                    ) : (
                      <div className="text-lg font-bold" style={{ color: d.partyColor }}>{d.votes.toLocaleString()} votes</div>
                    )}
                  </div>
                );
              };

              const CustomLabel = ({ x, y, width, value }) => (
                value > 0 && electionStatus !== 'open' ? <text x={x + width / 2} y={y - 6} fill="var(--text-secondary)" textAnchor="middle" fontSize={12} fontWeight="600">{value}</text> : null
              );

              return (
                <motion.div
                  className="card p-6 mb-8"
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                >
                  <h2 className="font-bold text-lg mb-6 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                    <FiBarChart2 /> Vote Distribution by Party
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={partyData} margin={{ top: 24, right: 20, left: 0, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
                      <XAxis
                        dataKey="partyName"
                        tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                        angle={-30}
                        textAnchor="end"
                        interval={0}
                      />
                      {electionStatus === 'open' ? (
                        <YAxis tick={false} axisLine={false} tickLine={false} />
                      ) : (
                        <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} allowDecimals={false} />
                      )}
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                      <Bar dataKey="votes" radius={[8, 8, 0, 0]} label={<CustomLabel />} maxBarSize={72}>
                        {partyData.map((d, i) => (
                          <Cell key={i} fill={d.partyColor} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              );
            })()}


            {/* Results list */}
            <motion.div
              className="space-y-4"
              initial="initial"
              animate="animate"
              variants={staggerContainer}
            >
              {results.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-5xl mb-4">🗳️</div>
                  <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>No votes cast yet</h3>
                  <p className="text-slate-500 mt-1">Be the first to vote!</p>
                </div>
              ) : results.map((r, index) => (
                <motion.div
                  key={r.id}
                  className={`card p-5 flex items-center gap-4 transition-all duration-300 ${index === 0 ? 'ring-2 ring-pakistan-gold ring-offset-2 ring-offset-transparent shadow-lg' : ''}`}
                  variants={staggerItem}
                  transition={{ duration: 0.45 }}
                  whileHover={{ x: 4, boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}
                >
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
                    <div className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                      {r.partyImage && (
                        <img src={`${UPLOADS_URL}${r.partyImage}`} alt={r.partyName} className="w-4 h-4 rounded-full object-cover" />
                      )}
                      <span>{r.partyName} · 🏷️ {r.electionSymbol}</span>
                    </div>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        {electionStatus === 'open' ? (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Relative Trend</span>
                        ) : (
                          <>
                            <span>{r.percentage}%</span>
                            <span>{r.votes.toLocaleString()} votes</span>
                          </>
                        )}
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: r.partyColor || '#10b981' }}
                          initial={{ width: 0 }}
                          animate={{ width: electionStatus === 'open' ? `${r.votes}%` : `${r.percentage}%` }}
                          transition={{ duration: 1.2, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </div>
    </AnimatedPage>
  );
};

export default ResultsPage;
