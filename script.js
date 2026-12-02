const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

function closeMenu() {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
}
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 700) closeMenu();
});

// Demo enquiry: opens WhatsApp with the form details pre-filled.
document.getElementById("enquiryForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const message = [
    "Hello Spark & Shine, I'd like to make an enquiry.",
    `Name: ${form.get("name")}`,
    `Phone: ${form.get("phone")}`,
    `Service: ${form.get("service")}`,
    `Message: ${form.get("message") || "Please contact me."}`
  ].join("\\n");
  // Replace this sample number with the real WhatsApp number (country code, no + or spaces).
  window.open(`https://wa.me/919876543210?text=${encodeURIComponent(message)}`, "_blank");
});

// Subtle pointer tilt on desktop service cards.
document.querySelectorAll(".tilt").forEach(card => {
  card.addEventListener("mousemove", event => {
    if (window.innerWidth < 900) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-6px) perspective(700px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
  });
  card.addEventListener("mouseleave", () => card.style.transform = "");
});


// Homepage automatic image slider: changes every 3.5 seconds.
const slides = [...document.querySelectorAll(".hero-slide")];
const dots = [...document.querySelectorAll(".slider-dot")];
const previousButton = document.querySelector(".slider-prev");
const nextButton = document.querySelector(".slider-next");
let currentSlide = 0;
let sliderTimer;

function showSlide(index) {
  if (!slides.length) return;
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle("active", i === currentSlide));
  dots.forEach((dot, i) => dot.classList.toggle("active", i === currentSlide));
}
function startSlider() {
  clearInterval(sliderTimer);
  sliderTimer = setInterval(() => showSlide(currentSlide + 1), 3500);
}
if (slides.length) {
  previousButton.addEventListener("click", () => { showSlide(currentSlide - 1); startSlider(); });
  nextButton.addEventListener("click", () => { showSlide(currentSlide + 1); startSlider(); });
  dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); startSlider(); }));
  startSlider();
}


// Reveal sections and service/gallery images as the visitor scrolls down.
const revealTargets = document.querySelectorAll(
  ".service-card, .feature-image, .feature-copy, .gallery-item, .contact-copy, .enquiry-form, .map-copy, .map-section iframe"
);
revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  element.style.transitionDelay = `${(index % 3) * 90}ms`;
});
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(element => revealObserver.observe(element));
} else {
  revealTargets.forEach(element => element.classList.add("revealed"));
}

// Back-to-top button appears after scrolling and works on click.
const backToTop = document.querySelector(".back-to-top");
window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 450);
}, { passive: true });
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


// Our Services carousel: arrows, position dots, and automatic movement.
const servicesTrack = document.querySelector(".services-track");
const serviceCards = [...document.querySelectorAll(".services-track .service-card")];
const serviceDots = [...document.querySelectorAll(".service-progress")];
const servicesPrev = document.querySelector(".services-prev");
const servicesNext = document.querySelector(".services-next");
let serviceAutoTimer;

function serviceStep() {
  if (!servicesTrack || !serviceCards.length) return 0;
  const first = serviceCards[0];
  const styles = getComputedStyle(servicesTrack);
  const gap = parseFloat(styles.columnGap || styles.gap) || 0;
  return first.getBoundingClientRect().width + gap;
}
function updateServiceDots() {
  if (!servicesTrack || !serviceCards.length) return;
  const step = serviceStep();
  const activeIndex = step ? Math.round(servicesTrack.scrollLeft / step) : 0;
  serviceDots.forEach((dot, index) => dot.classList.toggle("active", index === Math.min(activeIndex, serviceDots.length - 1)));
}
function moveServices(direction) {
  if (!servicesTrack) return;
  servicesTrack.scrollBy({ left: serviceStep() * direction, behavior: "smooth" });
}
function restartServiceAuto() {
  clearInterval(serviceAutoTimer);
  serviceAutoTimer = setInterval(() => {
    if (!servicesTrack || !serviceCards.length) return;
    const atEnd = servicesTrack.scrollLeft + servicesTrack.clientWidth >= servicesTrack.scrollWidth - 5;
    if (atEnd) servicesTrack.scrollTo({ left: 0, behavior: "smooth" });
    else moveServices(1);
  }, 4500);
}
if (servicesTrack && serviceCards.length) {
  servicesPrev.addEventListener("click", () => { moveServices(-1); restartServiceAuto(); });
  servicesNext.addEventListener("click", () => { moveServices(1); restartServiceAuto(); });
  servicesTrack.addEventListener("scroll", updateServiceDots, { passive: true });
  servicesTrack.addEventListener("pointerdown", () => clearInterval(serviceAutoTimer), { passive: true });
  servicesTrack.addEventListener("pointerup", restartServiceAuto, { passive: true });
  window.addEventListener("resize", updateServiceDots);
  updateServiceDots();
  restartServiceAuto();
}
