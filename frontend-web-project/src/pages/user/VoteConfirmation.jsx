import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import { GiVote } from 'react-icons/gi';

const VoteConfirmation = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const candidateName = state?.candidateName;

  useEffect(() => {
    if (!candidateName) {
      navigate('/dashboard', { replace: true });
    }
  }, [candidateName, navigate]);

  if (!candidateName) return null;

  return (
    <div className="page-container py-16">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-700 shadow-lg shadow-green-200/40">
          <FiCheckCircle className="text-4xl" />
        </div>
        <h1 className="font-display text-3xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Vote Confirmed</h1>
        <p className="text-slate-600 dark:text-slate-300 text-lg mb-6">
          Thank you for voting. Your ballot for <strong>{candidateName}</strong> has been recorded securely.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link to="/results" className="btn-outline flex items-center justify-center gap-2 py-3">
            View Live Results <FiArrowRight />
          </Link>
          <Link to="/dashboard" className="btn-primary flex items-center justify-center gap-2 py-3">
            Back to Dashboard <GiVote />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VoteConfirmation;
