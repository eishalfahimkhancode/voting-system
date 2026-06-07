import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiMail, FiPhone, FiMapPin, FiSend } from 'react-icons/fi';

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return toast.error('Please fill required fields');
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="page-container max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="section-title mb-3">Contact Us</h1>
        <p className="text-slate-500 dark:text-slate-400">Have questions about the election? We're here to help.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="space-y-4">
          {[
            { icon: <FiMapPin />, title: 'Address', info: 'City Hall, M.A. Jinnah Road, Karachi-74200', color: 'text-blue-500' },
            { icon: <FiPhone />, title: 'Phone', info: '+92 21 9921 0001\n+92 21 9921 0002', color: 'text-green-500' },
            { icon: <FiMail />, title: 'Email', info: 'info@karachivotes.pk\nsupport@karachivotes.pk', color: 'text-purple-500' },
          ].map((item, i) => (
            <div key={i} className="card p-5 flex gap-4">
              <div className={`text-xl ${item.color} flex-shrink-0 mt-0.5`}>{item.icon}</div>
              <div>
                <div className="font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{item.title}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400 whitespace-pre-line">{item.info}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-2 card p-8">
          <h2 className="font-bold text-xl mb-6" style={{ color: 'var(--text-primary)' }}>Send a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Name *</label>
                <input type="text" className="input-field" placeholder="Your name"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Email *</label>
                <input type="email" className="input-field" placeholder="your@email.com"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Subject</label>
              <input type="text" className="input-field" placeholder="What's this about?"
                value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </div>
            <div>
              <label className="label">Message *</label>
              <textarea className="input-field resize-none" rows={5} placeholder="Write your message here..."
                value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary w-full py-3.5">
              <FiSend /> Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
