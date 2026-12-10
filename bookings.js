const list = document.getElementById("bookingsList");
const emptyState = document.getElementById("emptyState");
const filterButtons = document.querySelectorAll("#statusFilters .filter-btn");
let currentFilter = "all";

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function formatDate(dateString) {
  if (!dateString) return "No date set";
  return new Date(dateString + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function isPast(dateString) {
  const today = new Date().toISOString().split("T")[0];
  return dateString < today;
}

function renderBookings() {
  let bookings = getBookings().sort((a, b) =>
    a.eventDate.localeCompare(b.eventDate),
  );

  if (currentFilter === "upcoming") {
    bookings = bookings.filter(
      (b) => b.status !== "Cancelled" && !isPast(b.eventDate),
    );
  } else if (currentFilter === "Cancelled") {
    bookings = bookings.filter((b) => b.status === "Cancelled");
  }

  emptyState.style.display = bookings.length ? "none" : "block";
  emptyState.querySelector("h3").textContent = getBookings().length
    ? "No bookings match this filter"
    : "No bookings yet";

  list.innerHTML = bookings
    .map((b) => {
      const cancelled = b.status === "Cancelled";
      const status = cancelled
        ? "Cancelled"
        : isPast(b.eventDate)
          ? "Completed"
          : b.status;

      const actions = cancelled
        ? `<button class="btn btn-outline-dark" data-action="restore" data-id="${b.id}">Rebook</button>
         <button class="btn btn-danger" data-action="delete" data-id="${b.id}">Remove</button>`
        : `<button class="btn btn-outline-dark" data-action="edit" data-id="${b.id}">Edit</button>
         <button class="btn btn-danger" data-action="cancel" data-id="${b.id}">Cancel Booking</button>`;

      return `
      <article class="booking-card ${cancelled ? "is-cancelled" : ""}">
        <div class="booking-head">
          <div>
            <h3>${escapeHTML(b.eventType)}</h3>
            <p class="booking-date">📅 ${formatDate(b.eventDate)}</p>
          </div>
          <span class="status status-${status.toLowerCase()}">${status}</span>
        </div>
        <ul class="booking-details">
          <li><strong>Package:</strong> ${escapeHTML(b.package) || "Not sure yet"}</li>
          <li><strong>Guests:</strong> ${escapeHTML(b.guests) || "—"}</li>
          <li><strong>Name:</strong> ${escapeHTML(b.name)}</li>
          <li><strong>Email:</strong> ${escapeHTML(b.email)}</li>
          ${b.phone ? `<li><strong>Phone:</strong> ${escapeHTML(b.phone)}</li>` : ""}
        </ul>
        ${b.message ? `<p class="booking-notes">"${escapeHTML(b.message)}"</p>` : ""}
        <div class="booking-actions">${actions}</div>
      </article>`;
    })
    .join("");
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderBookings();
  });
});

list.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;

  switch (button.dataset.action) {
    case "edit":
      openEditModal(id);
      break;
    case "cancel":
      if (confirm("Are you sure you want to cancel this booking?")) {
        updateBooking(id, { status: "Cancelled" });
        showToast("Booking cancelled");
        renderBookings();
      }
      break;
    case "restore":
      updateBooking(id, { status: "Pending" });
      showToast("Booking restored");
      renderBookings();
      break;
    case "delete":
      if (confirm("Remove this booking from your list permanently?")) {
        deleteBooking(id);
        showToast("Booking removed");
        renderBookings();
      }
      break;
  }
});

const modal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");
const editMessageBox = document.getElementById("editMessageBox");
let editingId = null;

const fieldMap = {
  name: "editName",
  email: "editEmail",
  phone: "editPhone",
  eventDate: "editDate",
  eventType: "editType",
  package: "editPackage",
  guests: "editGuests",
  message: "editMessage",
};

function openEditModal(id) {
  const booking = getBookings().find((b) => b.id === id);
  if (!booking) return;
  editingId = id;

  for (const [field, inputId] of Object.entries(fieldMap)) {
    document.getElementById(inputId).value = booking[field] || "";
  }
  document.getElementById("editDate").min = new Date()
    .toISOString()
    .split("T")[0];
  editMessageBox.textContent = "";
  editForm
    .querySelectorAll(".error")
    .forEach((el) => el.classList.remove("error"));

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("editName").focus();
}

function closeEditModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  editingId = null;
}

document.getElementById("closeModal").addEventListener("click", closeEditModal);
document.getElementById("cancelEdit").addEventListener("click", closeEditModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeEditModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeEditModal();
});

editForm.addEventListener("submit", (e) => {
  e.preventDefault();

  let isValid = true;
  editForm.querySelectorAll("[required]").forEach((field) => {
    const empty = field.value.trim() === "";
    const badEmail =
      field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
    field.classList.toggle("error", empty || badEmail);
    if (empty || badEmail) isValid = false;
  });

  if (!isValid) {
    editMessageBox.textContent =
      "Please fill in all required fields correctly.";
    editMessageBox.className = "form-message fail";
    return;
  }

  const changes = {};
  for (const [field, inputId] of Object.entries(fieldMap)) {
    changes[field] = document.getElementById(inputId).value.trim();
  }
  updateBooking(editingId, changes);

  closeEditModal();
  showToast("Booking updated");
  renderBookings();
});

const toast = document.getElementById("toast");
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
navToggle.addEventListener("click", () => navLinks.classList.toggle("open"));

document.getElementById("year").textContent = new Date().getFullYear();

renderBookings();
