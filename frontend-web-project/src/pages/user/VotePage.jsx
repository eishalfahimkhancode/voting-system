import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { candidateService, voteService } from '../../services/api';
import CandidateCard from '../../components/common/CandidateCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { toast } from 'react-toastify';
import { FiAlertCircle, FiCheckCircle, FiSearch } from 'react-icons/fi';
import { GiVote } from 'react-icons/gi';

const VotePage = () => {
  const { user, updateUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [search, setSearch] = useState('');
  const [confirmModal, setConfirmModal] = useState(null); // candidate to confirm

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
      toast.error('Please log in to vote');
      return;
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    if (user?.hasVoted) {
      navigate('/dashboard');
      toast.info('You have already cast your vote.');
      return;
    }
    fetchCandidates();
  }, [user, navigate]);

  const fetchCandidates = async () => {
    try {
      const res = await candidateService.getAll({ active: true });
      setCandidates(res.data.candidates);
    } catch (err) {
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleVoteClick = (candidateId) => {
    const candidate = candidates.find(c => c._id === candidateId);
    setConfirmModal(candidate);
  };

  const confirmVote = async () => {
    if (!confirmModal || !user) return;
    setVoting(true);
    try {
      await voteService.cast(confirmModal._id);
      toast.success(`Vote cast successfully for ${confirmModal.name}!`);
      updateUser({ ...user, hasVoted: true, votedFor: confirmModal._id });
      navigate('/vote/confirmation', { state: { candidateName: confirmModal.name } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Voting failed. Please try again.');
    } finally {
      setVoting(false);
      setConfirmModal(null);
    }
  };

  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.partyName.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner text="Loading candidates..." />;
  if (authLoading) return <LoadingSpinner text="Loading your profile..." />;
  if (!user) return null;

  return (
    <div className="page-container">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 dark:bg-green-900/20 text-pakistan-green text-sm mb-4">
          <GiVote /> Cast Your Vote
        </div>
        <h1 className="section-title mb-3">Choose Your Candidate</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          Review each candidate carefully. Your vote is final and cannot be changed.
        </p>
      </div>

      {/* Warning */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 mb-8">
        <FiAlertCircle className="text-amber-600 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-amber-800 dark:text-amber-300">
          <strong>Important:</strong> You can only vote ONCE. Once submitted, your vote cannot be changed or withdrawn. Please choose wisely.
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md mb-8">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input type="text" className="input-field pl-12" placeholder="Search candidates..."
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Candidates Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-slate-500">No candidates found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(c => (
            <CandidateCard key={c._id} candidate={c} showVoteBtn={true} onVote={handleVoteClick} loading={voting} />
          ))}
        </div>
      )}

      {/* Confirm Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card max-w-sm w-full p-8 animate-slide-up text-center shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-4">
              <GiVote className="text-pakistan-green text-2xl" />
            </div>
            <h3 className="font-display font-bold text-xl mb-2" style={{ color: 'var(--text-primary)' }}>Confirm Your Vote</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-5">
              You are voting for:
            </p>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 mb-6">
              <div className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>{confirmModal.name}</div>
              <div className="flex items-center justify-center gap-2 mt-1">
                {confirmModal.partyImage && (
                  <img src={`${import.meta.env.VITE_UPLOADS_URL || ''}${confirmModal.partyImage}`} alt={confirmModal.partyName} className="w-5 h-5 rounded-full object-cover" />
                )}
                <div className="text-pakistan-green text-sm font-medium">{confirmModal.partyName}</div>
              </div>
              <div className="text-slate-400 text-xs mt-1">🏷️ {confirmModal.electionSymbol}</div>
            </div>
            <p className="text-xs text-red-500 mb-5">⚠️ This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmModal(null)} disabled={voting}
                className="flex-1 px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-600 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                Cancel
              </button>
              <button onClick={confirmVote} disabled={voting} className="flex-1 btn-primary text-sm py-2.5">
                {voting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  <><FiCheckCircle /> Confirm Vote</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VotePage;
