window.FS_SCREENS = [
  {
    journey: 'About FrameSetu',
    start: 'The origin, founders and the checks behind a creator profile.',
    screens: [
      { id: 'story', title: 'Our Story', url: 'guide.html?page=story' },
      { id: 'trust', title: 'Trust and verification', url: 'guide.html?page=trust' },
    ],
  },
  {
    journey: 'Help and support',
    start: 'Start with a question or open a case. These forms use sample information only.',
    screens: [
      { id: 'help', title: 'Help and questions', url: 'guide.html?page=help' },
      { id: 'contact', title: 'Contact support', url: 'guide.html?page=contact' },
      { id: 'recovery', title: 'Lost access to a number', url: 'guide.html?page=contact&topic=recovery' },
      { id: 'appeal', title: 'Appeal a decision', url: 'guide.html?page=contact&topic=appeal' },
      { id: 'privacy-request', title: 'Access, correction or deletion', url: 'guide.html?page=contact&topic=privacy' },
    ],
  },
  {
    journey: 'Reports and removal requests',
    start: 'A guest can identify the affected item, attach evidence and choose whether to hear back.',
    screens: [
      { id: 'report', title: 'Report a concern', url: 'guide.html?page=report' },
      { id: 'profile', title: 'Report a profile', url: 'guide.html?page=report&creator=mira&kind=profile' },
      { id: 'review', title: 'Report a review', url: 'guide.html?page=report&creator=aabha&kind=review' },
      { id: 'image', title: 'Request removal of a photograph', url: 'guide.html?page=report&project=shoreline&frame=1&reason=Image%20used%20without%20permission' },
      { id: 'follow', title: 'Optional follow-up', url: 'guide.html?page=report', click: ['[name=follow]'] },
      { id: 'missing', title: 'Missing information', url: 'guide.html?page=report', click: ['[type=submit]'] },
      { id: 'received', title: 'Anonymous report receipt', url: 'guide.html?page=report&creator=mira&reason=Privacy', click: ['[type=submit]'] },
    ],
  },
  {
    journey: 'Policies',
    start: 'Draft wording for review before publication.',
    screens: [
      { id: 'privacy', title: 'Privacy and consent', url: 'guide.html?page=privacy' },
      { id: 'terms', title: 'Terms and policies', url: 'guide.html?page=terms' },
    ],
  },
];
window.FS_EXCEPTIONS = [
  ['Discovery', [
    ['Results loading', '4/discover.html?state=loading'],
    ['Search failed', '4/discover.html?state=error'],
    ['Missing local service', '4/discover.html?town=Pen&service=film.wedding'],
    ['Saved profile unavailable', '4/shortlist.html?demo=1&state=unavailable'],
    ['No saved creators', '4/shortlist.html?demo=0'],
  ]],
  ['Customer', [
    ['Offline while sending', '5/enquire.html?fill=1&step=verify&state=offline&show=1'],
    ['Duplicate submission', '5/receipt.html?state=duplicate'],
    ['Delayed notification', '5/receipt.html?state=delayed'],
    ['Invalid private link', '5/track.html?state=invalid'],
    ['Session expired', '5/enquiry.html?state=expired'],
    ['Sharing withdrawn', '5/enquiry.html?ref=FS-DEMO-1042&state=withdrawn'],
    ['Quote replaced', '5/quote.html?id=mira-1'],
    ['Quote expired', '5/quote.html?id=ganesh-1&state=expired'],
    ['Review invitation expired', '5/review.html?state=expired'],
    ['Lost number', '5/security.html?signed=1&open=lost'],
    ['New device', '5/security.html?signed=1&state=newdevice'],
  ]],
  ['Creator', [
    ['Device confirmation', '6/leads.html?state=newdevice'],
    ['Listing suspended', '6/dashboard.html?state=suspended'],
    ['Subscription expired', '6/dashboard.html?state=expired'],
    ['Payment pending', '6/billing.html?state=checking'],
    ['Payment failed', '6/billing.html?state=failed'],
    ['Refund failed', '6/payments.html?state=refund-failed'],
  ]],
  ['Staff', [
    ['Session expired', '7/signin.html?state=expired'],
    ['Access removed', '7/signin.html?state=revoked'],
    ['Urgent report', '7/moderation.html?case=MOD-DEMO-31&as=priya'],
    ['Recovery checks', '7/recovery.html?id=RC-DEMO-21&as=farah'],
    ['Deletion request', '7/recovery.html?id=PR-DEMO-8&as=farah'],
    ['Legal hold', '7/recovery.html?id=LH-DEMO-2&as=farah'],
  ]],
];
