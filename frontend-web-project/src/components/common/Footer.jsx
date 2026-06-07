import { Link } from 'react-router-dom';
import { GiVote } from 'react-icons/gi';
import { FiFacebook, FiTwitter, FiInstagram, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-pakistan-green text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <GiVote className="text-white text-xl" />
              </div>
              <div>
                <div className="font-display font-bold text-xl">Karachi Voting System</div>
                <div className="text-green-200 text-xs tracking-wider">آن لائن ووٹنگ سسٹم</div>
              </div>
            </div>
            <p className="text-green-200 text-sm leading-relaxed max-w-sm">
              Pakistan's most secure and transparent online voting platform. 
              Empowering every citizen of Karachi to exercise their democratic right.
            </p>
            <div className="flex items-center gap-4 mt-5">
              <a href="#" className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><FiFacebook /></a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><FiTwitter /></a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><FiInstagram /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-4 text-pakistan-gold">Quick Links</h4>
            <ul className="space-y-2 text-sm text-green-200">
              {[['/', 'Home'], ['/candidates', 'Candidates'], ['/results', 'Live Results'], ['/about', 'About Election'], ['/contact', 'Contact Us']].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-white transition-colors hover:pl-1 duration-200">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-4 text-pakistan-gold">Contact</h4>
            <ul className="space-y-3 text-sm text-green-200">
              <li className="flex items-center gap-2"><FiMapPin className="flex-shrink-0" /><span>City Hall, M.A. Jinnah Road, Karachi</span></li>
              <li className="flex items-center gap-2"><FiPhone className="flex-shrink-0" /><span>+92 21 9921 0001</span></li>
              <li className="flex items-center gap-2"><FiMail className="flex-shrink-0" /><span>info@karachivotes.pk</span></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-green-700 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-green-300 text-xs">© 2026 Karachi Voting System. All rights reserved.</p>
          <p className="text-green-300 text-xs">Secured by ECP | Election Commission of Pakistan</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
