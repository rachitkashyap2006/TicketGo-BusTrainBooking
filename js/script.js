/* =========================================================
   TICKETGO - MAIN JAVASCRIPT FILE
   Vanilla JS only. Handles:
   - Theme toggle (dark/light) with localStorage persistence
   - Mobile navigation toggle
   - Search form -> Search results
   - Seat selection logic + dynamic fare calculation
   - Passenger details form validation
   - Payment method selection + fake payment modal
   - PNR generation + ticket confirmation
   - Data passed between pages via localStorage
   ========================================================= */

/* ---------------------------------------------------------
   1. THEME TOGGLE (Dark / Light) - works across all pages
   --------------------------------------------------------- */
function initTheme() {
  const savedTheme = localStorage.getItem('ticketgo_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  const toggleBtn = document.getElementById('themeToggle');
  if (!toggleBtn) return;

  updateThemeIcon(savedTheme, toggleBtn);

  toggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ticketgo_theme', next);
    updateThemeIcon(next, toggleBtn);
  });
}

function updateThemeIcon(theme, btn) {
  btn.innerHTML = theme === 'dark'
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
}

/* ---------------------------------------------------------
   2. MOBILE NAVIGATION TOGGLE
   --------------------------------------------------------- */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Close menu when a link is clicked (mobile UX)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

/* ---------------------------------------------------------
   3. TOAST NOTIFICATION HELPER
   --------------------------------------------------------- */
function showToast(message, type = 'success') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  const icon = type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check';
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> ${message}`;

  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ---------------------------------------------------------
   4. DUMMY DATA - Bus & Train results
   In a real app this would come from an API / database.
   --------------------------------------------------------- */
const TRAVEL_RESULTS = [
  {
    id: 'BUS101', type: 'Bus', operator: 'VRL Travels', code: 'VR',
    rating: 4.3, depart: '21:30', arrive: '06:45', duration: '9h 15m',
    seatsLeft: 18, price: 850, tags: ['AC Sleeper', 'WiFi', 'Charging Point'],
    pickup: 'Majestic Bus Stand', drop: 'Central Bus Terminal'
  },
  {
    id: 'TRN202', type: 'Train', operator: 'Rajdhani Express (12951)', code: 'RJ',
    rating: 4.6, depart: '17:05', arrive: '08:35', duration: '15h 30m',
    seatsLeft: 42, price: 1450, tags: ['AC 2-Tier', 'Pantry Car', 'Bedding'],
    pickup: 'Platform 3', drop: 'Platform 1'
  },
  {
    id: 'BUS103', type: 'Bus', operator: 'SRS Travels', code: 'SR',
    rating: 4.1, depart: '22:15', arrive: '07:00', duration: '8h 45m',
    seatsLeft: 6, price: 999, tags: ['AC Seater', 'Live Tracking'],
    pickup: 'Anand Rao Circle', drop: 'Dadar Bus Depot'
  },
  {
    id: 'TRN204', type: 'Train', operator: 'Duronto Express (12259)', code: 'DR',
    rating: 4.5, depart: '23:40', arrive: '14:10', duration: '14h 30m',
    seatsLeft: 25, price: 1180, tags: ['AC 3-Tier', 'Non Stop'],
    pickup: 'Platform 5', drop: 'Platform 2'
  },
  {
    id: 'BUS105', type: 'Bus', operator: 'Orange Tours & Travels', code: 'OT',
    rating: 4.0, depart: '20:00', arrive: '05:30', duration: '9h 30m',
    seatsLeft: 32, price: 750, tags: ['Non-AC Sleeper', 'Blanket'],
    pickup: 'Shantinagar', drop: 'Borivali'
  },
  {
    id: 'BUS107', type: 'Bus', operator: 'IntrCity SmartBus', code: 'IC',
    rating: 4.7, depart: '23:00', arrive: '08:15', duration: '9h 15m',
    seatsLeft: 4, price: 1100, tags: ['AC Sleeper', 'WiFi', 'CCTV', 'Snacks'],
    pickup: 'Electronic City', drop: 'Kalyani Nagar'
  }
];

/* ---------------------------------------------------------
   5. HOME PAGE - Search Form Handling
   --------------------------------------------------------- */
function initSearchForm() {
  const form = document.getElementById('searchForm');
  if (!form) return;

  // Bus / Train tab toggle (visual selection)
  document.querySelectorAll('.search-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.search-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  // Set minimum date to today
  const dateInput = document.getElementById('journeyDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  // Swap From/To cities
  const swapBtn = document.getElementById('swapBtn');
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      const from = document.getElementById('fromCity');
      const to = document.getElementById('toCity');
      const temp = from.value;
      from.value = to.value;
      to.value = temp;
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const from = document.getElementById('fromCity').value;
    const to = document.getElementById('toCity').value;
    const date = document.getElementById('journeyDate').value;
    const passengers = document.getElementById('passengerCount').value;

    if (!from || !to) {
      showToast('Please select both From and To cities', 'error');
      return;
    }
    if (from === to) {
      showToast('From and To cities cannot be the same', 'error');
      return;
    }

    // Save search criteria to localStorage so search.html can read it
    const searchData = { from, to, date, passengers };
    localStorage.setItem('ticketgo_search', JSON.stringify(searchData));

    window.location.href = 'search.html';
  });
}

/* ---------------------------------------------------------
   6. SEARCH RESULTS PAGE
   --------------------------------------------------------- */
function initSearchResults() {
  const resultsList = document.getElementById('resultsList');
  if (!resultsList) return;

  const searchData = JSON.parse(localStorage.getItem('ticketgo_search')) || {
    from: 'Bengaluru', to: 'Mumbai', date: new Date().toISOString().split('T')[0], passengers: '1'
  };

  // Populate route summary text
  const routeSummary = document.getElementById('routeSummary');
  if (routeSummary) {
    const formattedDate = new Date(searchData.date).toLocaleDateString('en-IN', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
    });
    routeSummary.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${searchData.from}
      <i class="fa-solid fa-arrow-right-long"></i> ${searchData.to}
      &nbsp;|&nbsp; <i class="fa-solid fa-calendar"></i> ${formattedDate}
      &nbsp;|&nbsp; <i class="fa-solid fa-user"></i> ${searchData.passengers} Passenger(s)`;
  }

  let currentResults = [...TRAVEL_RESULTS];

  function renderResults(list) {
    resultsList.innerHTML = '';
    document.getElementById('resultCount').textContent = list.length;

    if (list.length === 0) {
      resultsList.innerHTML = `<div class="travel-card" style="grid-template-columns: 1fr; text-align:center;">
        <p><i class="fa-solid fa-circle-info"></i> No buses/trains found matching your filters.</p>
      </div>`;
      return;
    }

    list.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'travel-card';
      card.style.animationDelay = `${index * 0.07}s`;

      const seatClass = item.seatsLeft <= 8 ? 'low' : '';

      card.innerHTML = `
        <div class="tc-header">
          <div class="tc-operator">
            <div class="tc-logo">${item.code}</div>
            <div>
              <h3>${item.operator}</h3>
              <span><i class="fa-solid ${item.type === 'Bus' ? 'fa-bus' : 'fa-train'}"></i> ${item.type}</span>
            </div>
          </div>
          <div class="tc-rating"><i class="fa-solid fa-star"></i> ${item.rating}</div>
        </div>

        <div>
          <div class="tc-route">
            <div class="tc-time">
              <h4>${item.depart}</h4>
              <span>${searchData.from}</span>
            </div>
            <div class="tc-duration">
              <span>${item.duration}</span>
              <div class="line"></div>
              <span>Direct</span>
            </div>
            <div class="tc-time">
              <h4>${item.arrive}</h4>
              <span>${searchData.to}</span>
            </div>
          </div>
          <div class="tc-tags" style="margin-top:14px;">
            ${item.tags.map(t => `<span>${t}</span>`).join('')}
          </div>
        </div>

        <div class="tc-action">
          <div class="tc-price">
            <h3>&#8377;${item.price}</h3>
            <span>per seat</span>
          </div>
          <div class="tc-seats ${seatClass}">
            <i class="fa-solid fa-chair"></i> ${item.seatsLeft} seats available
          </div>
          <button class="btn btn-primary select-seat-btn" data-id="${item.id}">
            Select Seats <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      `;
      resultsList.appendChild(card);
    });

    // Attach click events for "Select Seats"
    document.querySelectorAll('.select-seat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = TRAVEL_RESULTS.find(r => r.id === btn.dataset.id);
        // Save selected trip + search info for the next pages
        const booking = JSON.parse(localStorage.getItem('ticketgo_booking')) || {};
        booking.trip = item;
        booking.search = searchData;
        localStorage.setItem('ticketgo_booking', JSON.stringify(booking));
        window.location.href = 'seats.html';
      });
    });
  }

  renderResults(currentResults);

  /* ---------- FILTERS ---------- */
  function applyFilters() {
    let filtered = [...TRAVEL_RESULTS];

    // Type filter (Bus / Train)
    const checkedTypes = [...document.querySelectorAll('.filter-type:checked')].map(c => c.value);
    if (checkedTypes.length > 0) {
      filtered = filtered.filter(item => checkedTypes.includes(item.type));
    }

    // Price range filter
    const priceRange = document.getElementById('priceRange');
    if (priceRange) {
      filtered = filtered.filter(item => item.price <= Number(priceRange.value));
    }

    // Sort
    const sortVal = document.getElementById('sortSelect').value;
    if (sortVal === 'price-low') filtered.sort((a, b) => a.price - b.price);
    if (sortVal === 'price-high') filtered.sort((a, b) => b.price - a.price);
    if (sortVal === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    if (sortVal === 'duration') filtered.sort((a, b) => a.duration.localeCompare(b.duration));

    currentResults = filtered;
    renderResults(currentResults);
  }

  document.querySelectorAll('.filter-type, #sortSelect').forEach(el => {
    el.addEventListener('change', applyFilters);
  });

  const priceRange = document.getElementById('priceRange');
  const priceRangeValue = document.getElementById('priceRangeValue');
  if (priceRange) {
    priceRange.addEventListener('input', () => {
      priceRangeValue.textContent = `₹${priceRange.value}`;
      applyFilters();
    });
  }
}

/* ---------------------------------------------------------
   7. SEAT SELECTION PAGE
   --------------------------------------------------------- */
function initSeatSelection() {
  const seatGrid = document.getElementById('seatGrid');
  if (!seatGrid) return;

  const booking = JSON.parse(localStorage.getItem('ticketgo_booking')) || {};
  const trip = booking.trip || TRAVEL_RESULTS[0];
  const search = booking.search || { from: 'Bengaluru', to: 'Mumbai', passengers: '1' };

  // Show trip info
  const tripInfo = document.getElementById('tripInfo');
  if (tripInfo) {
    tripInfo.innerHTML = `
      <strong>${trip.operator}</strong> (${trip.type}) &nbsp;|&nbsp;
      ${search.from} <i class="fa-solid fa-arrow-right-long"></i> ${search.to} &nbsp;|&nbsp;
      Departure: ${trip.depart}
    `;
  }

  const TOTAL_SEATS = 44; // minimum 40 seats requirement satisfied (44 total)
  const PRICE_PER_SEAT = trip.price;
  const maxSelectable = parseInt(search.passengers) || 1;

  // Generate deterministic "occupied" seats based on trip id so it stays consistent
  const occupiedSeats = getOccupiedSeats(trip.id, TOTAL_SEATS);

  let selectedSeats = [];

  // Build seat grid: rows of 4 seats with an aisle gap (2 + aisle + 2)
  const rows = Math.ceil(TOTAL_SEATS / 4);
  let seatNum = 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 4; c++) {
      if (seatNum > TOTAL_SEATS) break;
      const seatId = `S${seatNum}`;
      const seatEl = document.createElement('div');
      seatEl.className = 'seat';
      seatEl.textContent = seatNum;
      seatEl.dataset.seat = seatId;

      // Add aisle spacing visually via margin on 2nd column
      if (c === 1) seatEl.style.marginRight = '14px';

      if (occupiedSeats.includes(seatNum)) {
        seatEl.classList.add('occupied');
        seatEl.title = 'Seat already booked';
      } else {
        seatEl.addEventListener('click', () => toggleSeat(seatEl, seatNum));
      }

      seatGrid.appendChild(seatEl);
      seatNum++;
    }
  }

  function toggleSeat(seatEl, num) {
    if (seatEl.classList.contains('selected')) {
      seatEl.classList.remove('selected');
      selectedSeats = selectedSeats.filter(s => s !== num);
    } else {
      if (selectedSeats.length >= maxSelectable) {
        showToast(`You can select max ${maxSelectable} seat(s) as per passenger count`, 'error');
        return;
      }
      seatEl.classList.add('selected');
      selectedSeats.push(num);
    }
    selectedSeats.sort((a, b) => a - b);
    updateSummary();
  }

  function updateSummary() {
    const chips = document.getElementById('selectedSeatsChips');
    const fareBase = document.getElementById('fareBase');
    const fareTax = document.getElementById('fareTax');
    const fareTotal = document.getElementById('fareTotal');
    const seatCountEl = document.getElementById('seatCount');
    const continueBtn = document.getElementById('continueBtn');

    chips.innerHTML = selectedSeats.length
      ? selectedSeats.map(s => `<span>Seat ${s}</span>`).join('')
      : '<span style="background:var(--border); color:var(--text-muted);">No seats selected</span>';

    const base = selectedSeats.length * PRICE_PER_SEAT;
    const tax = Math.round(base * 0.05); // 5% GST/tax
    const total = base + tax;

    seatCountEl.textContent = selectedSeats.length;
    fareBase.textContent = `₹${base}`;
    fareTax.textContent = `₹${tax}`;
    fareTotal.textContent = `₹${total}`;

    continueBtn.disabled = selectedSeats.length === 0;
  }

  updateSummary();

  // Continue button -> save selected seats and go to passenger details
  document.getElementById('continueBtn').addEventListener('click', () => {
    if (selectedSeats.length === 0) {
      showToast('Please select at least one seat', 'error');
      return;
    }
    const base = selectedSeats.length * PRICE_PER_SEAT;
    const tax = Math.round(base * 0.05);
    const total = base + tax;

    booking.selectedSeats = selectedSeats;
    booking.fare = { base, tax, total, perSeat: PRICE_PER_SEAT };
    localStorage.setItem('ticketgo_booking', JSON.stringify(booking));
    window.location.href = 'passenger.html';
  });
}

// Helper: generates a consistent pseudo-random list of occupied seat numbers
function getOccupiedSeats(tripId, totalSeats) {
  let seed = 0;
  for (let i = 0; i < tripId.length; i++) seed += tripId.charCodeAt(i);

  const occupied = [];
  let s = seed;
  const count = Math.floor(totalSeats * 0.25); // ~25% seats occupied
  for (let i = 0; i < count; i++) {
    s = (s * 9301 + 49297) % 233280;
    const seatNo = (Math.floor((s / 233280) * totalSeats) + 1);
    if (!occupied.includes(seatNo)) occupied.push(seatNo);
  }
  return occupied;
}

/* ---------------------------------------------------------
   8. PASSENGER DETAILS PAGE + VALIDATION
   --------------------------------------------------------- */
function initPassengerForm() {
  const form = document.getElementById('passengerForm');
  if (!form) return;

  const booking = JSON.parse(localStorage.getItem('ticketgo_booking')) || {};
  const seats = booking.selectedSeats || [1];
  const container = document.getElementById('passengerFields');

  // Dynamically generate a form block per selected seat
  seats.forEach((seatNum, index) => {
    const block = document.createElement('div');
    block.className = 'passenger-block';
    block.innerHTML = `
      <h4><i class="fa-solid fa-user"></i> Passenger ${index + 1} - Seat ${seatNum}</h4>
      <div class="form-grid">
        <div class="field">
          <label>Full Name</label>
          <input type="text" name="name_${index}" placeholder="Enter full name" required>
          <span class="error-msg"></span>
        </div>
        <div class="field">
          <label>Age</label>
          <input type="number" name="age_${index}" placeholder="Enter age" min="1" max="120" required>
          <span class="error-msg"></span>
        </div>
        <div class="field">
          <label>Gender</label>
          <select name="gender_${index}" required>
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <span class="error-msg"></span>
        </div>
        <div class="field">
          <label>Seat Number</label>
          <input type="text" value="Seat ${seatNum}" disabled>
        </div>
      </div>
    `;
    container.appendChild(block);
  });

  // Validation helpers
  function setError(input, message) {
    input.classList.toggle('invalid', !!message);
    const errEl = input.parentElement.querySelector('.error-msg');
    if (errEl) errEl.textContent = message;
  }

  function validateField(input) {
    const value = input.value.trim();
    const name = input.name;

    if (input.hasAttribute('required') && !value) {
      setError(input, 'This field is required');
      return false;
    }

    if (name.startsWith('age_')) {
      const age = Number(value);
      if (isNaN(age) || age < 1 || age > 120) {
        setError(input, 'Enter a valid age (1-120)');
        return false;
      }
    }

    if (name === 'mobile') {
      if (!/^[6-9]\d{9}$/.test(value)) {
        setError(input, 'Enter a valid 10-digit mobile number');
        return false;
      }
    }

    if (name === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setError(input, 'Enter a valid email address');
        return false;
      }
    }

    setError(input, '');
    return true;
  }

  // Live validation on blur
  form.addEventListener('blur', (e) => {
    if (e.target.matches('input, select')) validateField(e.target);
  }, true);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
      if (!validateField(input)) valid = false;
    });

    if (!valid) {
      showToast('Please fix the highlighted errors', 'error');
      return;
    }

    // Collect passenger data
    const passengers = seats.map((seatNum, index) => ({
      seat: seatNum,
      name: form[`name_${index}`].value.trim(),
      age: form[`age_${index}`].value,
      gender: form[`gender_${index}`].value
    }));

    const contact = {
      mobile: form['mobile'].value.trim(),
      email: form['email'].value.trim()
    };

    booking.passengers = passengers;
    booking.contact = contact;
    localStorage.setItem('ticketgo_booking', JSON.stringify(booking));
    window.location.href = 'payment.html';
  });
}

/* ---------------------------------------------------------
   9. PAYMENT PAGE
   --------------------------------------------------------- */
function initPaymentPage() {
  const methodsContainer = document.getElementById('paymentMethods');
  if (!methodsContainer) return;

  const booking = JSON.parse(localStorage.getItem('ticketgo_booking')) || {};
  const trip = booking.trip || TRAVEL_RESULTS[0];
  const fare = booking.fare || { base: 850, tax: 43, total: 893, perSeat: 850 };
  const search = booking.search || { from: 'Bengaluru', to: 'Mumbai' };
  const seats = booking.selectedSeats || [1];

  // Fill booking summary
  document.getElementById('summaryRoute').textContent = `${search.from} → ${search.to}`;
  document.getElementById('summaryOperator').textContent = `${trip.operator} (${trip.type})`;
  document.getElementById('summarySeats').textContent = seats.join(', ');
  document.getElementById('summaryBase').textContent = `₹${fare.base}`;
  document.getElementById('summaryTax').textContent = `₹${fare.tax}`;
  document.getElementById('summaryTotal').textContent = `₹${fare.total}`;

  // Payment method selection
  const methods = document.querySelectorAll('.payment-method');
  const extras = document.querySelectorAll('.payment-form-extra');
  let selectedMethod = 'upi';

  methods.forEach(method => {
    method.addEventListener('click', () => {
      methods.forEach(m => m.classList.remove('active'));
      method.classList.add('active');
      selectedMethod = method.dataset.method;

      extras.forEach(extra => extra.classList.remove('active'));
      const target = document.getElementById(`extra-${selectedMethod}`);
      if (target) target.classList.add('active');
    });
  });

  // Pay button -> validate basic inputs -> show success modal
  document.getElementById('payBtn').addEventListener('click', () => {
    if (selectedMethod === 'upi') {
      const upiId = document.getElementById('upiId');
      if (!upiId.value.trim() || !upiId.value.includes('@')) {
        showToast('Enter a valid UPI ID (e.g. name@bank)', 'error');
        upiId.focus();
        return;
      }
    }

    if (selectedMethod === 'card') {
      const cardNum = document.getElementById('cardNumber');
      const cardName = document.getElementById('cardName');
      const cardExpiry = document.getElementById('cardExpiry');
      const cardCvv = document.getElementById('cardCvv');

      if (cardNum.value.replace(/\s/g, '').length !== 16) {
        showToast('Enter a valid 16-digit card number', 'error'); cardNum.focus(); return;
      }
      if (!cardName.value.trim()) {
        showToast('Enter the name on card', 'error'); cardName.focus(); return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.value)) {
        showToast('Enter expiry as MM/YY', 'error'); cardExpiry.focus(); return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.value)) {
        showToast('Enter a valid CVV', 'error'); cardCvv.focus(); return;
      }
    }

    if (selectedMethod === 'netbanking') {
      const bank = document.getElementById('bankSelect');
      if (!bank.value) {
        showToast('Please select your bank', 'error'); bank.focus(); return;
      }
    }

    if (selectedMethod === 'debit') {
      const cardNum = document.getElementById('debitCardNumber');
      if (cardNum.value.replace(/\s/g, '').length !== 16) {
        showToast('Enter a valid 16-digit debit card number', 'error'); cardNum.focus(); return;
      }
    }

    // Simulate processing delay then show success modal
    const payBtn = document.getElementById('payBtn');
    payBtn.disabled = true;
    payBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Payment...';

    setTimeout(() => {
      // Generate PNR and finalize booking
      booking.pnr = generatePNR();
      booking.paymentMethod = selectedMethod;
      booking.bookingDate = new Date().toISOString();
      localStorage.setItem('ticketgo_booking', JSON.stringify(booking));

      document.getElementById('successModal').classList.add('show');
      payBtn.disabled = false;
      payBtn.innerHTML = `<i class="fa-solid fa-lock"></i> Pay ₹${fare.total}`;
    }, 1500);
  });

  // Modal "View Ticket" button
  const viewTicketBtn = document.getElementById('viewTicketBtn');
  if (viewTicketBtn) {
    viewTicketBtn.addEventListener('click', () => {
      window.location.href = 'confirmation.html';
    });
  }
}

/* ---------------------------------------------------------
   10. PNR GENERATOR
   --------------------------------------------------------- */
function generatePNR() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let pnr = '';
  for (let i = 0; i < 10; i++) {
    pnr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pnr;
}

/* ---------------------------------------------------------
   11. TICKET CONFIRMATION PAGE
   --------------------------------------------------------- */
function initConfirmationPage() {
  const ticketContainer = document.getElementById('ticketContainer');
  if (!ticketContainer) return;

  const booking = JSON.parse(localStorage.getItem('ticketgo_booking'));

  if (!booking || !booking.pnr) {
    ticketContainer.innerHTML = `
      <div class="form-card" style="text-align:center;">
        <h2><i class="fa-solid fa-circle-exclamation"></i> No Booking Found</h2>
        <p class="sub">It looks like you haven't completed a booking yet.</p>
        <a href="index.html" class="btn btn-primary">Book a Ticket</a>
      </div>`;
    return;
  }

  const { trip, search, selectedSeats, passengers, fare, contact, pnr, bookingDate, paymentMethod } = booking;

  const journeyDate = new Date(search.date).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  const bookedOn = new Date(bookingDate).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const paymentLabel = {
    upi: 'UPI', card: 'Credit Card', debit: 'Debit Card', netbanking: 'Net Banking'
  }[paymentMethod] || 'Online';

  ticketContainer.innerHTML = `
    <div class="ticket" id="ticketPrintArea">
      <div class="ticket-header">
        <h2><i class="fa-solid fa-circle-check"></i> Booking Confirmed</h2>
        <div class="ticket-pnr">
          <small>PNR NUMBER</small>
          <strong>${pnr}</strong>
        </div>
      </div>
      <div class="ticket-body">
        <div class="ticket-route">
          <div class="city">
            <h3>${search.from}</h3>
            <span>Departure: ${trip.depart}</span>
          </div>
          <div class="arrow"><i class="fa-solid fa-arrow-right-long"></i></div>
          <div class="city" style="text-align:right;">
            <h3>${search.to}</h3>
            <span>Arrival: ${trip.arrive}</span>
          </div>
        </div>

        <div class="ticket-grid">
          <div><span>Operator</span><strong>${trip.operator}</strong></div>
          <div><span>Travel Type</span><strong>${trip.type}</strong></div>
          <div><span>Journey Date</span><strong>${journeyDate}</strong></div>
          <div><span>Duration</span><strong>${trip.duration}</strong></div>
          <div><span>Seat Numbers</span><strong>${selectedSeats.join(', ')}</strong></div>
          <div><span>Boarding Point</span><strong>${trip.pickup}</strong></div>
          <div><span>Dropping Point</span><strong>${trip.drop}</strong></div>
          <div><span>Booked On</span><strong>${bookedOn}</strong></div>
        </div>

        <h3 style="margin-bottom:12px;"><i class="fa-solid fa-users"></i> Passenger Details</h3>
        <table class="passenger-table">
          <thead>
            <tr><th>#</th><th>Name</th><th>Age</th><th>Gender</th><th>Seat No.</th></tr>
          </thead>
          <tbody>
            ${passengers.map((p, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${p.name}</td>
                <td>${p.age}</td>
                <td>${p.gender}</td>
                <td>${p.seat}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="ticket-grid" style="border-bottom:none;">
          <div><span>Contact Mobile</span><strong>${contact.mobile}</strong></div>
          <div><span>Contact Email</span><strong>${contact.email}</strong></div>
          <div><span>Payment Method</span><strong>${paymentLabel}</strong></div>
          <div><span>Payment Status</span><strong style="color:var(--success);">Paid Successfully</strong></div>
        </div>

        <div class="ticket-total">
          <span>Total Fare Paid</span>
          <span>₹${fare.total}</span>
        </div>

        <div class="barcode">| || ||| | |||| || | ||| ${pnr} | ||| || |</div>
      </div>
    </div>

    <div class="ticket-actions">
      <button class="btn btn-primary" id="downloadBtn"><i class="fa-solid fa-download"></i> Download Ticket</button>
      <button class="btn btn-outline" id="printBtn"><i class="fa-solid fa-print"></i> Print Ticket</button>
      <a href="index.html" class="btn btn-outline"><i class="fa-solid fa-house"></i> Book Another</a>
    </div>
  `;

  // Print ticket
  document.getElementById('printBtn').addEventListener('click', () => {
    window.print();
  });

  // "Download" ticket -> generates a downloadable HTML file of the ticket
  document.getElementById('downloadBtn').addEventListener('click', () => {
    const ticketHTML = `
      <html>
        <head>
          <title>TicketGo - ${pnr}</title>
          <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
          <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;800&display=swap" rel="stylesheet">
          <style>${document.querySelector('link[href="css/style.css"]') ? '' : ''}</style>
          <link rel="stylesheet" href="css/style.css">
        </head>
        <body style="padding:30px;">
          ${ticketContainer.querySelector('.ticket').outerHTML}
        </body>
      </html>
    `;
    const blob = new Blob([ticketHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TicketGo_${pnr}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Ticket downloaded successfully!');
  });
}

/* ---------------------------------------------------------
   12. INIT EVERYTHING ON PAGE LOAD
   --------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileNav();
  initSearchForm();
  initSearchResults();
  initSeatSelection();
  initPassengerForm();
  initPaymentPage();
  initConfirmationPage();
});
