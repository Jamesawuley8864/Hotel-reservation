// Simple front-end booking demo using localStorage
// No real backend. Meant for learning / demo as a new software engineer.

const rooms = [
  { id: 'r1', name: 'Standard Room', capacity: 2, price: 40, color: '#2d6a4f' },
  { id: 'r2', name: 'Deluxe Room', capacity: 3, price: 60, color: '#095caa' },
  { id: 'r3', name: 'Family Suite', capacity: 4, price: 90, color: '#7b2cbf' }
];

const roomsList = document.getElementById('roomsList');
const searchBtn = document.getElementById('searchBtn');
const checkInInput = document.getElementById('checkIn');
const checkOutInput = document.getElementById('checkOut');
const guestsInput = document.getElementById('guests');
const searchMsg = document.getElementById('searchMsg');

const bookingSection = document.getElementById('bookingSection');
const bookingForm = document.getElementById('bookingForm');
const selectedRoomInfo = document.getElementById('selectedRoomInfo');
const priceSummary = document.getElementById('priceSummary');

const bCheckIn = document.getElementById('bCheckIn');
const bCheckOut = document.getElementById('bCheckOut');
const bGuests = document.getElementById('bGuests');
const backBtn = document.getElementById('backBtn');

const confirmSection = document.getElementById('confirmSection');
const confirmMsg = document.getElementById('confirmMsg');
const newBooking = document.getElementById('newBooking');

let selectedRoom = null;

// Render rooms (initial)
function renderRooms(list) {
  roomsList.innerHTML = '';
  list.forEach(room => {
    const div = document.createElement('div');
    div.className = 'room';
    div.innerHTML = `
      <div class="thumb" style="background:${room.color}">${room.name}</div>
      <div class="room-body">
        <div class="price">$${room.price} / night</div>
        <div class="room-meta">Capacity: ${room.capacity} guests</div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn bookBtn" data-id="${room.id}">Book</button>
          <button class="btn alt viewBtn" data-id="${room.id}">View</button>
        </div>
      </div>
    `;
    roomsList.appendChild(div);
  });

  // bind buttons
  document.querySelectorAll('.bookBtn').forEach(b => {
    b.addEventListener('click', () => openBooking(b.dataset.id));
  });
  document.querySelectorAll('.viewBtn').forEach(b => {
    b.addEventListener('click', () => alertRoom(b.dataset.id));
  });
}

function alertRoom(id){
  const r = rooms.find(x=>x.id===id);
  alert(`${r.name}\nCapacity: ${r.capacity}\nPrice: $${r.price} / night`);
}

// Simple date diff in days
function dateDiffDays(a,b){
  const da = new Date(a), db = new Date(b);
  if (isNaN(da) || isNaN(db)) return 0;
  const diff = Math.ceil((db - da) / (1000*60*60*24));
  return diff;
}

function validateSearch(){
  const inD = checkInInput.value;
  const outD = checkOutInput.value;
  if(!inD || !outD) {
    searchMsg.textContent = 'Please choose check-in and check-out dates.';
    return false;
  }
  if(new Date(outD) <= new Date(inD)){
    searchMsg.textContent = 'Check-out must be after check-in.';
    return false;
  }
  searchMsg.textContent = '';
  return true;
}

// Search handler: filters by guest capacity and checks date validity
searchBtn.addEventListener('click', ()=>{
  if(!validateSearch()) return;
  const guests = parseInt(guestsInput.value,10);
  // For demo: simply filter rooms by capacity
  const results = rooms.filter(r => r.capacity >= guests);
  if(results.length === 0){
    searchMsg.textContent = 'No rooms fit the number of guests. Try fewer guests.';
  } else {
    searchMsg.textContent = `Found ${results.length} room(s). Click Book to start.`;
  }
  renderRooms(results);
});

// Open booking with room id
function openBooking(id){
  selectedRoom = rooms.find(r=>r.id===id);
  if(!selectedRoom) return;
  bookingSection.classList.remove('hidden');
  confirmSection.classList.add('hidden');
  // fill booking fields and info
  selectedRoomInfo.innerHTML = `<strong>${selectedRoom.name}</strong> — $${selectedRoom.price}/night`;
  bCheckIn.value = checkInInput.value || '';
  bCheckOut.value = checkOutInput.value || '';
  bGuests.value = guestsInput.value || selectedRoom.capacity;
  updatePriceSummary();
  // scroll into view
  bookingSection.scrollIntoView({behavior:'smooth'});
}

function updatePriceSummary(){
  const inD = bCheckIn.value;
  const outD = bCheckOut.value;
  if(!inD || !outD || new Date(outD) <= new Date(inD)){
    priceSummary.textContent = 'Choose valid check-in and check-out dates to see price.';
    return;
  }
  const nights = dateDiffDays(inD, outD);
  const base = selectedRoom.price * nights;
  priceSummary.textContent = `Nights: ${nights} • Total: $${base} (no taxes in demo)`;
}

// Price update on date change
[bCheckIn, bCheckOut].forEach(el => el.addEventListener('change', updatePriceSummary));

// Back button hides booking
backBtn.addEventListener('click', ()=>{
  bookingSection.classList.add('hidden');
});

// Booking submit - mock payment then save to localStorage
bookingForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  // basic validation
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const inD = bCheckIn.value;
  const outD = bCheckOut.value;
  if(!name || !email || !inD || !outD || new Date(outD) <= new Date(inD)){
    alert('Please fill valid details and dates.');
    return;
  }
  const nights = dateDiffDays(inD,outD);
  const total = selectedRoom.price * nights;

  // Mock payment step (simple confirm)
  const pay = confirm(`Pay $${total} now? (Demo payment)`);
  if(!pay) return;

  // Save booking to localStorage (demo of "backend")
  const bookings = JSON.parse(localStorage.getItem('bookings')||'[]');
  const booking = {
    id: 'bk_' + Date.now(),
    roomId: selectedRoom.id,
    roomName: selectedRoom.name,
    name, email,
    checkIn: inD, checkOut: outD,
    guests: document.getElementById('bGuests').value,
    total
  };
  bookings.push(booking);
  localStorage.setItem('bookings', JSON.stringify(bookings));

  // Show confirmation
  bookingSection.classList.add('hidden');
  confirmSection.classList.remove('hidden');
  confirmMsg.innerHTML = `
    <p>Thanks <strong>${name}</strong>. Your booking ID: <strong>${booking.id}</strong></p>
    <p>Room: ${booking.roomName} • ${booking.checkIn} → ${booking.checkOut}</p>
    <p>Total paid (demo): $${booking.total}</p>
  `;
  confirmSection.scrollIntoView({behavior:'smooth'});
});

// Make another booking
newBooking.addEventListener('click', ()=>{
  confirmSection.classList.add('hidden');
  bookingSection.classList.add('hidden');
  // reset search area and show all rooms
  checkInInput.value=''; checkOutInput.value=''; guestsInput.value='2';
  searchMsg.textContent='';
  renderRooms(rooms);
  window.scrollTo({top:0, behavior:'smooth'});
});

// initial render
renderRooms(rooms);