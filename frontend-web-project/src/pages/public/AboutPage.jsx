import { motion } from 'framer-motion';
import { FiShield, FiEye, FiUsers, FiCheckCircle } from 'react-icons/fi';
import AnimatedPage, { staggerContainer, staggerItem } from '../../components/common/AnimatedPage';

const AboutPage = () => {
  const process = [
    { step: '01', title: 'Register', desc: 'Sign up using your valid Pakistani CNIC number and personal details.' },
    { step: '02', title: 'Verify Identity', desc: 'Your CNIC is validated against the voter registration database.' },
    { step: '03', title: 'Choose Candidate', desc: 'Review all candidates and their manifestos, then make your choice.' },
    { step: '04', title: 'Cast Your Vote', desc: 'Submit your vote securely. You can only vote once per election.' },
  ];

  const securityItems = [
    { icon: <FiShield />, title: 'End-to-End Encryption', desc: 'All votes are encrypted using 256-bit SSL' },
    { icon: <FiEye />, title: 'Transparent Process', desc: 'All results are publicly verifiable' },
    { icon: <FiUsers />, title: 'CNIC Verification', desc: 'One vote per verified CNIC holder' },
    { icon: <FiCheckCircle />, title: 'Audit Trail', desc: 'Complete voting audit logs maintained' },
  ];

  return (
    <AnimatedPage>
      <div className="page-container max-w-4xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="section-title mb-3">About the Election</h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Karachi General Election 2026 — Building a Democratic Future
          </p>
        </motion.div>

        {/* Mission */}
        <motion.div
          className="card p-8 mb-8 bg-pakistan-green text-white"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <h2 className="font-display text-2xl font-bold mb-3 text-pakistan-gold">Our Mission</h2>
          <p className="text-green-100 leading-relaxed">
            The Karachi Voting System aims to provide every eligible citizen with a secure, transparent, 
            and accessible platform to exercise their fundamental democratic right. We believe technology 
            can strengthen democracy by making voting easier while maintaining the highest standards of security.
          </p>
        </motion.div>

        {/* How it works */}
        <div className="mb-10">
          <motion.h2
            className="font-display text-2xl font-bold mb-6"
            style={{ color: 'var(--text-primary)' }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            How It Works
          </motion.h2>
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerContainer}
          >
            {process.map((p) => (
              <motion.div
                key={p.step}
                className="card p-5 flex gap-4"
                variants={staggerItem}
                transition={{ duration: 0.5 }}
                whileHover={{ y: -4, boxShadow: '0 16px 32px rgba(0,0,0,0.1)' }}
              >
                <div className="font-display font-bold text-3xl text-pakistan-gold flex-shrink-0">{p.step}</div>
                <div>
                  <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{p.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{p.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Security */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-display text-2xl font-bold mb-5" style={{ color: 'var(--text-primary)' }}>Security &amp; Integrity</h2>
          <motion.div
            className="grid sm:grid-cols-2 gap-4"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {securityItems.map((item, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50"
                variants={staggerItem}
                transition={{ duration: 0.4 }}
                whileHover={{ scale: 1.02, backgroundColor: 'rgba(1,65,28,0.05)' }}
              >
                <div className="text-pakistan-green mt-0.5">{item.icon}</div>
                <div>
                  <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{item.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </AnimatedPage>
  );
};

export default AboutPage;
