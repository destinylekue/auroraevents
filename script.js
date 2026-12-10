const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dotsContainer = document.getElementById('dots');

let currentIndex = 0;
let autoPlay;

slides.forEach((_, index) => {
  const dot = document.createElement('button');
  dot.classList.add('dot');
  dot.setAttribute('aria-label', `Go to testimonial ${index + 1}`);
  dot.addEventListener('click', () => {
    showSlide(index);
    restartAutoPlay();
  });
  dotsContainer.appendChild(dot);
});
const dots = document.querySelectorAll('.dot');

function showSlide(index) {
  if (index < 0) index = slides.length - 1;
  if (index >= slides.length) index = 0;

  slides.forEach(slide => slide.classList.remove('active'));
  dots.forEach(dot => dot.classList.remove('active'));

  slides[index].classList.add('active');
  dots[index].classList.add('active');
  currentIndex = index;
}

function nextSlide() {
  showSlide(currentIndex + 1);
}

function prevSlide() {
  showSlide(currentIndex - 1);
}

nextBtn.addEventListener('click', () => {
  nextSlide();
  restartAutoPlay();
});

prevBtn.addEventListener('click', () => {
  prevSlide();
  restartAutoPlay();
});

document.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  if (e.key === 'ArrowRight') nextSlide();
  if (e.key === 'ArrowLeft') prevSlide();
});

function startAutoPlay() {
  autoPlay = setInterval(nextSlide, 6000);
}
function restartAutoPlay() {
  clearInterval(autoPlay);
  startAutoPlay();
}

showSlide(0);
startAutoPlay();


const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});


const filterButtons = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    const filter = button.dataset.filter;
    galleryItems.forEach(item => {
      const match = filter === 'all' || item.dataset.category === filter;
      item.classList.toggle('hide', !match);
    });
  });
});


const packageSelect = document.getElementById('package');

document.querySelectorAll('[data-package]').forEach(button => {
  button.addEventListener('click', () => {
    packageSelect.value = button.dataset.package;
  });
});


const form = document.getElementById('bookingForm');
const formMessage = document.getElementById('formMessage');

document.getElementById('eventDate').min = new Date().toISOString().split('T')[0];

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const requiredFields = form.querySelectorAll('[required]');
  let isValid = true;

  requiredFields.forEach(field => {
    const empty = field.value.trim() === '';
    const badEmail = field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);

    if (empty || badEmail) {
      field.classList.add('error');
      isValid = false;
    } else {
      field.classList.remove('error');
    }
  });

  if (!isValid) {
    formMessage.textContent = 'Please fill in all required fields correctly.';
    formMessage.className = 'form-message fail';
    return;
  }

  const val = id => document.getElementById(id).value.trim();
  const booking = addBooking({
    name: val('name'),
    email: val('email'),
    phone: val('phone'),
    eventDate: val('eventDate'),
    eventType: val('eventType'),
    package: val('package'),
    guests: val('guests'),
    message: val('message')
  });

  formMessage.textContent = `Thank you, ${booking.name}! Your enquiry has been received. `;
  const link = document.createElement('a');
  link.href = 'bookings.html';
  link.textContent = 'View or manage your bookings →';
  link.style.textDecoration = 'underline';
  formMessage.appendChild(link);
  formMessage.className = 'form-message success';
  form.reset();
});


document.getElementById('year').textContent = new Date().getFullYear();
