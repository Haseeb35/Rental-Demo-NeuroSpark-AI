/*
 * Dummy data and an in-browser "backend" for the Driveza demo.
 * Everything here is fictional. State lives in localStorage, so each visitor has a private sandbox
 * that they can reset at any time.
 */
(function () {
  const DAY = 86400000;

  const COMPANIES = [
    { id: 'ipr', name: 'Islamabad Prime Rentals', city: 'Islamabad', owner: 'Ali Khan', ownerPhone: '0300 0000101', status: 'active', policy: 'request', rating: 4.8, reviews: 126, since: '2019', docs: 3 },
    { id: 'rcc', name: 'Rawalpindi City Cars', city: 'Rawalpindi', owner: 'Fatima Raza', ownerPhone: '0300 0000201', status: 'active', policy: 'instant', rating: 4.6, reviews: 84, since: '2021', docs: 3 },
    { id: 'mdc', name: 'Margalla Drive Co.', city: 'Islamabad', owner: 'Omar Farooq', ownerPhone: '0300 0000301', status: 'pending', policy: 'request', rating: 0, reviews: 0, since: '2026', docs: 2 },
    { id: 'lhr', name: 'Lahore Luxury Wheels', city: 'Lahore', owner: 'Ayesha Siddiqui', ownerPhone: '0300 0000401', status: 'pending', policy: 'request', rating: 0, reviews: 0, since: '2026', docs: 1 },
  ];

  const BRANCHES = {
    'Blue Area': { company: 'ipr', city: 'Islamabad', address: 'Jinnah Avenue, Blue Area, Islamabad' },
    'DHA Phase II': { company: 'ipr', city: 'Islamabad', address: 'Main GT Road, DHA Phase II, Islamabad' },
    Saddar: { company: 'rcc', city: 'Rawalpindi', address: 'Bank Road, Saddar, Rawalpindi' },
  };

  const CARS = [
    { id: 'corolla', company: 'ipr', branch: 'Blue Area', reg: 'ICT-AB-2231', make: 'Toyota', model: 'Corolla', variant: 'Altis 1.6', year: 2023, category: 'Sedan', transmission: 'Automatic', fuel: 'Petrol', seats: 5, colour: 'White', hex: '#eef0f2', shape: 'sedan', types: ['self_drive', 'chauffeur'], features: ['Air conditioning', 'Bluetooth', 'Cruise control', 'Reverse camera'], description: 'Comfortable, fuel-efficient sedan for city driving and motorway trips.', daily: 9000, chauffeur: 3000, delivery: 1500, deposit: 30000, km: 200, excess: 25 },
    { id: 'civic', company: 'ipr', branch: 'Blue Area', reg: 'ICT-CD-4410', make: 'Honda', model: 'Civic', variant: 'Oriel', year: 2022, category: 'Sedan', transmission: 'Automatic', fuel: 'Petrol', seats: 5, colour: 'Black', hex: '#1f2329', shape: 'sedan', types: ['self_drive'], features: ['Air conditioning', 'Sunroof', 'Apple CarPlay', 'Push start'], description: 'Sporty, premium sedan with a sunroof. Perfect for business trips.', daily: 11000, chauffeur: 0, delivery: 1500, deposit: 40000, km: 250, excess: 30 },
    { id: 'fortuner', company: 'ipr', branch: 'Blue Area', reg: 'ICT-FT-7788', make: 'Toyota', model: 'Fortuner', variant: 'Sigma 4', year: 2022, category: 'SUV', transmission: 'Automatic', fuel: 'Diesel', seats: 7, colour: 'Grey', hex: '#5f6873', shape: 'suv', types: ['self_drive', 'chauffeur'], features: ['4x4', 'Air conditioning', '7 seats', 'Bluetooth'], description: 'Rugged 4x4 for northern areas trips; recommended with a driver for hill roads.', daily: 22000, chauffeur: 3500, delivery: 2500, deposit: 75000, km: 250, excess: 40 },
    { id: 'alto', company: 'ipr', branch: 'Blue Area', reg: 'ICT-AL-1023', make: 'Suzuki', model: 'Alto', variant: 'VXL AGS', year: 2023, category: 'Hatchback', transmission: 'Automatic', fuel: 'Petrol', seats: 4, colour: 'Red', hex: '#c0392b', shape: 'hatchback', types: ['self_drive'], features: ['Air conditioning', 'Power steering'], description: 'Easy to park and very economical. Ideal for city errands.', daily: 4500, chauffeur: 0, delivery: 1000, deposit: 15000, km: 150, excess: 15 },
    { id: 'yaris', company: 'ipr', branch: 'DHA Phase II', reg: 'ICT-YR-5560', make: 'Toyota', model: 'Yaris', variant: 'ATIV X', year: 2023, category: 'Sedan', transmission: 'Automatic', fuel: 'Petrol', seats: 5, colour: 'Silver', hex: '#b8bec6', shape: 'sedan', types: ['self_drive', 'chauffeur'], features: ['Air conditioning', 'Bluetooth'], description: 'Reliable compact sedan with low running costs.', daily: 7500, chauffeur: 3000, delivery: 0, deposit: 25000, km: 200, excess: 20 },
    { id: 'hiace', company: 'ipr', branch: 'DHA Phase II', reg: 'ICT-HC-9001', make: 'Toyota', model: 'Hiace', variant: 'Grand Cabin', year: 2021, category: 'Van', transmission: 'Manual', fuel: 'Diesel', seats: 14, colour: 'White', hex: '#f4f5f6', shape: 'van', types: ['chauffeur'], features: ['14 seats', 'Roof AC', 'Luggage space'], description: 'For weddings, family trips and airport transfers. Always with a driver.', daily: 16000, chauffeur: 4000, delivery: 0, deposit: 50000, km: 250, excess: 35 },
    { id: 'city', company: 'rcc', branch: 'Saddar', reg: 'RIM-21-3345', make: 'Honda', model: 'City', variant: 'Aspire 1.5', year: 2022, category: 'Sedan', transmission: 'Automatic', fuel: 'Petrol', seats: 5, colour: 'Blue', hex: '#2e86c1', shape: 'sedan', types: ['self_drive'], features: ['Air conditioning', 'Bluetooth', 'Alloy wheels'], description: 'Spacious and comfortable sedan with great fuel economy.', daily: 7000, chauffeur: 0, delivery: 1200, deposit: 25000, km: 200, excess: 20 },
    { id: 'sportage', company: 'rcc', branch: 'Saddar', reg: 'RIM-23-8812', make: 'Kia', model: 'Sportage', variant: 'AWD', year: 2023, category: 'SUV', transmission: 'Automatic', fuel: 'Petrol', seats: 5, colour: 'Maroon', hex: '#7b2431', shape: 'suv', types: ['self_drive', 'chauffeur'], features: ['All-wheel drive', 'Panoramic sunroof', 'Apple CarPlay'], description: 'Modern crossover SUV with a panoramic sunroof.', daily: 16000, chauffeur: 3500, delivery: 2000, deposit: 60000, km: 250, excess: 35 },
    { id: 'cultus', company: 'rcc', branch: 'Saddar', reg: 'RIM-22-1190', make: 'Suzuki', model: 'Cultus', variant: 'VXL', year: 2022, category: 'Hatchback', transmission: 'Manual', fuel: 'Petrol', seats: 5, colour: 'Silver', hex: '#aab1ba', shape: 'hatchback', types: ['self_drive'], features: ['Air conditioning'], description: 'Practical hatchback for everyday use.', daily: 5500, chauffeur: 0, delivery: 1200, deposit: 15000, km: 150, excess: 15 },
  ];

  const DRIVERS = [
    { id: 'bilal', company: 'ipr', name: 'Bilal Ahmed', phone: '0300 0000104', licence: 'LTV + HTV', expires: 'Mar 2028', branch: 'Blue Area' },
    { id: 'imran', company: 'ipr', name: 'Imran Hussain', phone: '0300 0000120', licence: 'LTV', expires: 'Aug 2027', branch: 'Blue Area' },
    { id: 'zahid', company: 'rcc', name: 'Zahid Iqbal', phone: '0300 0000220', licence: 'LTV', expires: 'Jan 2029', branch: 'Saddar' },
  ];

  const CUSTOMERS = [
    { name: 'Sara Ahmed', phone: '0300 0000501', verified: true },
    { name: 'Hamza Qureshi', phone: '0321 4567890', verified: true },
    { name: 'Mehwish Ali', phone: '0333 1112223', verified: false },
    { name: 'Usman Javed', phone: '0345 9876543', verified: true },
  ];

  // ---------- helpers ----------
  const dayStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const at = (daysFromToday, hour = 10) => { const d = dayStart(Date.now()); d.setDate(d.getDate() + daysFromToday); d.setHours(hour, 0, 0, 0); return d.getTime(); };
  const ref = () => 'DRZ-' + Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

  function quote(car, pickup, ret, type, delivery) {
    const days = Math.max(1, Math.ceil((ret - pickup) / DAY));
    const rental = car.daily * days;
    const driver = type === 'chauffeur' ? car.chauffeur * days : 0;
    const deliv = delivery && car.delivery ? car.delivery : 0;
    return { days, rental, driver, delivery: deliv, total: rental + driver + deliv, deposit: car.deposit };
  }

  function seedState() {
    const corolla = CARS[0], fortuner = CARS[2], yaris = CARS[4], civic = CARS[1], city = CARS[6], alto = CARS[3];
    const mk = (o) => {
      const car = CARS.find((c) => c.id === o.car);
      const q = quote(car, o.pickup, o.return, o.type, o.delivery);
      return Object.assign({ id: ref(), created: o.pickup - 3 * DAY, paid: 0, depositHeld: 0, notes: '', delivery: false, driver: null, trip: 'assigned', source: 'marketplace' }, o, { quote: q });
    };
    const bookings = [
      mk({ car: 'civic', customer: 'Hamza Qureshi', phone: '0321 4567890', pickup: at(-9), return: at(-6), type: 'self_drive', status: 'completed', paid: quote(civic, at(-9), at(-6), 'self_drive').total, trip: 'done' }),
      mk({ car: 'alto', customer: 'Mehwish Ali', phone: '0333 1112223', pickup: at(-5), return: at(-3), type: 'self_drive', status: 'completed', paid: quote(alto, at(-5), at(-3), 'self_drive').total, trip: 'done', source: 'walk_in' }),
      mk({ car: 'fortuner', customer: 'Usman Javed', phone: '0345 9876543', pickup: at(-1), return: at(2), type: 'chauffeur', status: 'on_rent', driver: 'imran', paid: quote(fortuner, at(-1), at(2), 'chauffeur').total, depositHeld: fortuner.deposit, trip: 'in_progress' }),
      mk({ car: 'yaris', customer: 'Hamza Qureshi', phone: '0321 4567890', pickup: at(0, 14), return: at(2, 14), type: 'self_drive', status: 'ready', paid: 7500 }),
      mk({ car: 'city', customer: 'Usman Javed', phone: '0345 9876543', pickup: at(1), return: at(4), type: 'self_drive', status: 'confirmed', paid: 0 }),
      mk({ car: 'corolla', customer: 'Mehwish Ali', phone: '0333 1112223', pickup: at(6), return: at(8), type: 'self_drive', status: 'pending', created: Date.now() - 40 * 60000 }),
    ];
    return {
      v: 3,
      user: null, // signed-in customer
      bookings,
      companies: COMPANIES.map((c) => ({ id: c.id, status: c.status })),
      maintenance: [{ car: 'hiace', from: at(9), to: at(11), note: 'Scheduled service' }],
      notes: {
        customer: [],
        business: [{ t: Date.now() - 40 * 60000, text: 'New booking request from Mehwish Ali for Toyota Corolla.', read: false }],
        driver: [{ t: Date.now() - 26 * 3600000, text: 'Trip assigned: Toyota Fortuner with Usman Javed.', read: true }],
        admin: [{ t: Date.now() - 5 * 3600000, text: 'Margalla Drive Co. submitted its verification documents.', read: false }],
      },
    };
  }

  const KEY = 'driveza-demo-state';
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || state.v !== 3) state = seedState();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } };
  save();

  const DB = {
    DAY, COMPANIES, BRANCHES, CARS, DRIVERS, CUSTOMERS, quote, at, dayStart,
    get state() { return state; },
    save,
    reset() { state = seedState(); save(); },
    car: (id) => CARS.find((c) => c.id === id),
    company: (id) => Object.assign({}, COMPANIES.find((c) => c.id === id), state.companies.find((c) => c.id === id)),
    driver: (id) => DRIVERS.find((d) => d.id === id),
    booking: (id) => state.bookings.find((b) => b.id === id),
    notify(role, text) { state.notes[role].unshift({ t: Date.now(), text, read: false }); },
    unread: (role) => state.notes[role].filter((n) => !n.read).length,
    markRead(role) { state.notes[role].forEach((n) => (n.read = true)); save(); },
    // a car is unavailable if an active booking or maintenance overlaps the period
    available(carId, from, to, ignoreId) {
      const busy = state.bookings.some((b) => b.car === carId && b.id !== ignoreId && ['pending', 'confirmed', 'ready', 'on_rent'].includes(b.status) && b.pickup < to && from < b.return);
      const maint = state.maintenance.some((m) => m.car === carId && m.from < to && from < m.to);
      return !busy && !maint;
    },
    createBooking(o) {
      const car = DB.car(o.car);
      const company = DB.company(car.company);
      const q = quote(car, o.pickup, o.return, o.type, o.delivery);
      const freeDriver = o.type === 'chauffeur' ? DRIVERS.find((d) => d.company === car.company && DB.driverFree(d.id, o.pickup, o.return)) : null;
      const b = { id: ref(), car: o.car, customer: o.customer, phone: o.phone, pickup: o.pickup, return: o.return, type: o.type, delivery: !!o.delivery, address: o.address || '', notes: o.notes || '', status: company.policy === 'instant' ? 'confirmed' : 'pending', created: Date.now(), paid: 0, depositHeld: 0, driver: freeDriver ? freeDriver.id : null, trip: 'assigned', source: 'marketplace', quote: q, mine: true };
      state.bookings.unshift(b);
      DB.notify('business', `New ${b.status === 'pending' ? 'booking request' : 'instant booking'} from ${b.customer} for ${car.make} ${car.model}.`);
      if (b.status === 'confirmed') DB.notify('customer', `${company.name} confirmed your booking ${b.id}.`);
      if (b.driver) DB.notify('driver', `Trip assigned: ${car.make} ${car.model} with ${b.customer}.`);
      save();
      return b;
    },
    driverFree(driverId, from, to, ignoreId) {
      return !state.bookings.some((b) => b.driver === driverId && b.id !== ignoreId && ['pending', 'confirmed', 'ready', 'on_rent'].includes(b.status) && b.pickup < to && from < b.return);
    },
    // ledger derived from booking money movements
    ledger(companyId) {
      const entries = [];
      let cash = 0, deposits = 0, advances = 0, income = 0, commission = 0, refunds = 0;
      state.bookings.filter((b) => DB.car(b.car).company === companyId).sort((a, b) => a.pickup - b.pickup).forEach((b) => {
        const car = DB.car(b.car);
        if (b.paid) { entries.push({ t: b.pickup - DAY / 2, text: `Payment for ${b.id}`, dr: '1000 Cash / bank', cr: b.status === 'completed' ? '4000 Rental income' : '2400 Unearned rental income', amount: b.paid }); cash += b.paid; }
        if (b.depositHeld) { entries.push({ t: b.pickup, text: `Security deposit for ${b.id}`, dr: '1000 Cash / bank', cr: '2000 Security deposits held', amount: b.depositHeld }); cash += b.depositHeld; deposits += b.depositHeld; }
        if (b.status === 'completed') { income += b.paid; if (b.source === 'marketplace') { const c = Math.round(b.quote.rental * 0.1); commission += c; entries.push({ t: b.return, text: `Driveza commission on ${b.id} (10%)`, dr: '5300 Platform commission', cr: '2200 Commission payable', amount: c }); } }
        else if (b.paid) advances += b.paid;
        if (b.status === 'cancelled' && b.paid) { refunds += b.paid; advances -= b.paid; }
        void car;
      });
      return { entries: entries.sort((a, b) => b.t - a.t), cash, deposits, advances, income, commission, refunds };
    },
  };
  window.DB = DB;
})();
