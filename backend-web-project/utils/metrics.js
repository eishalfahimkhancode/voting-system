const promClient = require('prom-client');

// Initialize default Node.js metrics (CPU, memory, event loop, etc.)
promClient.collectDefaultMetrics();

// Custom Metrics
const adminLoginsTotal = new promClient.Counter({
  name: 'admin_logins_total',
  help: 'Total number of successful admin logins'
});

const emailsSentTotal = new promClient.Counter({
  name: 'emails_sent_total',
  help: 'Total number of emails sent'
});

const votesTotal = new promClient.Gauge({
  name: 'votes_total',
  help: 'Total number of votes cast',
  labelNames: ['candidate']
});

const userRegistrationsTotal = new promClient.Gauge({
  name: 'user_registrations_total',
  help: 'Total number of new user registrations'
});

module.exports = {
  promClient,
  adminLoginsTotal,
  emailsSentTotal,
  votesTotal,
  userRegistrationsTotal
};
