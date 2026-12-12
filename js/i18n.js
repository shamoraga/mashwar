// Text and taxonomy for Tamsheya — English + Arabic.
window.I18N = (() => {
  const STR = {
    en: {
      title: 'Tamsheya · Riyadh', brandName: 'Tamsheya', brandSub: 'تمشية · Riyadh', heroWatermark: 'وين نروح؟',
      langBtn: 'ع', langAria: 'التبديل إلى العربية', locAria: 'Change your location', vibesAria: 'Choose a vibe', sortAria: 'Sort',
      locating: 'Locating…', nearYou: 'Near you',
      heroH: "What's the vibe today?", heroSub: 'Popular spots and hidden gems across Riyadh, picked for your mood.',
      savedH: 'Your saved spots', savedSub: 'Places you bookmarked — ready for your next tamsheya.',
      search: 'Search cafés, food, places, districts…',
      sortNear: 'Nearest', sortTop: 'Top picks', any: 'Any', all: 'All',
      filters: 'Filters', openNow: 'Open now', picksH: "Editor's picks", picksSub: 'Hand-picked, with insider tips',
      count: n => `${n.toLocaleString('en')} ${n === 1 ? 'place' : 'places'}`, near: x => ` · near ${x}`, nearMe: ' · near you',
      loadingAll: 'Loading all of Riyadh…', loadFail: 'Showing editor’s picks only — the full directory couldn’t load.',
      empty: 'Nothing matches yet — try removing a filter.', emptySaved: 'No saved places yet — tap the bookmark on any place to keep it here.',
      emptyOpen: 'Nothing with listed hours is open right now for this search.',
      reset: 'Reset filters', resetShort: 'Reset', fineprint: 'Hours, prices and amenities can change — check before you go.',
      attribution: 'Place data © OpenStreetMap contributors', attribution2: 'Overture Maps Foundation', privacyL: 'Privacy', supportL: 'Support', missing: 'Missing a spot? Add it to OpenStreetMap',
      tabExplore: 'Explore', tabSurprise: 'Surprise me', tabSaved: 'Saved',
      locTitle: 'Where are you?', locSub: 'We use this only on your phone to sort places by distance.', useGps: '📍 Use my current location',
      pick: '⭐ Editor’s pick', gem: '💎 Hidden gem', pop: '🔥 Popular', chain: '🔗 Chain', indie: '🌱 Independent',
      branchesN: n => `+${n} branches`, branchesOf: n => `Nearest of ${n} branches`, citywide: 'Citywide', branches: 'Branches citywide',
      m: 'm', km: 'km', driveMin: m => `~${m} min drive`, driveHr: h => `~${h} hr drive`, nearestBranch: 'Nearest branch',
      kDist: 'Distance', kPrice: 'Price', kHours: 'Hours', kTime: 'Best time', anytime: 'Anytime', pp: ' pp', est: 'estimate',
      openUntil: t => `Open · until ${t}`, open24: 'Open 24 hours', closedOpens: t => `Closed · opens ${t}`, closedOpensDay: (d, t) => `Closed · opens ${d} ${t}`, closedToday: 'Closed today',
      openShort: 'Open', closedShort: 'Closed', noHours: 'Hours not listed',
      why: "Why it's great", expect: 'Details', good: 'Good to know', tip: 'Local tip', hoursH: 'Opening hours', surprisePick: '🎲 Your surprise pick',
      gmaps: 'Google Maps', hudhud: 'HudHud', directions: 'Directions', call: 'Call', website: 'Website', instagram: 'Instagram',
      save: 'Save', saved: 'Saved', share: 'Share', close: 'Close', saveAria: n => `Save ${n}`,
      chainNote: 'Many branches — Google shows the ones near you. For HudHud we copy the name so you can paste it in search.',
      noDetails: 'No details recorded for this place yet.', osmSource: 'Details from OpenStreetMap', osmEdit: 'Improve this place', ovSource: 'Listed via Overture Maps', ovEdit: 'Add details on OpenStreetMap',
      priceEstNote: 'Estimated from the type of place',
      fPrice: 'Price', fDist: 'Distance', fType: 'Type', fMust: 'Must have', fSort: 'Sort by', showN: n => `Show ${n.toLocaleString('en')} places`,
      tAll: 'All', tPop: '🔥 Popular & chains', tIndie: '💎 Independent & gems',
      tSaved: 'Saved 🔖', tRemoved: 'Removed from saved', tCopied: 'Link copied', tHudhud: n => `Copied “${n}” — paste it in HudHud search`,
      tGps: '📍 Sorted by distance from you', tNear: x => `📍 Showing places near ${x}`, tNoGeo: 'Location isn’t available on this device',
      tGeoFail: 'Couldn’t get your location — pick a district instead', shareText: (n, b) => `${n} — ${b}. Found on Tamsheya.`,
      dayNames: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], today: 'Today', tomorrow: 'tomorrow', closedDay: 'Closed',
      am: 'AM', pm: 'PM'
    },
    ar: {
      title: 'تمشية · الرياض', brandName: 'تمشية', brandSub: 'Tamsheya · الرياض', heroWatermark: 'Where to?',
      langBtn: 'EN', langAria: 'Switch to English', locAria: 'تغيير موقعك', vibesAria: 'اختر المود', sortAria: 'الترتيب',
      locating: 'جاري تحديد موقعك…', nearYou: 'قريب منك',
      heroH: 'وش المود اليوم؟', heroSub: 'أماكن مشهورة وجواهر مخفية في الرياض، مختارة حسب مزاجك.',
      savedH: 'أماكنك المحفوظة', savedSub: 'الأماكن اللي حفظتها — جاهزة لتمشيتك الجاية.',
      search: 'ابحث عن مقهى، أكل، مكان، أو حي…',
      sortNear: 'الأقرب', sortTop: 'الأفضل', any: 'الكل', all: 'الكل',
      filters: 'الفلاتر', openNow: 'مفتوح الحين', picksH: 'اختياراتنا', picksSub: 'أماكن منتقاة مع نصايح من أهل الديرة',
      count: n => n === 1 ? 'مكان واحد' : n === 2 ? 'مكانان' : n <= 10 ? `${n} أماكن` : `${n.toLocaleString('en')} مكانًا`, near: x => ` · قرب ${x}`, nearMe: ' · قريب منك',
      loadingAll: 'جاري تحميل كل الرياض…', loadFail: 'نعرض اختياراتنا فقط — ما قدرنا نحمّل الدليل الكامل.',
      empty: 'ما فيه نتائج — جرّب تشيل أحد الفلاتر.', emptySaved: 'ما حفظت أي مكان للحين — اضغط علامة الحفظ على أي مكان.',
      emptyOpen: 'ما فيه مكان مفتوح الحين من الأماكن اللي أوقاتها مسجلة.',
      reset: 'إعادة ضبط الفلاتر', resetShort: 'مسح الكل', fineprint: 'الأوقات والأسعار والخدمات ممكن تتغير — تأكد قبل لا تروح.',
      attribution: 'بيانات الأماكن © مساهمو OpenStreetMap', attribution2: 'مؤسسة Overture Maps', privacyL: 'الخصوصية', supportL: 'الدعم', missing: 'فيه مكان ناقص؟ أضفه في OpenStreetMap',
      tabExplore: 'استكشف', tabSurprise: 'فاجئني', tabSaved: 'المحفوظة',
      locTitle: 'وينك؟', locSub: 'نستخدم موقعك على جوالك فقط لترتيب الأماكن حسب المسافة.', useGps: '📍 استخدم موقعي الحالي',
      pick: '⭐ من اختياراتنا', gem: '💎 جوهرة مخفية', pop: '🔥 مشهور', chain: '🔗 سلسلة', indie: '🌱 محلي مستقل',
      branchesN: n => `+${n} فرع`, branchesOf: n => `أقرب فرع من ${n} فروع`, citywide: 'كل المدينة', branches: 'فروع في كل الرياض',
      m: 'م', km: 'كم', driveMin: m => `~${m} دقيقة بالسيارة`, driveHr: h => `~${h} ساعة بالسيارة`, nearestBranch: 'أقرب فرع',
      kDist: 'المسافة', kPrice: 'السعر', kHours: 'الدوام', kTime: 'أفضل وقت', anytime: 'أي وقت', pp: ' للشخص', est: 'تقديري',
      openUntil: t => `مفتوح · حتى ${t}`, open24: 'مفتوح 24 ساعة', closedOpens: t => `مغلق · يفتح ${t}`, closedOpensDay: (d, t) => `مغلق · يفتح ${d} ${t}`, closedToday: 'مغلق اليوم',
      openShort: 'مفتوح', closedShort: 'مغلق', noHours: 'الأوقات غير مسجلة',
      why: 'ليش يستاهل', expect: 'التفاصيل', good: 'معلومة تهمك', tip: 'نصيحة محلية', hoursH: 'أوقات الدوام', surprisePick: '🎲 اختيارك العشوائي',
      gmaps: 'خرائط Google', hudhud: 'هدهد', directions: 'الاتجاهات', call: 'اتصال', website: 'الموقع', instagram: 'إنستقرام',
      save: 'حفظ', saved: 'محفوظ', share: 'مشاركة', close: 'إغلاق', saveAria: n => `احفظ ${n}`,
      chainNote: 'له فروع كثيرة — خرائط Google تعرض الأقرب لك. لهدهد ننسخ الاسم عشان تلصقه في البحث.',
      noDetails: 'ما فيه تفاصيل مسجلة لهذا المكان للحين.', osmSource: 'التفاصيل من OpenStreetMap', osmEdit: 'حسّن بيانات المكان', ovSource: 'مُدرج عبر Overture Maps', ovEdit: 'أضف تفاصيل في OpenStreetMap',
      priceEstNote: 'تقدير حسب نوع المكان',
      fPrice: 'السعر', fDist: 'المسافة', fType: 'النوع', fMust: 'لازم يكون فيه', fSort: 'الترتيب', showN: n => `اعرض ${n.toLocaleString('en')} مكان`,
      tAll: 'الكل', tPop: '🔥 مشهور وسلاسل', tIndie: '💎 محلي وجواهر',
      tSaved: 'تم الحفظ 🔖', tRemoved: 'تمت الإزالة من المحفوظة', tCopied: 'تم نسخ الرابط', tHudhud: n => `تم نسخ «${n}» — الصقه في بحث هدهد`,
      tGps: '📍 مرتبة حسب المسافة منك', tNear: x => `📍 أماكن قرب ${x}`, tNoGeo: 'تحديد الموقع غير متاح على هذا الجهاز',
      tGeoFail: 'ما قدرنا نحدد موقعك — اختر حيّك بدلاً من ذلك', shareText: (n, b) => `${n} — ${b}. لقيته على تمشية.`,
      dayNames: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'], today: 'اليوم', tomorrow: 'بكرة', closedDay: 'مغلق',
      am: 'ص', pm: 'م'
    }
  };

  // Place categories. v = vibes the category belongs to, p = typical spend tier (0 free … 4 luxury)
  const CATS = {
    cafe: { e: '☕', en: 'Café', ar: 'مقهى', v: ['cafes', 'hangout'], p: 2, g: 0 },
    shisha: { e: '💨', en: 'Shisha lounge', ar: 'مقهى شيشة', v: ['hangout'], p: 2, g: 7 },
    restaurant: { e: '🍽️', en: 'Restaurant', ar: 'مطعم', v: ['food'], p: 2, g: 0 },
    fastfood: { e: '🍔', en: 'Fast food', ar: 'وجبات سريعة', v: ['food'], p: 1, g: 1 },
    foodcourt: { e: '🍱', en: 'Food court', ar: 'ساحة طعام', v: ['food', 'hangout', 'family'], p: 1, g: 1 },
    dessert: { e: '🍰', en: 'Desserts', ar: 'حلويات', v: ['desserts', 'hangout'], p: 1, g: 4 },
    icecream: { e: '🍨', en: 'Ice cream', ar: 'آيسكريم', v: ['desserts', 'family', 'hangout'], p: 1, g: 4 },
    juice: { e: '🥤', en: 'Juice bar', ar: 'محل عصيرات', v: ['desserts', 'hangout'], p: 1, g: 2 },
    bakery: { e: '🥐', en: 'Bakery', ar: 'مخبز', v: ['desserts'], p: 1, g: 1 },
    library: { e: '📚', en: 'Library', ar: 'مكتبة عامة', v: ['study'], p: 0, g: 3 },
    cowork: { e: '💻', en: 'Coworking', ar: 'مساحة عمل', v: ['study'], p: 3, g: 3 },
    books: { e: '📖', en: 'Bookshop', ar: 'مكتبة كتب', v: ['study', 'new'], p: 2, g: 3 },
    cinema: { e: '🎬', en: 'Cinema', ar: 'سينما', v: ['fun', 'hangout', 'family'], p: 2, g: 7 },
    theatre: { e: '🎭', en: 'Theatre', ar: 'مسرح', v: ['culture', 'fun'], p: 3, g: 7 },
    gallery: { e: '🎨', en: 'Art gallery', ar: 'معرض فني', v: ['culture', 'new'], p: 0, g: 7 },
    mall: { e: '🛍️', en: 'Mall', ar: 'مول', v: ['hangout', 'family'], p: 0, g: 5 },
    park: { e: '🌳', en: 'Park', ar: 'حديقة', v: ['outdoors', 'family'], p: 0, g: 2 },
    waterpark: { e: '💦', en: 'Water park', ar: 'مدينة مائية', v: ['fun', 'family'], p: 3, g: 6 },
    arcade: { e: '🕹️', en: 'Arcade', ar: 'صالة ألعاب', v: ['fun', 'family', 'hangout'], p: 2, g: 7 },
    bowling: { e: '🎳', en: 'Bowling', ar: 'بولينغ', v: ['fun', 'hangout'], p: 2, g: 7 },
    escape: { e: '🔐', en: 'Escape room', ar: 'غرفة هروب', v: ['fun', 'new'], p: 3, g: 7 },
    trampoline: { e: '🤸', en: 'Trampoline park', ar: 'ترامبولين', v: ['fun', 'family'], p: 2, g: 6 },
    minigolf: { e: '⛳', en: 'Mini golf', ar: 'ميني غولف', v: ['fun', 'family'], p: 2, g: 6 },
    icerink: { e: '⛸️', en: 'Ice & snow', ar: 'تزلج وثلج', v: ['fun', 'family', 'new'], p: 2, g: 3 },
    golf: { e: '🏌️', en: 'Golf', ar: 'غولف', v: ['fun', 'outdoors'], p: 4, g: 2 },
    padel: { e: '🎾', en: 'Padel', ar: 'بادل', v: ['fun', 'hangout'], p: 2, g: 2 },
    tennis: { e: '🎾', en: 'Tennis', ar: 'تنس', v: ['fun'], p: 2, g: 2 },
    karting: { e: '🏎️', en: 'Karting', ar: 'كارتينغ', v: ['fun', 'new'], p: 3, g: 7 },
    climbing: { e: '🧗', en: 'Climbing', ar: 'تسلق', v: ['fun', 'new'], p: 2, g: 6 },
    billiards: { e: '🎱', en: 'Billiards', ar: 'بلياردو', v: ['fun', 'hangout'], p: 1, g: 7 },
    equestrian: { e: '🐎', en: 'Horse riding', ar: 'ركوب الخيل', v: ['new', 'outdoors'], p: 3, g: 5 },
    archery: { e: '🏹', en: 'Archery & shooting', ar: 'رماية', v: ['new', 'fun'], p: 2, g: 5 },
    museum: { e: '🏛️', en: 'Museum', ar: 'متحف', v: ['culture', 'family'], p: 1, g: 5 },
    heritage: { e: '🏺', en: 'Heritage site', ar: 'موقع تراثي', v: ['culture', 'new'], p: 0, g: 5 },
    attraction: { e: '📍', en: 'Attraction', ar: 'معلم سياحي', v: ['culture', 'new'], p: 1, g: 6 },
    viewpoint: { e: '🌄', en: 'Viewpoint', ar: 'إطلالة', v: ['outdoors', 'culture'], p: 0, g: 6 },
    themepark: { e: '🎢', en: 'Theme park', ar: 'مدينة ملاهي', v: ['fun', 'family'], p: 3, g: 4 },
    zoo: { e: '🦒', en: 'Zoo & aquarium', ar: 'حديقة حيوان', v: ['family'], p: 2, g: 2 }
  };

  // Moods. Cafés come first — they are the heart of Riyadh hangouts.
  const VIBES = [
    { id: 'cafes', e: '☕', en: ['Cafés', 'Coffee, every kind', 'Find your next café', 'Specialty roasters, Wi-Fi spots, drive-thrus and late-night coffee.'], ar: ['مقاهي', 'قهوة بكل أنواعها', 'لقّ مقهاك الجاي', 'محامص مختصة، مقاهي فيها واي فاي، درايف ثرو، وقهوة آخر الليل.'] },
    { id: 'hangout', e: '🛋️', en: ['Hang out', 'Chill with friends', 'Somewhere to just chill', 'Cafés, malls, games and spots to catch up with friends.'], ar: ['طلعة مع الربع', 'سواليف ووناسة', 'مكان نرتاح فيه', 'مقاهي، مولات، ألعاب، وأماكن تجتمع فيها مع أصحابك.'] },
    { id: 'late', e: '🌙', en: ['Late night', 'Open past midnight', 'Riyadh after midnight', 'Places with listed hours that stay open past 12 — the city never sleeps.'], ar: ['سهرة', 'يفتح بعد 12 الليل', 'الرياض بعد نص الليل', 'أماكن أوقاتها مسجلة وتفتح بعد 12 — الرياض ما تنام.'] },
    { id: 'study', e: '📚', en: ['Study & work', 'Quiet · Wi-Fi · outlets', 'Find your focus spot', 'Libraries, coworking and cafés with Wi-Fi.'], ar: ['مذاكرة وشغل', 'هدوء · واي فاي · أفياش', 'دوّر مكان تركّز فيه', 'مكتبات، مساحات عمل، ومقاهي فيها واي فاي.'] },
    { id: 'food', e: '🍽️', en: ['Eat', 'By cuisine & price', 'What are you craving?', 'Filter by cuisine and budget — from AlBaik to fine dining.'], ar: ['أكل', 'حسب المطبخ والسعر', 'وش نفسك فيه؟', 'فلتر حسب المطبخ والميزانية — من البيك للمطاعم الفاخرة.'] },
    { id: 'desserts', e: '🍨', en: ['Sweet tooth', 'Desserts · bakeries', 'Something sweet', 'Kunafa, ice cream, bakeries and dessert spots.'], ar: ['حلا', 'حلويات · مخابز', 'نبي شي حلو', 'كنافة، آيسكريم، مخابز، ومحلات حلويات.'] },
    { id: 'fun', e: '🎳', en: ['Fun & games', 'Padel · bowling · more', 'Let’s do something fun', 'Cinemas, bowling, padel, arcades, theme parks and more.'], ar: ['وناسة وألعاب', 'بادل · بولينغ · أكثر', 'خلنا نسوي شي ممتع', 'سينما، بولينغ، بادل، صالات ألعاب، ملاهي وأكثر.'] },
    { id: 'family', e: '👨‍👩‍👧', en: ['Family day', 'Kids · parks · space', 'A day out with the family', 'Parks, malls, museums and spots everyone will enjoy.'], ar: ['طلعة عائلية', 'أطفال · حدائق · مساحة', 'طلعة مع العائلة', 'حدائق ومولات ومتاحف وأماكن تناسب الكل.'] },
    { id: 'outdoors', e: '🌄', en: ['Outdoors', 'Parks · desert · views', 'Get some fresh air', 'Parks, viewpoints, wadis and desert escapes.'], ar: ['في الطبيعة', 'حدائق · صحراء · إطلالات', 'شم هوا', 'حدائق، إطلالات، أودية، وطلعات برية.'] },
    { id: 'culture', e: '🏛️', en: ['Culture', 'Heritage · museums · art', 'Riyadh’s story', 'Museums, heritage sites, galleries and landmarks — great for visitors.'], ar: ['ثقافة وتراث', 'تراث · متاحف · فن', 'حكاية الرياض', 'متاحف، مواقع تراثية، معارض ومعالم — ممتازة للزوار.'] },
    { id: 'new', e: '✨', en: ['Try something new', 'Off the usual path', 'Try something new', 'Escape rooms, karting, art, snow, souqs — break the routine.'], ar: ['جرّب شيء جديد', 'بعيد عن المعتاد', 'جرّب شيء جديد', 'غرف هروب، كارتينغ، فن، ثلج، أسواق قديمة — كسّر الروتين.'] },
    { id: 'all', e: '🧭', en: ['Everything', 'Show me it all', "What's the vibe today?", 'Popular spots and hidden gems across Riyadh.'], ar: ['كل شيء', 'وريني الكل', 'وش المود اليوم؟', 'أماكن مشهورة وجواهر مخفية في الرياض.'] }
  ];

  // Detail tags (from OpenStreetMap or editor research)
  const TAGS = {
    specialty: ['☕', 'Specialty coffee', 'قهوة مختصة'], wifi: ['📶', 'Wi-Fi', 'واي فاي'], outlets: ['🔌', 'Charging ports', 'أفياش للشحن'],
    quiet: ['🤫', 'Quiet', 'هادئ'], outdoor: ['🌤️', 'Outdoor seating', 'جلسات خارجية'], indoorseat: ['🪑', 'Indoor seating', 'جلسات داخلية'],
    ac: ['❄️', 'Air-conditioned', 'مكيّف'], indoor: ['❄️', 'Indoor · A/C', 'داخلي · مكيّف'], drive: ['🚗', 'Drive-thru', 'درايف ثرو'],
    takeaway: ['🥡', 'Takeaway', 'سفري'], delivery: ['🛵', 'Delivery', 'توصيل'], access: ['♿', 'Wheelchair access', 'مهيأ للكراسي المتحركة'],
    veg: ['🥗', 'Vegetarian options', 'خيارات نباتية'], free: ['🎟️', 'Free entry', 'دخول مجاني'], kids: ['🧸', 'Kid-friendly', 'مناسب للأطفال'],
    smoking: ['🚬', 'Smoking area', 'منطقة تدخين'], reserve: ['📅', 'Takes reservations', 'يقبل الحجز'], h24: ['🕛', 'Open 24/7', 'مفتوح 24 ساعة'],
    breakfast: ['🍳', 'Breakfast', 'فطور'], late: ['🌙', 'Open late', 'يفتح لوقت متأخر'], view: ['🌇', 'Great views', 'إطلالة رائعة'],
    parking: ['🅿️', 'Parking', 'مواقف'], heritage: ['🏺', 'Heritage', 'تراثي'], family: ['👨‍👩‍👧', 'Family seating', 'جلسات عائلية'],
    floor: ['🪑', 'Traditional floor seating', 'جلسات أرضية تراثية'], picnic: ['🧺', 'Picnic spots', 'أماكن للكشتة'], offroad: ['🚙', '4x4 recommended', 'يُفضّل دفع رباعي'],
    stars: ['✨', 'Stargazing', 'مراقبة النجوم'], budget: ['💸', 'Budget friendly', 'اقتصادي'], food: ['🍢', 'Food options', 'خيارات أكل'],
    seasonal: ['📅', 'Seasonal', 'موسمي'], art: ['🎨', 'Art & galleries', 'فنون ومعارض']
  };
  // Tags shown first on cards, per mood
  const TAG_PRIORITY = {
    cafes: ['specialty', 'wifi', 'outdoor', 'drive', 'h24', 'late', 'quiet', 'outlets'],
    hangout: ['late', 'outdoor', 'specialty', 'view', 'food', 'h24'], late: ['h24', 'late', 'outdoor', 'drive', 'specialty'],
    study: ['quiet', 'wifi', 'outlets', 'indoor', 'ac', 'free', 'late'], food: ['budget', 'outdoor', 'family', 'delivery', 'drive', 'veg', 'late'],
    desserts: ['takeaway', 'delivery', 'late', 'family'], fun: ['kids', 'indoor', 'late', 'reserve'], family: ['kids', 'family', 'free', 'picnic', 'parking', 'access'],
    outdoors: ['outdoor', 'picnic', 'stars', 'offroad', 'view', 'free'], culture: ['heritage', 'free', 'view', 'indoor', 'art'],
    new: ['art', 'heritage', 'offroad', 'view', 'stars'], all: ['specialty', 'wifi', 'free', 'kids', 'view', 'late', 'heritage', 'outdoor']
  };
  // Must-have filters in the Filters sheet
  const MUST = ['wifi', 'outdoor', 'drive', 'h24', 'access', 'veg', 'kids', 'delivery'];

  // Cuisine groups for the Eat genre row (matched against OSM cuisine values or editor text)
  const CUISINES = [
    ['saudi', 'Saudi & Arabic', 'سعودي وعربي', /saudi|najdi|kabsa|mandi|arab|regional|yemeni|madfoon|mathbi|haneeth/i],
    ['levant', 'Lebanese & Syrian', 'لبناني وسوري', /lebanese|syrian|shawarma|mediterranean|falafel|levant/i],
    ['turkish', 'Turkish', 'تركي', /turkish|kebab|doner/i],
    ['burger', 'Burgers', 'برجر', /burger/i], ['chicken', 'Chicken', 'دجاج', /chicken|broast/i], ['pizza', 'Pizza', 'بيتزا', /pizza/i],
    ['italian', 'Italian', 'إيطالي', /italian|pasta/i], ['indian', 'Indian & Pakistani', 'هندي وباكستاني', /indian|pakistani|biryani|curry/i],
    ['asian', 'Asian', 'آسيوي', /japanese|sushi|chinese|asian|thai|korean|ramen|vietnamese|filipino|indonesian/i],
    ['seafood', 'Seafood', 'مأكولات بحرية', /seafood|fish/i], ['grill', 'Grills & steak', 'مشاوي وستيك', /steak|grill|bbq|barbecue/i],
    ['american', 'American & Mexican', 'أمريكي ومكسيكي', /american|mexican|tex|wings|hot_dog/i],
    ['breakfast', 'Breakfast', 'فطور', /breakfast|foul|fava|pancake/i], ['healthy', 'Healthy', 'صحي', /healthy|salad|vegan|vegetarian|juice/i],
    ['sandwich', 'Sandwiches', 'ساندويتشات', /sandwich|bagel/i], ['international', 'International', 'عالمي', /international|fine|fusion/i]
  ];

  // [key, Arabic, region EN, region AR, lat, lng]
  const DISTRICTS = [
    ['Al Olaya', 'العليا', 'Central', 'وسط', 24.6950, 46.6850], ['Al Malqa', 'الملقا', 'North', 'شمال', 24.8050, 46.6150],
    ['Hittin', 'حطين', 'North-west', 'شمال غرب', 24.7650, 46.6000], ['Al Yasmin', 'الياسمين', 'North', 'شمال', 24.8250, 46.6450],
    ['Al Narjis', 'النرجس', 'North', 'شمال', 24.8400, 46.6700], ['Al Sahafa', 'الصحافة', 'North', 'شمال', 24.8000, 46.6400],
    ['Al Nakheel', 'النخيل', 'North-west', 'شمال غرب', 24.7450, 46.6350], ['Al Sulimaniyah', 'السليمانية', 'Central', 'وسط', 24.7000, 46.7000],
    ['Qurtubah', 'قرطبة', 'East', 'شرق', 24.8150, 46.7400], ['Al Rabwa', 'الربوة', 'East', 'شرق', 24.6900, 46.7600],
    ['Al Malaz', 'الملز', 'Central-east', 'وسط شرق', 24.6650, 46.7300], ['Diriyah', 'الدرعية', 'West', 'غرب', 24.7350, 46.5750],
    ['Downtown (Dirah)', 'وسط البلد (الديرة)', 'Old Riyadh', 'الرياض القديمة', 24.6300, 46.7150], ['Al Suwaidi', 'السويدي', 'South-west', 'جنوب غرب', 24.5900, 46.6700]
  ];

  const PRICE = [
    { v: 0, en: ['Free', 'No cost'], ar: ['مجاني', 'بدون تكلفة'] },
    { v: 1, en: ['$', 'Under 40 SAR'], ar: ['$', 'أقل من 40 ريال'] },
    { v: 2, en: ['$$', '40–100 SAR'], ar: ['$$', '40–100 ريال'] },
    { v: 3, en: ['$$$', '100–250 SAR'], ar: ['$$$', '100–250 ريال'] },
    { v: 4, en: ['$$$$', '250+ SAR'], ar: ['$$$$', '+250 ريال'] }
  ];
  // Typical spend for well-known brands (normalized name → tier). Everything else uses its category's tier.
  const BRAND_PRICE = {
    barns: 1, dunkin: 1, dunkindonuts: 1, timhortons: 1, kudu: 1, albaik: 1, mcdonalds: 1, kfc: 1, burgerking: 1, hardees: 1, herfy: 1,
    shawarmer: 1, maestropizza: 1, pizzahut: 1, dominos: 1, dominospizza: 1, papajohns: 1, subway: 1, baskinrobbins: 1, krispykreme: 1,
    cinnabon: 1, popeyes: 1, littlecaesars: 1, texaschicken: 1, alromansiah: 1, romansiah: 1, saadeddin: 1, sadeddin: 1,
    starbucks: 2, costa: 2, costacoffee: 2, caribou: 2, cariboucoffee: 2, drcafe: 2, halfmillion: 2, brew92: 2, arabica: 2, joethejuice: 2,
    shakeshack: 2, fiveguys: 2, nandos: 2, applebees: 2, burgerboutique: 2, mado: 2, wingstop: 2, chilis: 2, tgifridays: 2,
    cheesecakefactory: 3, pfchangs: 3, texasroadhouse: 3, lusin: 3, nusret: 4, nusretsteakhouse: 4
  };

  return { STR, CATS, VIBES, TAGS, TAG_PRIORITY, MUST, CUISINES, DISTRICTS, PRICE, BRAND_PRICE };
})();
