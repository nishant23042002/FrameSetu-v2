// Design review only. Every business, price, town served and term below is fictional.
(() => {
  const img = (name) => `../phase-3/assets/${name}.jpg`;

  const categories = {
    photography: { name: 'Photography', intro: 'Weddings, portraits, products and events, photographed by local creators.' },
    films: { name: 'Films & Videography', intro: 'Wedding films, event video and short social films.' },
    beauty: { name: 'Beauty & Makeup', intro: 'Bridal and occasion makeup, hair, draping and makeup training.' },
  };

  // The 30 active services from the catalogue: [code, name, category]
  const services = [
    ['photo.wedding', 'Wedding Photography', 'photography'], ['photo.prewedding', 'Pre-wedding Photography', 'photography'],
    ['photo.engagement', 'Engagement Photography', 'photography'], ['photo.portrait', 'Portrait Photography', 'photography'],
    ['photo.fashion', 'Fashion & Model Photography', 'photography'], ['photo.product', 'Product Photography', 'photography'],
    ['photo.food', 'Food Photography', 'photography'], ['photo.maternity', 'Maternity Photography', 'photography'],
    ['photo.newborn', 'Newborn & Baby Photography', 'photography'], ['photo.family', 'Kids & Family Photography', 'photography'],
    ['photo.corporate', 'Corporate Photography', 'photography'], ['photo.event', 'Event Photography', 'photography'],
    ['photo.realestate', 'Real Estate Photography', 'photography'], ['photo.drone', 'Drone Photography', 'photography'],
    ['film.wedding', 'Wedding Films', 'films'], ['film.prewedding', 'Pre-wedding Films', 'films'],
    ['film.event', 'Event Videography', 'films'], ['film.commercial', 'Commercial Films', 'films'],
    ['film.corporate', 'Corporate Videos', 'films'], ['film.drone', 'Drone Videography', 'films'],
    ['film.reels', 'Reels & Social Media Videos', 'films'],
    ['makeup.bridal', 'Bridal Makeup', 'beauty'], ['makeup.engagement', 'Engagement Makeup', 'beauty'],
    ['makeup.reception', 'Reception Makeup', 'beauty'], ['makeup.party', 'Party & Guest Makeup', 'beauty'],
    ['makeup.groom', 'Groom Makeup', 'beauty'], ['makeup.maternity', 'Maternity Makeup', 'beauty'],
    ['makeup.hair', 'Hairstyling', 'beauty'], ['makeup.draping', 'Saree Draping', 'beauty'],
    ['makeup.training', 'Makeup Training', 'beauty'],
  ].map(([code, name, category]) => ({ code, name, category }));

  const raigadTowns = ['Alibag', 'Karjat', 'Khopoli', 'Mahad', 'Mangaon', 'Murud', 'Pali (Sudhagad)', 'Panvel', 'Pen', 'Roha', 'Shrivardhan', 'Uran'];
  const outsideTowns = ['Mumbai'];
  const nearby = {
    Alibag: ['Murud', 'Pen', 'Roha'], Karjat: ['Khopoli', 'Panvel', 'Pen'], Khopoli: ['Karjat', 'Panvel', 'Pen'],
    Mahad: ['Mangaon', 'Roha'], Mangaon: ['Roha', 'Mahad'], Murud: ['Alibag', 'Roha'], 'Pali (Sudhagad)': ['Roha', 'Pen'],
    Panvel: ['Pen', 'Karjat'], Pen: ['Alibag', 'Roha', 'Panvel'], Roha: ['Mangaon', 'Pen', 'Alibag'],
    Shrivardhan: ['Mangaon', 'Mahad'], Uran: ['Pen', 'Panvel'], Mumbai: ['Panvel', 'Uran'],
  };
  const townAliases = { alibaug: 'Alibag', shriwardhan: 'Shrivardhan', 'रोहा': 'Roha', mangav: 'Mangaon', pali: 'Pali (Sudhagad)', raigarh: 'Raigad' };

  const offer = (service, min, max, unit, towns, extra = {}) => ({
    service, min, max, unit, towns, styles: [], techniques: [], occasions: [], delivery: ['At venue'], factors: '', ...extra,
  });

  const creators = [
    {
      id: 'mira', name: 'Mira & Co.', mono: 'MC', kind: 'Studio', base: 'Roha', cover: img('hero-photo'),
      intro: 'Unhurried coverage of Konkan weddings, with room for the moments nobody posed.',
      introMr: 'कोकणातील लग्नांचे सहज, मोकळे क्षण.',
      since: 2019, languages: 'Marathi, Hindi, English', call: true, whatsapp: true,
      availability: 'Wedding dates are usually agreed two to three months ahead. Weekends in December and February fill early.',
      updated: '12 December 2026',
      offers: [
        offer('photo.wedding', 12000, 30000, 'per event', ['Roha', 'Alibag', 'Pen'], { occasions: ['Wedding', 'Haldi', 'Mehendi', 'Reception'], factors: 'Hours of coverage, number of ceremonies, a second photographer and a printed album.' }),
        offer('photo.prewedding', 8000, 18000, 'per session', ['Roha', 'Alibag', 'Pen'], { occasions: ['Pre-wedding'], factors: 'Number of locations, outfit changes and travel.' }),
        offer('photo.engagement', 7000, 15000, 'per event', ['Roha', 'Pen'], { occasions: ['Engagement'], factors: 'Hours of coverage and number of edited photos.' }),
      ],
      packages: [
        {
          id: 'wedding-day', title: 'Wedding day coverage', service: 'photo.wedding', min: 18000, max: 30000, unit: 'per event', duration: 'Up to 10 hours',
          includes: ['One lead and one second photographer', '300 edited photos', 'Private online gallery'],
          excludes: ['Printed album', 'Drone photography', 'Pre-wedding session'],
          details: [['Coverage', 'Up to 10 hours in one day'], ['Team', 'Two photographers'], ['Edited photos', '300'], ['Album', 'Quoted separately'], ['Delivery', 'Gallery in 4 to 6 weeks'], ['Overtime', 'Per extra hour, stated in the quote']],
          travel: 'Included within Roha. Other towns are added to the quote.',
          extras: 'Printed album, extra hours, a third photographer.',
          advance: '30% to hold the date, paid directly to the studio.',
          cancellation: 'Advance returned if cancelled 30 days or more before the event.',
        },
        {
          id: 'prewedding', title: 'Pre-wedding session', service: 'photo.prewedding', min: 8000, max: 18000, unit: 'per session', duration: 'About 3 hours',
          includes: ['One photographer', '40 edited photos', 'Help choosing a location'],
          excludes: ['Location fees', 'Makeup and styling'],
          details: [['Coverage', 'About 3 hours'], ['Team', 'One photographer'], ['Edited photos', '40'], ['Album', 'Not included'], ['Delivery', 'Within 2 weeks'], ['Overtime', 'Stated in the quote']],
          travel: 'Added to the quote outside Roha.', extras: 'Second location, extra edited photos.',
          advance: 'Agreed with the studio.', cancellation: 'One free change of date with 7 days notice.',
        },
      ],
    },
    {
      id: 'katha', name: 'Katha Films', mono: 'KF', kind: 'Studio', base: 'Alibag', cover: img('hero-film'),
      intro: 'Wedding films built from the sounds and small movements of the day.',
      since: 2021, languages: 'Marathi, Hindi', call: false, whatsapp: true,
      availability: 'Takes one wedding film per weekend. Ask early for dates between November and February.',
      updated: '3 December 2026',
      offers: [
        offer('film.wedding', 20000, 45000, 'per event', ['Alibag', 'Roha', 'Murud'], { occasions: ['Wedding', 'Haldi', 'Mehendi', 'Reception'], factors: 'Number of camera operators, ceremonies covered and film length.' }),
        offer('film.event', 10000, 25000, 'per event', ['Alibag', 'Roha', 'Murud'], { occasions: ['Birthday', 'Baby Shower', 'Corporate'], factors: 'Hours of filming and edit length.' }),
        offer('film.reels', 3000, 8000, 'per project', ['Alibag', 'Roha', 'Murud'], { occasions: ['Wedding', 'Product Launch'], factors: 'Number of reels and shooting time.' }),
      ],
      packages: [
        {
          id: 'wedding-film', title: 'Wedding film', service: 'film.wedding', min: 25000, max: 45000, unit: 'per event', duration: 'Up to 12 hours',
          includes: ['Two camera operators', 'Highlight film of 4 to 6 minutes', 'Full ceremony edit', 'Two short reels'],
          excludes: ['Drone filming', 'Raw footage', 'Same-day edit'],
          details: [['Shooting time', 'Up to 12 hours'], ['Crew', 'Two camera operators'], ['Edit length', '4 to 6 minute highlight and full ceremony'], ['Reels', 'Two'], ['Audio', 'Licensed music and recorded vows'], ['Revisions', 'One round'], ['Delivery', '6 to 8 weeks'], ['Drone', 'Only where permitted, quoted separately']],
          travel: 'Included within Alibag. Other towns are added to the quote.',
          extras: 'Additional reels, a third camera, drone filming.',
          advance: '40% to hold the date, paid directly to the studio.',
          cancellation: 'Advance returned if cancelled 45 days or more before the event.',
        },
      ],
    },
    {
      id: 'aabha', name: 'Aabha Studio', mono: 'AS', kind: 'Makeup artist', base: 'Pen', cover: img('hero-makeup'),
      intro: 'Skin that still looks like skin, set to last from muhurta to reception.',
      since: 2018, languages: 'Marathi, Hindi, English', call: true, whatsapp: true,
      availability: 'Early-morning muhurta slots need two weeks notice. One bride per morning.',
      updated: '18 December 2026',
      offers: [
        offer('makeup.bridal', 5000, 12000, 'per look', ['Pen', 'Roha'], { techniques: ['HD', 'Airbrush'], occasions: ['Wedding', 'Engagement', 'Reception'], delivery: ['At home', 'At venue', 'At studio'], factors: 'Technique, number of looks, hair and draping, and early starts.' }),
        offer('makeup.engagement', 3500, 8000, 'per look', ['Pen', 'Roha'], { techniques: ['HD'], occasions: ['Engagement'], delivery: ['At home', 'At venue', 'At studio'], factors: 'Technique and hair styling.' }),
        offer('makeup.party', 1500, 3500, 'per person', ['Pen', 'Roha'], { occasions: ['Party', 'Haldi', 'Mehendi', 'Birthday'], delivery: ['At home', 'At venue', 'At studio'], factors: 'Number of people and travel.' }),
        offer('makeup.hair', 1000, 3000, 'per person', ['Pen', 'Roha'], { occasions: ['Wedding', 'Party'], delivery: ['At home', 'At studio'], factors: 'Hair length and style.' }),
        offer('makeup.draping', 800, 1500, 'per person', ['Pen', 'Roha'], { techniques: ['Pre-pleating'], occasions: ['Wedding', 'Party'], delivery: ['At home', 'At venue'], factors: 'Drape style and pre-pleating.' }),
      ],
      packages: [
        {
          id: 'bridal-look', title: 'Bridal look', service: 'makeup.bridal', min: 7000, max: 12000, unit: 'per look', duration: 'About 3 hours',
          includes: ['HD or airbrush makeup', 'Hair styling', 'Saree draping', 'Lashes'],
          excludes: ['Jewellery and flowers', 'Trial session', 'Makeup for family members'],
          details: [['Occasion', 'Wedding or reception'], ['Looks', 'One'], ['People', 'One'], ['Technique', 'HD or airbrush'], ['Duration', 'About 3 hours'], ['Where', 'Home, venue or studio'], ['Hair and draping', 'Included'], ['Early start', 'A fee applies before 6 am']],
          travel: 'Included within Pen. Roha is added to the quote.',
          extras: 'Trial session, a second look, family makeup.',
          advance: '₹2,000 to hold the date, paid directly to the artist.',
          cancellation: 'Advance returned if cancelled 15 days or more before the date.',
        },
      ],
    },
    {
      id: 'ganesh', name: 'Shree Ganesh Digital Photo Studio & Wedding Films', mono: 'SG', kind: 'Studio', base: 'Mangaon', cover: null,
      intro: 'A family studio covering weddings, engagements and birthdays around Mangaon.',
      introMr: 'लग्न, साखरपुडा आणि वाढदिवसाचे फोटो व व्हिडिओ.',
      since: 2009, languages: 'Marathi, Hindi', call: true, whatsapp: false,
      availability: 'Ask about your date. Muhurta days are agreed first come, first served.',
      updated: '28 November 2026',
      offers: [
        offer('photo.wedding', 5000, 25000, 'per event', ['Mangaon', 'Roha'], { occasions: ['Wedding', 'Engagement', 'Haldi'], factors: 'Hours of coverage and album size.' }),
        offer('film.event', 5000, 25000, 'per event', ['Mangaon', 'Roha'], { occasions: ['Birthday', 'Engagement', 'Wedding'], factors: 'Hours of filming and number of cameras.' }),
      ],
      packages: [
        {
          id: 'album', title: 'Wedding photos with album', service: 'photo.wedding', min: 15000, max: 25000, unit: 'per event', duration: 'One day',
          includes: ['One photographer', '200 edited photos', 'One printed album of 40 pages'],
          excludes: ['Video', 'Drone photography'],
          details: [['Coverage', 'One day'], ['Team', 'One photographer'], ['Edited photos', '200'], ['Album', '40 pages'], ['Delivery', 'Album in 8 weeks'], ['Overtime', 'Agreed in advance']],
          travel: 'Included within Mangaon. Roha is added to the quote.', extras: 'Second album, extra pages.',
          advance: 'Agreed with the studio.', cancellation: 'Terms stated in the quote.',
        },
      ],
    },
    {
      id: 'saanjh', name: 'Saanjh Studio', mono: 'SS', kind: 'Studio', base: 'Mumbai', cover: null,
      intro: 'A Mumbai photo and film team that travels to Roha and Alibag for weddings.',
      since: null, languages: 'Hindi, English, Marathi', call: false, whatsapp: false,
      availability: 'Outstation dates need a month of notice.',
      updated: '9 December 2026',
      offers: [
        offer('photo.wedding', 20000, 45000, 'per event', ['Mumbai', 'Roha', 'Alibag'], { occasions: ['Wedding', 'Reception'], factors: 'Team size, days of coverage, travel and stay.' }),
        offer('film.wedding', 20000, 45000, 'per event', ['Mumbai', 'Roha', 'Alibag'], { occasions: ['Wedding', 'Reception'], factors: 'Crew size, film length, travel and stay.' }),
      ],
      packages: [],
    },
    {
      id: 'rang', name: 'Rang Tara Makeup', mono: 'RT', kind: 'Makeup artist and trainer', base: 'Murud', cover: null,
      intro: 'Bridal makeup in Murud and Alibag, and small online classes.',
      since: 2022, languages: 'Marathi, Hindi', call: true, whatsapp: true,
      availability: 'New online batches start in the first week of each month.',
      updated: '15 December 2026',
      offers: [
        offer('makeup.bridal', 5000, 12000, 'per look', ['Murud', 'Alibag'], { techniques: ['HD'], occasions: ['Wedding', 'Engagement'], delivery: ['At home', 'At venue'], factors: 'Looks, hair styling and travel.' }),
        offer('makeup.training', 8000, 15000, 'per course', ['Murud'], { delivery: ['Remote', 'At studio'], factors: 'Course level, number of sessions and materials.' }),
      ],
      packages: [
        {
          id: 'foundation', title: 'Bridal makeup foundation course', service: 'makeup.training', min: 8000, max: 15000, unit: 'per course', duration: '6 sessions',
          includes: ['Six live sessions', 'Practice feedback', 'Product list'],
          excludes: ['Makeup kit', 'Accredited qualification'],
          details: [['Level', 'Beginner'], ['Syllabus', 'Skin preparation, base, eyes, finishing'], ['Course length', 'Six sessions over three weeks'], ['Format', 'Online, or at the studio in Murud'], ['Materials', 'Students bring their own'], ['Batch size', 'Up to six'], ['Certificate', 'Attendance only. No accreditation claimed']],
          travel: 'Not applicable.', extras: 'One-to-one session.',
          advance: 'Full fee agreed directly with the trainer.', cancellation: 'Move to a later batch with 3 days notice.',
        },
      ],
    },
  ];

  const frame = (name, title, styles, alt, ratio) => ({ src: img(name), title, styles, alt, ratio });
  const projects = [
    {
      id: 'shoreline', creator: 'mira', service: 'photo.wedding', occasion: 'Wedding', kind: 'photos', title: 'Shoreline wedding portraits',
      images: [
        frame('hero-photo', 'Walking the shore', ['Candid'], 'A bride in a red sari and a groom in a cream turban laughing on a beach', 900 / 1125),
        frame('work-shoreline', 'Laughter on the shoreline', ['Candid'], 'A couple laughing together by the sea', 4 / 3),
        frame('work-bangles', 'Green bangles, red silk', ['Candid'], 'Green and gold bangles and a mehendi hand against a red silk sari', 1),
      ],
    },
    {
      id: 'courtyard', creator: 'katha', service: 'film.wedding', occasion: 'Wedding', kind: 'film', title: 'Into the evening light',
      images: [
        frame('hero-film', 'Towards the sea', ['Cinematic'], 'A couple walking through a flower-hung courtyard towards the sea at dusk', 900 / 1125),
        frame('work-pallu', 'Trailing pallu', ['Cinematic'], 'A rust sari pallu trailing across a stone floor in evening light', 4 / 5),
        frame('work-doorway-lamp', 'Lamp-lit courtyard', ['Traditional', 'Cinematic'], 'Marigold and jasmine strings beside a lit brass lamp', 4 / 5),
      ],
    },
    {
      id: 'bridal', creator: 'aabha', service: 'makeup.bridal', occasion: 'Wedding', kind: 'photos', title: 'Jhumka and mogra',
      images: [
        frame('hero-makeup', 'Finishing touches', ['Traditional', 'Natural'], 'Bridal makeup being brushed on, with gold jewellery and a jasmine gajra', 900 / 1125),
        frame('work-jhumka', 'Jhumka and gajra', ['Traditional'], 'A gold jhumka earring beside a jasmine gajra', 1),
        frame('work-eyes', 'Soft copper eyes', ['Natural'], 'Close view of soft copper eye makeup and a gold maang tikka', 4 / 3),
      ],
    },
  ];

  const styles = {
    Candid: 'Unposed moments, photographed as they happen.',
    Traditional: 'Ceremony, dress and ritual shown with care.',
    Cinematic: 'Film-like light, movement and pacing.',
    Natural: 'A light touch that keeps real skin and colour.',
    Documentary: 'The day recorded in order, without direction.',
    Editorial: 'Styled frames with a magazine feel.',
    Minimal: 'Restrained looks and uncluttered frames.',
    Glam: 'Defined eyes, glow and drama.',
    Luxury: 'Polished, richly styled work.',
    Creative: 'Experimental colour and composition.',
  };

  window.FS_DATA = { categories, services, raigadTowns, outsideTowns, nearby, townAliases, creators, projects, styles };
})();
