import { FiShield, FiEye, FiUsers, FiCheckCircle } from 'react-icons/fi';

const AboutPage = () => {
  const process = [
    { step: '01', title: 'Register', desc: 'Sign up using your valid Pakistani CNIC number and personal details.' },
    { step: '02', title: 'Verify Identity', desc: 'Your CNIC is validated against the voter registration database.' },
    { step: '03', title: 'Choose Candidate', desc: 'Review all candidates and their manifestos, then make your choice.' },
    { step: '04', title: 'Cast Your Vote', desc: 'Submit your vote securely. You can only vote once per election.' },
  ];

  return (
    <div className="page-container max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="section-title mb-3">About the Election</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">
          Karachi General Election 2026 — Building a Democratic Future
        </p>
      </div>

      {/* Mission */}
      <div className="card p-8 mb-8 bg-pakistan-green text-white">
        <h2 className="font-display text-2xl font-bold mb-3 text-pakistan-gold">Our Mission</h2>
        <p className="text-green-100 leading-relaxed">
          The Karachi Voting System aims to provide every eligible citizen with a secure, transparent, 
          and accessible platform to exercise their fundamental democratic right. We believe technology 
          can strengthen democracy by making voting easier while maintaining the highest standards of security.
        </p>
      </div>

      {/* How it works */}
      <div className="mb-10">
        <h2 className="font-display text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>How It Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {process.map((p) => (
            <div key={p.step} className="card p-5 flex gap-4">
              <div className="font-display font-bold text-3xl text-pakistan-gold flex-shrink-0">{p.step}</div>
              <div>
                <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{p.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="card p-6">
        <h2 className="font-display text-2xl font-bold mb-5" style={{ color: 'var(--text-primary)' }}>Security & Integrity</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { icon: <FiShield />, title: 'End-to-End Encryption', desc: 'All votes are encrypted using 256-bit SSL' },
            { icon: <FiEye />, title: 'Transparent Process', desc: 'All results are publicly verifiable' },
            { icon: <FiUsers />, title: 'CNIC Verification', desc: 'One vote per verified CNIC holder' },
            { icon: <FiCheckCircle />, title: 'Audit Trail', desc: 'Complete voting audit logs maintained' },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div className="text-pakistan-green mt-0.5">{item.icon}</div>
              <div>
                <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{item.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
