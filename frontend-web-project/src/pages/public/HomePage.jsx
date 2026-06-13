import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import AnimatedPage, { staggerContainer, staggerItem, fadeInLeft } from '../../components/common/AnimatedPage';

const HomePage = () => {
  const { isAuthenticated } = useAuth();

  const metrics = [
    { label: 'DAYS TO ELECTION', value: '14', sub: 'General Local Govt', borderColor: 'var(--pk-green)' },
    { label: 'REGISTERED UNITS', value: '246', sub: 'Validated Jurisdictions', borderColor: '#41e4c0' },
    { label: 'ACTIVE VOTERS', value: '3.8M', sub: '+12% from last cycle', borderColor: '#b9c7e0' },
    { label: 'POLLING STATIONS', value: '1,204', sub: '24/7 Security Monitoring', borderColor: '#ffb4ab' },
  ];

  const features = [
    { icon: 'verified_user', title: 'Digital Verification', desc: 'Biometric and identity cross-referencing for secure, one-person-one-vote integrity.' },
    { icon: 'person_search', title: 'Candidate Review', desc: 'Access comprehensive dossiers, track records, and manifestos for all running candidates.' },
    { icon: 'visibility_off', title: 'Anonymous Cast', desc: "End-to-end encryption ensures your vote's selection is never tied back to your identity." },
    { icon: 'monitoring', title: 'Instant Tallying', desc: 'Real-time processing once polls close, with immutable blockchain verification logs.' },
  ];

  return (
    <AnimatedPage>
      <div className="bg-surface text-on-surface pb-12">
        {/* Hero Section */}
        <section className="relative h-screen min-h-[600px] max-h-[800px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              alt="Mazar-e-Quaid Karachi" 
              className="w-full h-full object-cover object-center" 
              style={{ filter: 'brightness(0.32)' }}
              src="/mazar.jpg"
            />
          </div>
          <motion.div
            className="relative z-10 text-center px-4 md:px-12 max-w-4xl"
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            <motion.h1
              className="font-headline-xl text-[40px] leading-[1.2] font-bold mb-4 text-primary"
              variants={staggerItem}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              Empowering Karachi's Democratic Future
            </motion.h1>
            <motion.p
              className="font-body-lg text-[18px] text-on-surface-variant mb-12 max-w-2xl mx-auto"
              variants={staggerItem}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              Secure, transparent, and accessible digital governance for every citizen. Participate in the upcoming local elections with confidence.
            </motion.p>
            <motion.div
              className="flex flex-wrap justify-center gap-6"
              variants={staggerItem}
              transition={{ duration: 0.7 }}
            >
              {isAuthenticated ? (
                <Link to="/vote" className="bg-primary text-on-primary px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-transform hover:scale-105 active:scale-95">
                  <span className="material-symbols-outlined">how_to_vote</span>
                  Cast Your Vote
                </Link>
              ) : (
                <Link to="/register" className="bg-primary text-on-primary px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-transform hover:scale-105 active:scale-95">
                  <span className="material-symbols-outlined">how_to_reg</span>
                  Register to Vote
                </Link>
              )}
              <Link to="/results" className="border border-outline text-primary px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/10 transition-all">
                <span className="material-symbols-outlined">bar_chart</span>
                Live Results
              </Link>
            </motion.div>
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent pointer-events-none"></div>
        </section>

        {/* Metrics Bento Grid */}
        <section className="max-w-7xl mx-auto px-4 md:px-12 -mt-20 relative z-20">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-4 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerContainer}
          >
            {metrics.map((m, i) => (
              <motion.div
                key={i}
                className="relative overflow-hidden rounded-2xl p-6 border-l-4"
                style={{
                  borderColor: m.borderColor,
                  background: 'rgba(10, 15, 30, 0.92)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: `0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)`,
                  border: `1px solid rgba(255,255,255,0.08)`,
                  borderLeft: `4px solid ${m.borderColor}`,
                }}
                variants={staggerItem}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{
                  y: -5,
                  boxShadow: `0 24px 48px rgba(0,0,0,0.6), 0 0 30px ${m.borderColor}25`,
                }}
              >
                {/* Subtle colored glow in corner */}
                <div
                  className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 pointer-events-none blur-2xl"
                  style={{ background: m.borderColor, transform: 'translate(30%, -30%)' }}
                />
                <div className="font-bold text-[11px] mb-3 tracking-[0.15em] uppercase" style={{ color: m.borderColor }}>{m.label}</div>
                <div className="font-black text-[36px] text-white leading-none mb-2">{m.value}</div>
                <div className="text-slate-400 text-[12px] font-medium">{m.sub}</div>
              </motion.div>
            ))}
          </motion.div>
        </section>


        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-4 md:px-12 py-16 mt-8">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-bold text-[32px] text-on-surface mb-4">A Process Built on Trust</h2>
            <p className="text-[16px] text-on-surface-variant max-w-xl mx-auto">
              Our platform leverages state-of-the-art security protocols to ensure every vote is counted accurately and remains strictly confidential.
            </p>
          </motion.div>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.15 }}
            variants={staggerContainer}
          >
            {features.map((f, i) => (
              <motion.div
                key={i}
                className="bg-surface-variant p-8 rounded-2xl border border-outline-variant hover:border-primary transition-colors group cursor-default"
                variants={staggerItem}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, boxShadow: '0 24px 48px rgba(0,0,0,0.1)' }}
              >
                <motion.div
                  className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors"
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.4 }}
                >
                  <span className="material-symbols-outlined text-primary">{f.icon}</span>
                </motion.div>
                <h3 className="font-semibold text-[24px] text-on-surface mb-3">{f.title}</h3>
                <p className="text-[16px] text-on-surface-variant">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* CTA Section */}
        <section className="max-w-7xl mx-auto px-4 md:px-12 py-12">
          <motion.div
            className="bg-primary-container rounded-3xl p-8 md:p-12 overflow-hidden relative"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="relative z-10 max-w-2xl"
              variants={fadeInLeft}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              <h2 className="font-bold text-[32px] text-on-primary-container mb-4">Integrity is Our Foundation</h2>
              <p className="text-[18px] text-on-primary-container/80 mb-6">
                Every process on this platform is audited by the Digital Ethics Committee and verified via open-ledger protocols to guarantee a fair result for all citizens of Karachi.
              </p>
              <div className="flex flex-wrap gap-4">
                <motion.a 
                  href="/security-audit.html" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-on-primary-container text-primary-container px-6 py-3 rounded-lg font-bold hover:bg-white transition-colors flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  Download Security Audit
                </motion.a>
                <motion.a 
                  href="/security-audit.html" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-on-primary-container border border-on-primary-container/30 px-6 py-3 rounded-lg font-bold hover:bg-white/10 transition-colors flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                  View Report
                </motion.a>
              </div>
            </motion.div>
            <div className="absolute right-0 top-0 w-1/3 h-full opacity-10 pointer-events-none flex items-center justify-end overflow-hidden">
              <span className="material-symbols-outlined text-[300px]">shield</span>
            </div>
          </motion.div>
        </section>
      </div>
    </AnimatedPage>
  );
};

export default HomePage;
