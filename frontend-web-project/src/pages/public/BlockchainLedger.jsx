import { useState, useEffect } from 'react';
import { voteService } from '../../services/api';

const BlockchainLedger = () => {
  const [ledger, setLedger] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    const fetchLedger = async () => {
      try {
        const res = await voteService.getLedger();
        setLedger(res.data.ledger);
        setTotalVotes(res.data.totalVotes);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLedger();
  }, []);

  const copyHash = (hash) => {
    navigator.clipboard.writeText(hash);
    setCopied(hash);
    setTimeout(() => setCopied(null), 2000);
  };

  const filtered = ledger.filter(v =>
    v.txHash.toLowerCase().includes(search.toLowerCase())
  );

  const shortHash = (hash) => `${hash.slice(0, 10)}...${hash.slice(-8)}`;

  return (
    <div className="bg-background text-on-surface min-h-screen pt-8 pb-16 px-4 md:px-12 max-w-[1280px] mx-auto">

      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary">link</span>
          </div>
          <span className="text-primary font-bold text-[12px] tracking-widest uppercase">Public Blockchain Ledger</span>
        </div>
        <h1 className="font-bold text-[40px] leading-tight text-primary mb-3">
          Vote Verification Ledger
        </h1>
        <p className="text-on-surface-variant text-[18px] max-w-2xl">
          Every vote cast is cryptographically hashed and committed to the blockchain. View the immutable public record below — no identity is revealed.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="bg-surface-variant border border-outline-variant/30 rounded-xl p-5">
          <div className="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1">Total Votes</div>
          <div className="text-[28px] font-bold text-primary">{totalVotes.toLocaleString()}</div>
        </div>
        <div className="bg-surface-variant border border-outline-variant/30 rounded-xl p-5">
          <div className="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1">Encryption</div>
          <div className="text-[20px] font-bold text-secondary">AES-256-CBC</div>
        </div>
        <div className="bg-surface-variant border border-outline-variant/30 rounded-xl p-5">
          <div className="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1">Network</div>
          <div className="text-[20px] font-bold text-tertiary">Polygon / Sepolia</div>
        </div>
        <div className="bg-surface-variant border border-outline-variant/30 rounded-xl p-5">
          <div className="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1">Election</div>
          <div className="text-[20px] font-bold text-on-surface">KHI-2026-GE</div>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <span className="material-symbols-outlined absolute left-4 top-3.5 text-on-surface-variant">search</span>
        <input
          type="text"
          className="w-full bg-surface-variant border border-outline-variant text-on-surface rounded-xl h-12 pl-12 pr-4 focus:ring-2 focus:ring-primary outline-none transition-all placeholder:text-outline"
          placeholder="Search by transaction hash..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Ledger Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64 gap-3 text-on-surface-variant">
          <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></span>
          Loading ledger from blockchain...
        </div>
      ) : (
        <div className="bg-surface-variant border border-outline-variant/30 rounded-2xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-surface border-b border-outline-variant/30 text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">
            <div className="col-span-1">#</div>
            <div className="col-span-5">Transaction Hash</div>
            <div className="col-span-2 hidden md:block">Payload</div>
            <div className="col-span-2 hidden md:block">Status</div>
            <div className="col-span-2">Timestamp</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-outline-variant/20">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-on-surface-variant">
                <span className="material-symbols-outlined text-[48px] block mb-3">search_off</span>
                No matching transactions found.
              </div>
            ) : filtered.map((entry) => (
              <div
                key={entry.txHash}
                className="grid grid-cols-12 gap-4 px-6 py-4 hover:bg-surface/50 transition-colors group items-center"
              >
                {/* Index */}
                <div className="col-span-1 text-on-surface-variant text-[13px] font-mono">{entry.index}</div>

                {/* Hash */}
                <div className="col-span-5 flex items-center gap-2">
                  <span className="font-mono text-[13px] text-primary truncate">
                    {shortHash(entry.txHash)}
                  </span>
                  <button
                    onClick={() => copyHash(entry.txHash)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-on-surface-variant hover:text-primary"
                    title="Copy full hash"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {copied === entry.txHash ? 'check' : 'content_copy'}
                    </span>
                  </button>
                </div>

                {/* Payload */}
                <div className="col-span-2 hidden md:block">
                  <span className="text-[11px] bg-primary/10 text-primary px-2 py-1 rounded font-mono">
                    🔒 ENCRYPTED
                  </span>
                </div>

                {/* Status */}
                <div className="col-span-2 hidden md:block">
                  <span className="text-[11px] bg-secondary/10 text-secondary px-2 py-1 rounded font-bold flex items-center gap-1 w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary inline-block"></span>
                    CONFIRMED
                  </span>
                </div>

                {/* Timestamp */}
                <div className="col-span-4 md:col-span-2 text-[12px] text-on-surface-variant font-mono">
                  {new Date(entry.timestamp).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}
                  <br />
                  {new Date(entry.timestamp).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="px-6 py-3 bg-surface border-t border-outline-variant/30 flex items-center justify-between text-[12px] text-on-surface-variant">
            <span>Showing {filtered.length} of {ledger.length} recent transactions</span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-secondary">verified</span>
              Verified on Polygon Network
            </span>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className="mt-8 bg-surface-container border border-outline-variant/30 rounded-xl p-5 flex gap-4 items-start">
        <span className="material-symbols-outlined text-primary shrink-0">info</span>
        <div>
          <p className="font-bold text-on-surface text-[14px] mb-1">How to verify your vote</p>
          <p className="text-on-surface-variant text-[13px] leading-relaxed">
            After casting your vote, you receive a unique Transaction Hash (TxHash). You can search for it here to confirm it exists on the public ledger.
            The actual vote choice is <strong>AES-256 encrypted</strong> and will only be revealed via the official tally ceremony after the election closes.
          </p>
        </div>
      </div>

    </div>
  );
};

export default BlockchainLedger;
