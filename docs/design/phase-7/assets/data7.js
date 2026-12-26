// Design review only. One fictional set of cases, shared by the queue and the case screens.
// References match the Phase 5 and 6 samples where the same thing appears on the other side.
(() => {
  const S = window.FS7;

  const applications = {
    'AP-DEMO-312': { business: 'Komal Bhoir Makeup', type: 'New application', kind: 'new', town: 'Pen', sent: '25 December, 11:10', waiting: '1 day', priority: 'Normal', assigned: 'Priya Naik' },
    'AP-DEMO-311': { business: 'Rane Frames', type: 'Founder listing, two reviewers', kind: 'founder', town: 'Alibag', sent: '24 December, 09:30', waiting: '2 days', priority: 'High', assigned: 'Priya Naik' },
    'AP-DEMO-320': { business: 'Shree Ganesh', type: 'Change to a live page', kind: 'change', town: 'Mangaon', sent: '26 December, 10:05', waiting: '5 hours', priority: 'Normal', assigned: 'Priya Naik' },
    'AP-DEMO-299': { business: 'Om Sai Digital', type: 'Appeal of a rejection', kind: 'appeal', town: 'Mahad', sent: '22 December, 16:00', waiting: '4 days', priority: 'High', assigned: 'Sameer Desai', first: 'Priya Naik' },
  };

  const reports = {
    'MOD-DEMO-31': { title: 'A person says they did not agree to a photo', on: 'Shree Ganesh', severity: 'Urgent', waiting: '2 hours', assigned: 'Priya Naik' },
    'MOD-DEMO-27': { title: 'Appeal: a removed portfolio photo', on: 'Katha Films', severity: 'Normal', waiting: '3 days', assigned: 'Sameer Desai', first: 'Priya Naik' },
    'MOD-DEMO-33': { title: 'Complaint about a price', on: 'Mira & Co.', severity: 'Routine', waiting: '1 day', assigned: 'Priya Naik' },
    'MOD-DEMO-34': { title: 'A customer review waiting to be checked', on: 'Saanjh Studio', severity: 'Routine', waiting: '6 hours', assigned: 'Sameer Desai' },
  };

  const cases = {
    'SU-DEMO-51': { title: 'Booking disputed by the customer', on: 'FS-DEMO-0930', type: 'Dispute', waiting: '12 days', priority: 'High' },
    'SU-DEMO-53': { title: 'Customer wants to ask one more creator', on: 'FS-DEMO-1121', type: 'Handover', waiting: '4 hours', priority: 'Normal' },
    'SU-DEMO-52': { title: 'Customer withdrew their details', on: 'FS-DEMO-0901', type: 'Withdrawal', waiting: '16 days', priority: 'Normal' },
  };

  const recoveries = {
    'RC-DEMO-21': { title: 'Owner lost their phone and number', on: 'Shree Ganesh', type: 'Recovery', waiting: '1 day', priority: 'High' },
    'TR-DEMO-4': { title: 'Hand the business to a new owner', on: 'Shree Ganesh', type: 'Transfer', waiting: '6 hours', priority: 'Normal' },
    'PR-DEMO-8': { title: 'Delete my details', on: 'Customer, FS-DEMO-0901', type: 'Privacy', waiting: '3 days', priority: 'Normal' },
    'LH-DEMO-2': { title: 'Keep records for a complaint', on: 'Payment pay_DEMO_6F1', type: 'Legal hold', waiting: 'Review 15 January', priority: 'Normal' },
  };

  const money = {
    'RF-DEMO-12': { title: 'Refund asked for a month not yet started', on: 'Shree Ganesh', pay: 'pay_DEMO_7K2', amount: '₹1,178.82', type: 'Refund', waiting: '2 hours', priority: 'Normal' },
    'RF-DEMO-10': { title: 'A refund failed at the provider', on: 'Katha Films', pay: 'pay_DEMO_6M3', amount: '₹1,178.82', type: 'Failed refund', waiting: '2 days', priority: 'High' },
    'HD-DEMO-9': { title: 'Amount received does not match the order', on: 'Aabha Studio', pay: 'pay_DEMO_7K9', amount: '₹1,000.00', type: 'Held payment', waiting: '3 hours', priority: 'High' },
    'DP-DEMO-4': { title: 'Charged twice for one month', on: 'Shree Ganesh', pay: 'pay_DEMO_7K4', amount: '₹1,178.82', type: 'Duplicate', waiting: '1 hour', priority: 'Normal' },
    'CB-DEMO-3': { title: 'Payment disputed through the bank', on: 'Rang Tara Makeup', pay: 'pay_DEMO_5B7', amount: '₹1,178.82', type: 'Chargeback', waiting: '5 days', priority: 'High' },
    'RF-DEMO-14': { title: 'Part refund for two days offline', on: 'Mira & Co.', pay: 'pay_DEMO_6P8', amount: '₹76.05', type: 'Exception', waiting: '1 day', priority: 'Normal', raised: 'Rohit Kulkarni' },
  };

  /* what has been done with each item in this tab */
  const stateOf = (id) => {
    if (applications[id]) {
      const a = S.note('apps')[id] || {};
      if (a.decision) return { done: true, label: a.decision };
      if (a.first) return { done: false, label: 'One of two approved' };
      return { done: false, label: 'Waiting' };
    }
    if (reports[id]) { const m = S.note('mod')[id] || {}; return { done: !!m.outcome, label: m.outcome || (m.hidden ? 'Photo hidden, checking' : 'Waiting') }; }
    if (cases[id]) { const c = S.note('case')[id] || {}; return { done: !!c.outcome, label: c.outcome || (c.open ? 'Open' : 'Waiting') }; }
    if (recoveries[id]) { const r = S.note('recovery')[id] || {}; return { done: !!r.outcome, label: r.outcome || (r.checked ? 'Needs a second decision' : 'Waiting') }; }
    if (money[id]) { const f = S.note('finance')[id] || {}; return { done: !!f.done, label: f.label || 'Waiting' }; }
    return { done: false, label: 'Waiting' };
  };

  window.FS7D = { applications, reports, cases, recoveries, money, stateOf };
})();
