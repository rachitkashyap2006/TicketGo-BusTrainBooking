# TicketGo - Bus & Train Ticket Booking System

A complete, frontend-only **Bus & Train Ticket Booking System** built using **HTML5, CSS3 (Plain CSS), and Vanilla JavaScript**. Designed with a modern, premium UI inspired by RedBus, IRCTC, MakeMyTrip, and AbhiBus.

## 🚀 Features

- **Home Page** – Modern navbar, hero banner, glassmorphism search form (From/To city, date, passengers)
- **Search Results Page** – Bus/Train cards with timings, duration, seats, price, filters & sorting
- **Seat Selection Page** – Interactive 44-seat layout, occupied/selected states, live fare calculation
- **Passenger Details Page** – Dynamic forms per passenger with full JS validation
- **Payment Page** – UPI / Credit Card / Debit Card / Net Banking + fake success modal
- **Ticket Confirmation Page** – Random PNR, full itinerary, passenger table, download & print

## 🎨 Design

- Pure CSS3 with **CSS Variables** for theming
- **Dark / Light theme toggle** (persisted via localStorage)
- Flexbox & CSS Grid layouts
- Glassmorphism cards, gradients, smooth transitions & hover effects
- Fully **responsive / mobile-first**
- Font Awesome icons + Google Fonts (Poppins)

## ⚙️ JavaScript Highlights

- Vanilla JS only — no frameworks/libraries
- Booking data passed between pages via `localStorage`
- Dynamic seat map generation + fare calculation
- Form validation (name, age, gender, mobile, email, card details)
- Random PNR generator
- Fake payment success flow with modal
- Theme toggle & mobile nav toggle

## 📁 Folder Structure

```
project/
├── index.html          # Home page
├── search.html         # Search results page
├── seats.html          # Seat selection page
├── passenger.html      # Passenger details page
├── payment.html        # Payment page
├── confirmation.html   # Ticket confirmation page
├── css/
│   └── style.css       # All styles (theme variables, layouts, components)
├── js/
│   └── script.js        # All JavaScript logic
├── assets/
│   ├── images/
│   └── icons/
└── README.md
```

## ▶️ How to Run

1. Download / clone the project folder.
2. Open `index.html` in any modern web browser (Chrome, Edge, Firefox).
3. No build steps, servers, or installations required — it's 100% static.

## 🧭 User Flow

1. **Home** → Enter From, To, Date, Passengers → Search
2. **Search Results** → Filter/sort buses & trains → Select Seats
3. **Seat Selection** → Pick seats (matches passenger count) → Continue
4. **Passenger Details** → Fill traveller & contact info → Proceed to Payment
5. **Payment** → Choose method → Pay Now → Success Modal → View Ticket
6. **Confirmation** → View PNR, itinerary & passengers → Download / Print

## 📝 Notes

- All data (bus/train listings, seat occupancy, pricing) is **dummy/static data** defined in `script.js`.
- Payment is **simulated** — no real transactions occur.
- "Download Ticket" generates a standalone HTML file of the ticket for offline viewing.

---
Built with ❤️ using HTML, CSS & JavaScript only.
