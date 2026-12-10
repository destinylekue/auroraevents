const STORAGE_KEY = 'auroraBookings';

function getBookings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function addBooking(booking) {
  const bookings = getBookings();
  booking.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  booking.status = 'Pending';
  booking.createdAt = new Date().toISOString();
  bookings.push(booking);
  saveBookings(bookings);
  return booking;
}

function updateBooking(id, changes) {
  const bookings = getBookings().map(b => (b.id === id ? { ...b, ...changes } : b));
  saveBookings(bookings);
}

function deleteBooking(id) {
  saveBookings(getBookings().filter(b => b.id !== id));
}
