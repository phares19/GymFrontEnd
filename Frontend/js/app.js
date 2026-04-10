/* ============================================
   GymPro - Main Application JavaScript
   ============================================ */

// ============== CONFIGURATION ==============
const API_BASE = window.location.origin + '/api';
const GYM_SLUG = 'ironforge-gym'; // Change this per deployment

const CONFIG = {
  apiBase: API_BASE,
  gymSlug: GYM_SLUG,
  headers: {
    'Content-Type': 'application/json',
    'X-Gym-Slug': GYM_SLUG
  }
};

// ============== UTILITY FUNCTIONS ==============
function getAuthHeaders() {
  const token = localStorage.getItem('gymToken');
  return {
    ...CONFIG.headers,
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${CONFIG.apiBase}${endpoint}`, {
      headers: getAuthHeaders(),
      ...options
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

// ============== TOAST NOTIFICATIONS ==============
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icons = {
    success: 'fas fa-check-circle',
    error: 'fas fa-exclamation-circle',
    info: 'fas fa-info-circle'
  };

  toast.innerHTML = `
    <i class="${icons[type]}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 5000);
}

// ============== MODAL FUNCTIONS ==============
function openModal(modalId) {
  document.getElementById(modalId).classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
  document.body.style.overflow = '';
}

function switchModal(from, to) {
  closeModal(from);
  setTimeout(() => openModal(to), 200);
}

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach(modal => {
      modal.classList.remove('active');
    });
    document.body.style.overflow = '';
  }
});

// ============== NAVIGATION ==============
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

// Scroll effect
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active nav link based on scroll position
  updateActiveNavLink();
});

// Mobile menu toggle
navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navLinks.classList.toggle('active');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('active');
    navLinks.classList.remove('active');
  });
});

function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollPos = window.scrollY + 100;

  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');

    if (scrollPos >= top && scrollPos < top + height) {
      document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
      const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
      if (activeLink) activeLink.classList.add('active');
    }
  });
}

// ============== SMOOTH SCROLL ==============
function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ============== COUNTER ANIMATION ==============
function animateCounters() {
  const counters = document.querySelectorAll('.stat-number[data-count]');
  
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-count'));
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;

    const updateCounter = () => {
      current += increment;
      if (current < target) {
        counter.textContent = Math.floor(current);
        requestAnimationFrame(updateCounter);
      } else {
        counter.textContent = target;
      }
    };

    updateCounter();
  });
}

// ============== SCROLL REVEAL ANIMATIONS ==============
function initScrollReveal() {
  const reveals = document.querySelectorAll(
    '.section-header, .about-feature, .program-card, .pricing-card, .trainer-card, .contact-card, .testimonial-card'
  );

  reveals.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('active');
        }, index * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  reveals.forEach(el => observer.observe(el));
}

// ============== HERO PARTICLES ==============
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  for (let i = 0; i < 30; i++) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position: absolute;
      width: ${Math.random() * 4 + 1}px;
      height: ${Math.random() * 4 + 1}px;
      background: rgba(255, 107, 53, ${Math.random() * 0.3 + 0.1});
      border-radius: 50%;
      top: ${Math.random() * 100}%;
      left: ${Math.random() * 100}%;
      animation: float ${Math.random() * 6 + 4}s ease-in-out infinite;
      animation-delay: ${Math.random() * 3}s;
    `;
    container.appendChild(particle);
  }

  // Add float animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes float {
      0%, 100% { transform: translateY(0) translateX(0); opacity: 0.3; }
      25% { transform: translateY(-20px) translateX(10px); opacity: 0.8; }
      50% { transform: translateY(-40px) translateX(-10px); opacity: 0.5; }
      75% { transform: translateY(-20px) translateX(15px); opacity: 0.7; }
    }
  `;
  document.head.appendChild(style);
}

// ============== LOAD GYM DATA ==============
async function loadGymData() {
  try {
    const data = await apiCall('/gym/info');
    if (data.success && data.gym) {
      applyGymBranding(data.gym);
      if (data.seo) applySEO(data.seo);
    }
  } catch (error) {
    console.log('Using default gym data (backend may not be running)');
  }
}

function applyGymBranding(gym) {
  // Update gym name throughout page
  const nameElements = ['gym-name-nav', 'gym-name-footer', 'gym-name-copyright'];
  nameElements.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = gym.name?.toUpperCase() || 'IRONFORGE';
  });

  // Apply custom colors
  if (gym.branding) {
    const root = document.documentElement;
    if (gym.branding.primaryColor) root.style.setProperty('--primary', gym.branding.primaryColor);
    if (gym.branding.secondaryColor) root.style.setProperty('--secondary', gym.branding.secondaryColor);
    if (gym.branding.accentColor) root.style.setProperty('--accent', gym.branding.accentColor);
  }

  // Update hero text
  if (gym.branding?.heroTitle) {
    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) {
      const parts = gym.branding.heroTitle.split(' ');
      const half = Math.ceil(parts.length / 2);
      heroTitle.innerHTML = `${parts.slice(0, half).join(' ')}<br><span class="gradient-text">${parts.slice(half).join(' ')}</span>`;
    }
  }

  if (gym.branding?.heroSubtitle) {
    const heroSub = document.getElementById('hero-subtitle');
    if (heroSub) heroSub.textContent = gym.branding.heroSubtitle;
  }
}

function applySEO(seo) {
  if (seo.metaTitle) document.title = seo.metaTitle;
  
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && seo.metaDescription) metaDesc.content = seo.metaDescription;

  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle && seo.metaTitle) ogTitle.content = seo.metaTitle;

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc && seo.metaDescription) ogDesc.content = seo.metaDescription;

  // Update structured data
  if (seo.structuredData) {
    const sdScript = document.getElementById('structured-data');
    if (sdScript) sdScript.textContent = JSON.stringify(seo.structuredData);
  }
}

// ============== AUTH STATE ==============
function checkAuthState() {
  const token = localStorage.getItem('gymToken');
  const user = JSON.parse(localStorage.getItem('gymUser') || 'null');

  if (token && user) {
    document.getElementById('loginBtn').classList.add('hidden');
    document.getElementById('joinBtn').classList.add('hidden');
    document.getElementById('dashboardBtn').classList.remove('hidden');
  } else {
    document.getElementById('loginBtn').classList.remove('hidden');
    document.getElementById('joinBtn').classList.remove('hidden');
    document.getElementById('dashboardBtn').classList.add('hidden');
  }
}

function openDashboard() {
  openModal('dashboardModal');
  loadDashboardData();
}

function logout() {
  localStorage.removeItem('gymToken');
  localStorage.removeItem('gymUser');
  closeModal('dashboardModal');
  checkAuthState();
  showToast('Logged out successfully', 'info');
}

// ============== CONTACT FORM ==============
document.getElementById('contactForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  showToast('Message sent! We\'ll get back to you shortly.', 'success');
  e.target.reset();
});

// ============== YEAR ==============
document.getElementById('currentYear').textContent = new Date().getFullYear();

// ============== INITIALIZATION ==============
document.addEventListener('DOMContentLoaded', () => {
  // Remove loader
  setTimeout(() => {
    document.getElementById('loader').classList.add('hide');
  }, 1000);

  // Initialize everything
  createParticles();
  initScrollReveal();
  checkAuthState();
  loadGymData();
  loadSchedule();
  loadTestimonials();

  // Start counter animation when hero is visible
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounters();
        heroObserver.unobserve(entry.target);
      }
    });
  });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) heroObserver.observe(heroStats);
});