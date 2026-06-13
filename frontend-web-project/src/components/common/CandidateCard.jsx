import { FiCheckCircle } from 'react-icons/fi';
import { GiVote } from 'react-icons/gi';

const CandidateCard = ({ candidate, onVote, showVoteBtn = false, votedFor, loading = false }) => {
  const isVotedFor = votedFor === candidate._id;
  const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || '';

  return (
    <div className={`card overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 group ${isVotedFor ? 'ring-2 ring-pakistan-green shadow-xl' : ''}`}>
      {/* Party color bar - enhanced */}
      <div 
        className="h-2 w-full transition-all duration-300 group-hover:h-3" 
        style={{ 
          backgroundColor: candidate.partyColor || '#10b981',
          boxShadow: `0 4px 12px ${candidate.partyColor || '#10b981'}40`
        }} 
      />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className="relative flex-shrink-0">
            {candidate.image ? (
              <img
                src={`${UPLOADS_URL}${candidate.image}`}
                alt={candidate.name}
                className="w-20 h-20 rounded-xl object-cover border-2 border-slate-200 dark:border-slate-600 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:border-pakistan-green"
                onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${candidate.name}&background=01411C&color=fff&size=80`; }}
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-pakistan-green to-pakistan-light flex items-center justify-center text-2xl font-bold text-white shadow-lg group-hover:shadow-xl transition-all duration-300">
                {candidate.name.charAt(0)}
              </div>
            )}
            {isVotedFor && (
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-green-400 to-pakistan-green rounded-full flex items-center justify-center shadow-lg animate-glow">
                <FiCheckCircle className="text-white text-sm" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg leading-tight mb-1 group-hover:text-pakistan-green transition-colors duration-300" style={{ color: 'var(--text-primary)' }}>
              {candidate.name}
            </h3>
            <div className="flex items-center gap-2">
              {candidate.partyImage && (
                <img src={`${UPLOADS_URL}${candidate.partyImage}`} alt={candidate.partyName} className="w-5 h-5 rounded-full object-cover" />
              )}
              <p className="text-sm font-semibold transition-colors duration-300" style={{ color: candidate.partyColor || '#10b981' }}>
                {candidate.partyName}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-600">
              🏷️ <span className="font-semibold">{candidate.electionSymbol}</span>
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {candidate.description}
        </p>

        {/* Vote count bar - enhanced */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-medium mb-2">
            <span>Current Votes</span>
            <span className="font-bold text-sm text-pakistan-green">{candidate.voteCount?.toLocaleString() || 0}</span>
          </div>
          <div className="h-2.5 bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 rounded-full overflow-hidden shadow-sm">
            <div
              className="h-full rounded-full transition-all duration-1000 vote-bar"
              style={{ width: `${Math.min((candidate.voteCount || 0) / 10, 100)}%` }}
            />
          </div>
        </div>

        {/* Constituency */}
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-5 font-medium">📍 {candidate.constituency || 'Karachi - General'}</p>

        {/* Vote button */}
        {showVoteBtn && (
          isVotedFor ? (
            <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/20 text-pakistan-green dark:text-emerald-400 text-sm font-semibold border border-green-200 dark:border-green-700/50 shadow-sm">
              <FiCheckCircle className="text-base" /> Your Vote
            </div>
          ) : (
            <button
              onClick={() => onVote(candidate._id)}
              disabled={loading}
              className="btn-primary w-full text-sm py-3 shadow-lg hover:shadow-xl"
            >
              <GiVote className="text-lg" />
              {loading ? 'Casting...' : 'Vote for this Candidate'}
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default CandidateCard;
