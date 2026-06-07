import { useState, useEffect } from 'react';
import { candidateService } from '../../services/api';
import CandidateCard from '../../components/common/CandidateCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiSearch, FiUsers } from 'react-icons/fi';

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
    <div className="page-container">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 dark:bg-green-900/20 text-pakistan-green dark:text-emerald-400 text-sm mb-4">
          <FiUsers /> {candidates.length} Candidates
        </div>
        <h1 className="section-title mb-3">Election Candidates 2026</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          Review all candidates contesting in the Karachi General Election 2026 before casting your vote.
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md mx-auto mb-10">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
        <input
          type="text"
          className="input-field pl-12 text-base py-3.5"
          placeholder="Search by name, party, or symbol..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading candidates..." />
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>No candidates found</h3>
          <p className="text-slate-500">Try a different search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(c => <CandidateCard key={c._id} candidate={c} />)}
        </div>
      )}
    </div>
  );
};

export default CandidatesPage;
