// The Phase 4 screen list. index.html draws it and render-previews.cjs exports it.
// shot: 'page' = whole page, 'view' = what is on screen (overlays), or a CSS selector.
window.FS_SCREENS = [
  {
    journey: 'Start a search',
    start: 'Visitor, no account. Begins at the approved homepage or a shared link.',
    screens: [
      { id: 'suggest', title: 'Search suggestions', shot: 'view', url: 'discover.html?open=suggest&type=wed' },
      { id: 'town', title: 'Town picker', shot: 'view', url: 'discover.html?open=town', note: 'Location is chosen, never requested from the device.' },
      { id: 'results', title: 'Results with a compare list', shot: 'page', url: 'discover.html?demo=1&service=photo.wedding&town=Roha', note: 'Three comparable creators, including one based in Mumbai who serves Roha.' },
      { id: 'filters', title: 'Filters on a phone', shot: 'view', only: 'mobile', url: 'discover.html?service=photo.wedding&town=Roha&open=filters', note: 'Wide screens keep the filters beside the results.' },
      { id: 'category', title: 'Category', shot: 'page', url: 'category.html?c=photography' },
      { id: 'service', title: 'Service', shot: 'page', url: 'service.html?s=photo.wedding&town=Roha' },
      { id: 'training', title: 'Makeup training', shot: 'page', url: 'service.html?s=makeup.training', note: 'Courses compare level, length and format, not looks.' },
      { id: 'style', title: 'Style', shot: 'page', url: 'style.html?style=Candid', note: 'A style appears only when linked work shows it.' },
      { id: 'location', title: 'Town', shot: 'page', url: 'location.html?town=Roha' },
    ],
  },
  {
    journey: 'From a piece of work to a creator',
    start: 'Start from any work sample. Each one leads to its creator and service.',
    screens: [
      { id: 'project-photo', title: 'Project viewer, photos', shot: 'page', url: 'project.html?id=shoreline' },
      { id: 'project-film', title: 'Project viewer, film', shot: 'page', url: 'project.html?id=courtyard' },
      { id: 'creator', title: 'Creator profile', shot: 'page', url: 'creator.html?id=mira&service=photo.wedding&town=Roha' },
      { id: 'creator-mixed', title: 'Profile with two categories', shot: 'page', url: 'creator.html?id=ganesh&service=photo.wedding&town=Roha', note: 'Long business name, Marathi introduction, no images yet, no direct WhatsApp.' },
      { id: 'creator-trainer', title: 'Makeup artist and trainer', shot: 'page', url: 'creator.html?id=rang' },
      { id: 'package', title: 'Package', shot: 'page', url: 'package.html?creator=mira&id=wedding-day' },
      { id: 'contact', title: 'Direct contact choices', shot: 'view', url: 'creator.html?id=mira&open=contact' },
      { id: 'verify', title: 'Verification explained', shot: 'view', url: 'creator.html?id=mira&open=verify' },
      { id: 'review-approved', title: 'An approved review', shot: '[data-reviews]', url: 'creator.html?id=aabha&reviews=approved', note: 'Layout only. No review text or rating is invented.' },
      { id: 'review-withdrawn', title: 'A withdrawn review', shot: '[data-reviews]', url: 'creator.html?id=aabha&reviews=withdrawn' },
    ],
  },
  {
    journey: 'Shortlist and compare',
    start: 'Kept on the device. Up to three.',
    screens: [
      { id: 'shortlist', title: 'Saved creators', shot: 'page', url: 'shortlist.html?demo=1' },
      { id: 'shortlist-unavailable', title: 'A saved profile has gone', shot: 'page', url: 'shortlist.html?demo=1&state=unavailable' },
      { id: 'shortlist-empty', title: 'Nothing saved', shot: 'page', url: 'shortlist.html?demo=0' },
      { id: 'compare', title: 'Compare three for the same service', shot: 'page', url: 'compare.html?demo=1' },
      { id: 'compare-mixed', title: 'Compare different services', shot: 'page', url: 'compare.html?ids=mira,katha,aabha', note: 'No common service, so no price is set against another.' },
    ],
  },
  {
    journey: 'When nothing matches',
    start: 'A filter mismatch, a missing service, a missing town and a failed search each say something different.',
    screens: [
      { id: 'empty-filtered', title: 'Filters leave nothing', shot: 'page', url: 'discover.html?service=photo.wedding&town=Roha&style=Candid&max=10000' },
      { id: 'empty-service', title: 'Service missing in a town', shot: 'page', url: 'discover.html?service=film.wedding&town=Pen' },
      { id: 'empty-online', title: 'Online option instead', shot: 'page', url: 'discover.html?service=makeup.training&town=Roha' },
      { id: 'empty-town', title: 'No creators in a town', shot: 'page', url: 'discover.html?town=Karjat' },
      { id: 'location-empty', title: 'Town page without creators', shot: 'page', url: 'location.html?town=Karjat' },
      { id: 'ambiguous', title: 'Unclear place name', shot: 'page', url: 'discover.html?town=Khed' },
      { id: 'request', title: 'Area request panel', shot: 'view', url: 'discover.html?service=film.wedding&town=Pen&open=request' },
      { id: 'request-page', title: 'Area request page', shot: 'page', url: 'request.html?service=film.wedding&town=Karjat' },
      { id: 'salon', title: 'Salon Services, Coming Soon', shot: 'page', url: 'salon.html' },
      { id: 'loading', title: 'Loading', shot: 'page', url: 'discover.html?state=loading' },
      { id: 'error', title: 'Search failed', shot: 'page', url: 'discover.html?state=error' },
    ],
  },
];
