import { Link } from 'react-router-dom';
import { FiShield, FiBarChart2, FiUsers, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import { GiVote } from 'react-icons/gi';
import { useAuth } from '../../context/AuthContext';

const HomePage = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    { icon: <FiShield />, title: 'Secure Voting', desc: 'Military-grade encryption and CNIC-based verification ensures every vote is secure and authentic.', color: 'text-green-600' },
    { icon: <FiCheckCircle />, title: 'One Vote Per Citizen', desc: 'Our system prevents duplicate voting using biometric CNIC validation.', color: 'text-blue-600' },
    { icon: <FiBarChart2 />, title: 'Live Results', desc: 'Watch real-time vote counts and analytics as they update instantly.', color: 'text-purple-600' },
    { icon: <FiUsers />, title: 'Inclusive Democracy', desc: 'Every registered voter of Karachi can participate from anywhere, anytime.', color: 'text-orange-600' },
  ];

  const stats = [
    { value: '2.4M+', label: 'Registered Voters' },
    { value: '18', label: 'Constituencies' },
    { value: '99.9%', label: 'Uptime Guaranteed' },
    { value: '256-bit', label: 'SSL Encryption' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-pakistan-gradient hero-pattern">
        <div className="absolute inset-0 bg-gradient-to-br from-pakistan-green/90 to-pakistan-light/80" />
        
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm mb-8 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-pakistan-gold animate-pulse-slow" />
              General Election 2026 — Karachi Division
            </div>

            <div className="animate-float mb-6">
              <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto">
                <GiVote className="text-white text-4xl" />
              </div>
            </div>

            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 animate-slide-up">
              Your Vote,{' '}
              <span className="text-pakistan-gold">Your Voice</span>
            </h1>
            <p className="text-white/80 text-lg md:text-xl mb-10 leading-relaxed animate-slide-up">
              Pakistan's most secure online voting platform. Register with your CNIC, 
              choose your candidate, and make your democratic voice heard.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in">
              {isAuthenticated ? (
                <>
                  <Link to="/vote" className="btn-gold text-base px-8 py-3.5">
                    <GiVote /> Cast Your Vote Now
                  </Link>
                  <Link to="/results" className="glass text-white hover:bg-white/20 transition-colors px-8 py-3.5 rounded-xl font-semibold flex items-center gap-2">
                    <FiBarChart2 /> Live Results
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn-gold text-base px-8 py-3.5">
                    Register to Vote <FiArrowRight />
                  </Link>
                  <Link to="/candidates" className="glass text-white hover:bg-white/20 transition-colors px-8 py-3.5 rounded-xl font-semibold flex items-center gap-2">
                    View Candidates
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="font-display text-2xl font-bold text-pakistan-gold">{stat.value}</div>
                  <div className="text-white/70 text-xs mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title mb-3">Why Vote Online?</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              Our platform makes democratic participation easy, secure, and accessible for every citizen.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card p-6 hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                <div className={`text-3xl mb-4 ${f.color}`}>{f.icon}</div>
                <h3 className="font-bold text-base mb-2" style={{ color: 'var(--text-primary)' }}>{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="section-title mb-4">Ready to Make a Difference?</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            Join millions of Karachi citizens in shaping the future of our city. Register now — it takes less than 2 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base px-10 py-3.5">
              Register Now <FiArrowRight />
            </Link>
            <Link to="/about" className="btn-outline text-base px-10 py-3.5">
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
