import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { candidateService } from '../../services/api';
import CandidateCard from '../../components/common/CandidateCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiSearch, FiUsers } from 'react-icons/fi';
import AnimatedPage, { staggerContainer, staggerItem } from '../../components/common/AnimatedPage';

const CandidatesPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const res = await candidateService.getAll({ active: true });
      setCandidates(res.data.candidates);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.partyName.toLowerCase().includes(search.toLowerCase()) ||
    c.electionSymbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AnimatedPage>
      <div className="page-container">
        {/* Header */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 dark:bg-green-900/20 text-pakistan-green dark:text-emerald-400 text-sm mb-4"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <FiUsers /> {candidates.length} Candidates
          </motion.div>
          <h1 className="section-title mb-3">Election Candidates 2026</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            Review all candidates contesting in the Karachi General Election 2026 before casting your vote.
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          className="relative max-w-md mx-auto mb-10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
          <input
            type="text"
            className="input-field pl-12 text-base py-3.5"
            placeholder="Search by name, party, or symbol..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </motion.div>

        {loading ? (
          <LoadingSpinner text="Loading candidates..." />
        ) : filtered.length === 0 ? (
          <motion.div
            className="text-center py-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>No candidates found</h3>
            <p className="text-slate-500">Try a different search term</p>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            {filtered.map(c => (
              <motion.div
                key={c._id}
                variants={staggerItem}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <CandidateCard candidate={c} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </AnimatedPage>
  );
};

export default CandidatesPage;
