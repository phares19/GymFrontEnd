/* ============================================
   GymPro - Testimonials Module
   ============================================ */

let testimonialIndex = 0;
let testimonialData = [];

async function loadTestimonials() {
  try {
    const data = await apiCall('/testimonials?featured=true&limit=6');
    
    if (data.success && data.testimonials.length > 0) {
      testimonialData = data.testimonials;
      renderTestimonials(data.testimonials);

      if (data.stats) {
        updateRatingSummary(data.stats);
      }
    }
  } catch (error) {
    console.log('Using default testimonials');
    // Keep the HTML fallback testimonials
  }

  initTestimonialSlider();
}

function renderTestimonials(testimonials) {
  const container = document.getElementById('testimonialsContainer');
  if (!testimonials || testimonials.length === 0) return;

  container.innerHTML = testimonials.map(t => `
    <div class="testimonial-card">
      <div class="testimonial-stars">
        ${generateStars(t.rating)}
      </div>
      ${t.title ? `<h4 style="margin-bottom:8px;">${t.title}</h4>` : ''}
      <p class="testimonial-text">"${t.content}"</p>
      <div class="testimonial-author">
        <div class="author-avatar">
          ${t.avatar ? `<img src="${t.avatar}" alt="${t.name}">` : `<i class="fas fa-user"></i>`}
        </div>
        <div>
          <strong>${t.name}</strong>
          <span>${t.memberSince ? `Member since ${t.memberSince}` : ''}${t.transformation?.weightLost ? ` | Lost ${t.transformation.weightLost}` : ''}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function generateStars(rating) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      stars += '<i class="fas fa-star"></i>';
    } else if (i - 0.5 <= rating) {
      stars += '<i class="fas fa-star-half-alt"></i>';
    } else {
      stars += '<i class="far fa-star"></i>';
    }
  }
  return stars;
}

function updateRatingSummary(stats) {
  const summary = document.getElementById('ratingsSummary');
  if (summary && stats) {
    summary.querySelector('.rating-text').innerHTML = 
      `${stats.averageRating} out of 5 — Based on <strong>${stats.totalReviews}+</strong> reviews`;
  }
}

function initTestimonialSlider() {
  const container = document.getElementById('testimonialsContainer');
  const cards = container.querySelectorAll('.testimonial-card');
  const dotsContainer = document.getElementById('testimonialDots');
  
  if (cards.length === 0) return;

  // Create dots
  const numSlides = Math.ceil(cards.length / getVisibleCount());
  dotsContainer.innerHTML = '';
  for (let i = 0; i < numSlides; i++) {
    const dot = document.createElement('div');
    dot.className = `dot ${i === 0 ? 'active' : ''}`;
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  // Navigation
  document.getElementById('prevTestimonial')?.addEventListener('click', () => {
    const numSlides = Math.ceil(cards.length / getVisibleCount());
    testimonialIndex = (testimonialIndex - 1 + numSlides) % numSlides;
    updateSlider();
  });

  document.getElementById('nextTestimonial')?.addEventListener('click', () => {
    const numSlides = Math.ceil(cards.length / getVisibleCount());
    testimonialIndex = (testimonialIndex + 1) % numSlides;
    updateSlider();
  });

  // Auto-slide
  setInterval(() => {
    const numSlides = Math.ceil(cards.length / getVisibleCount());
    testimonialIndex = (testimonialIndex + 1) % numSlides;
    updateSlider();
  }, 6000);
}

function getVisibleCount() {
  if (window.innerWidth < 768) return 1;
  if (window.innerWidth < 1024) return 2;
  return 3;
}

function goToSlide(index) {
  testimonialIndex = index;
  updateSlider();
}

function updateSlider() {
  const container = document.getElementById('testimonialsContainer');
  const cards = container.querySelectorAll('.testimonial-card');
  const visibleCount = getVisibleCount();
  
  if (cards.length === 0) return;

  const cardWidth = cards[0].offsetWidth + 24; // including gap
  const offset = testimonialIndex * cardWidth * visibleCount;
  container.scrollTo({ left: offset, behavior: 'smooth' });

  // Update dots
  document.querySelectorAll('.testimonial-dots .dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === testimonialIndex);
  });
}