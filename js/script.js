document.addEventListener('DOMContentLoaded', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
      }, 700);
    });
    setTimeout(() => {
      preloader.style.opacity = '0';
      preloader.style.visibility = 'hidden';
    }, 1500);
  }

  const cursor = document.querySelector('.custom-cursor');
  const follower = document.querySelector('.custom-cursor-follower');
  
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  
  if (cursor && follower) {
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      cursor.style.left = `${mouseX}px`;
      cursor.style.top = `${mouseY}px`;
    });
    
    const lerpCursor = () => {
      const dx = mouseX - followerX;
      const dy = mouseY - followerY;
      
      followerX += dx * 0.12;
      followerY += dy * 0.12;
      
      follower.style.left = `${followerX}px`;
      follower.style.top = `${followerY}px`;
      
      requestAnimationFrame(lerpCursor);
    };
    lerpCursor();
    
    const interactives = document.querySelectorAll('a, button, .car-card, .thumb-item, .faq-question, input, select, .checkbox-label, .social-circle');
    interactives.forEach(item => {
      item.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      item.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  const header = document.querySelector('header');
  if (header) {
    const isLightPage = document.body.classList.contains('light-theme-page');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        header.classList.add(isLightPage ? 'scrolled-light' : 'scrolled');
      } else {
        header.classList.remove('scrolled', 'scrolled-light');
      }
    });
  }

  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
    });
    
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }

  const revealElements = document.querySelectorAll('.reveal-up');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });
  
  revealElements.forEach(el => revealObserver.observe(el));

  const statNumbers = document.querySelectorAll('.stat-num');
  
  const countUp = (element) => {
    const targetString = element.getAttribute('data-target');
    const suffix = element.getAttribute('data-suffix') || '';
    const isFloat = targetString.includes('.');
    const target = parseFloat(targetString);
    const duration = 1800;
    let startTime = null;
    
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      const easeProgress = progress * (2 - progress);
      const current = easeProgress * target;
      
      if (isFloat) {
        element.textContent = current.toFixed(1) + suffix;
      } else {
        let displayVal = Math.floor(current);
        if (target >= 1000) {
          element.textContent = (displayVal / 1000).toFixed(0) + 'K' + suffix;
        } else {
          element.textContent = displayVal + suffix;
        }
      }
      
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        if (target >= 1000) {
          element.textContent = (target / 1000).toFixed(0) + 'K' + suffix;
        } else {
          element.textContent = (isFloat ? target.toFixed(1) : target) + suffix;
        }
      }
    };
    
    requestAnimationFrame(step);
  };
  
  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.5
  });
  
  statNumbers.forEach(num => statsObserver.observe(num));

  const track = document.getElementById('testimonials-track');
  const dotsContainer = document.getElementById('testimonials-dots');
  const slides = document.querySelectorAll('.testimonial-slide');
  
  if (track && slides.length > 0 && dotsContainer) {
    let currentSlide = 0;
    const totalSlides = slides.length;
    let slideTimer;
    
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.classList.add('dot');
      if (idx === 0) dot.classList.add('active');
      dot.setAttribute('aria-label', `Testimonial page ${idx + 1}`);
      dotsContainer.appendChild(dot);
      
      dot.addEventListener('click', () => {
        goToSlide(idx);
        resetTimer();
      });
    });
    
    const dots = dotsContainer.querySelectorAll('.dot');
    
    const goToSlide = (index) => {
      currentSlide = (index + totalSlides) % totalSlides;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentSlide);
      });
    };
    
    const startTimer = () => {
      slideTimer = setInterval(() => {
        goToSlide(currentSlide + 1);
      }, 5000);
    };
    
    const resetTimer = () => {
      clearInterval(slideTimer);
      startTimer();
    };
    
    startTimer();
  }

  const searchInput = document.getElementById('search-catalog');
  const brandCheckboxes = document.querySelectorAll('.filter-brand-checkbox');
  const typeCheckboxes = document.querySelectorAll('.filter-type-checkbox');
  const priceRangeInput = document.getElementById('filter-price-range');
  const priceRangeVal = document.getElementById('price-range-val');
  const carItems = document.querySelectorAll('.catalog-car-item');
  const resultsCount = document.getElementById('results-count');
  
  const updateCarListingFilter = () => {
    let visibleCount = 0;
    const searchVal = searchInput ? searchInput.value.toLowerCase() : '';
    const maxPrice = priceRangeInput ? parseFloat(priceRangeInput.value) : Infinity;
    
    if (priceRangeInput && priceRangeVal) {
      priceRangeVal.textContent = `$${priceRangeInput.value}`;
    }
    
    const selectedBrands = Array.from(brandCheckboxes)
      .filter(cb => cb.checked)
      .map(cb => cb.value.toLowerCase());
      
    const selectedTypes = Array.from(typeCheckboxes)
      .filter(cb => cb.checked)
      .map(cb => cb.value.toLowerCase());
      
    carItems.forEach(car => {
      const carName = car.getAttribute('data-name').toLowerCase();
      const carBrand = car.getAttribute('data-brand').toLowerCase();
      const carType = car.getAttribute('data-type').toLowerCase();
      const carPrice = parseFloat(car.getAttribute('data-price'));
      
      const matchSearch = carName.includes(searchVal) || carBrand.includes(searchVal);
      const matchBrand = selectedBrands.length === 0 || selectedBrands.includes(carBrand);
      const matchType = selectedTypes.length === 0 || selectedTypes.includes(carType);
      const matchPrice = carPrice <= maxPrice;
      
      if (matchSearch && matchBrand && matchType && matchPrice) {
        car.style.display = 'flex';
        visibleCount++;
      } else {
        car.style.display = 'none';
      }
    });
    
    if (resultsCount) {
      resultsCount.textContent = `Showing ${visibleCount} luxury vehicles`;
    }
  };
  
  if (searchInput) searchInput.addEventListener('input', updateCarListingFilter);
  if (priceRangeInput) priceRangeInput.addEventListener('input', updateCarListingFilter);
  brandCheckboxes.forEach(cb => cb.addEventListener('change', updateCarListingFilter));
  typeCheckboxes.forEach(cb => cb.addEventListener('change', updateCarListingFilter));
  
  if (carItems.length > 0) {
    updateCarListingFilter();
  }

  const thumbs = document.querySelectorAll('.thumb-item');
  const mainImage = document.querySelector('.main-gallery-img img');
  
  if (thumbs.length > 0 && mainImage) {
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        
        const newSrc = thumb.querySelector('img').getAttribute('src');
        mainImage.style.opacity = '0.3';
        
        setTimeout(() => {
          mainImage.setAttribute('src', newSrc);
          mainImage.style.opacity = '1';
        }, 150);
      });
    });
  }

  const pickupInput = document.getElementById('book-pickup-date');
  const returnInput = document.getElementById('book-return-date');
  
  const calcBaseRent = document.getElementById('calc-base-rent');
  const calcDaysLabel = document.getElementById('calc-days-lbl');
  const calcInsurance = document.getElementById('calc-insurance');
  const calcDiscount = document.getElementById('calc-discount');
  const calcTotal = document.getElementById('calc-total');
  
  const calculateBookingCosts = () => {
    if (!pickupInput || !returnInput) return;
    
    const pDate = new Date(pickupInput.value);
    const rDate = new Date(returnInput.value);
    
    if (isNaN(pDate) || isNaN(rDate)) {
      resetCostLabels();
      return;
    }
    
    const timeDiff = rDate.getTime() - pDate.getTime();
    if (timeDiff <= 0) {
      if (calcTotal) calcTotal.textContent = 'Invalid Dates';
      return;
    }
    
    const days = Math.ceil(timeDiff / (1000 * 3600 * 24));
    const pricePerDay = parseFloat(document.getElementById('car-price-unit')?.getAttribute('data-price') || 250);
    
    const baseAmount = days * pricePerDay;
    const insuranceAmount = days * 45;
    const discountAmount = days >= 5 ? baseAmount * 0.1 : 0;
    const totalAmount = baseAmount + insuranceAmount - discountAmount;
    
    if (calcDaysLabel) calcDaysLabel.textContent = `Daily Rate ($${pricePerDay} × ${days} days)`;
    if (calcBaseRent) calcBaseRent.textContent = `$${baseAmount.toLocaleString()}`;
    if (calcInsurance) calcInsurance.textContent = `$${insuranceAmount.toLocaleString()}`;
    if (calcDiscount) calcDiscount.textContent = `-$${discountAmount.toLocaleString()}`;
    if (calcTotal) calcTotal.textContent = `$${totalAmount.toLocaleString()}`;
  };
  
  const resetCostLabels = () => {
    if (calcDaysLabel) calcDaysLabel.textContent = 'Daily Rate';
    if (calcBaseRent) calcBaseRent.textContent = '$0';
    if (calcInsurance) calcInsurance.textContent = '$0';
    if (calcDiscount) calcDiscount.textContent = '$0';
    if (calcTotal) calcTotal.textContent = '$0';
  };
  
  if (pickupInput && returnInput) {
    pickupInput.addEventListener('change', calculateBookingCosts);
    returnInput.addEventListener('change', calculateBookingCosts);
  }

  const bookingForm = document.getElementById('car-booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const baseText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="lucide-loader animate-spin"></i> Securing Vehicle Node...';
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';
      
      setTimeout(() => {
        submitBtn.innerHTML = '<i class="lucide-shield-check"></i> Booking Confirmed!';
        submitBtn.style.background = 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)';
        
        setTimeout(() => {
          alert("Your Ankit luxury vehicle reservation is confirmed! The smart encryption entry codes have been sent to your email.");
          window.location.href = 'index.html';
        }, 1200);
      }, 2000);
    });
  }

  const contactUsForm = document.getElementById('contact-form');
  if (contactUsForm) {
    contactUsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const sendBtn = contactUsForm.querySelector('button[type="submit"]');
      const originalHtml = sendBtn.innerHTML;
      sendBtn.innerHTML = '<i class="lucide-loader animate-spin"></i> Sending Node Link...';
      sendBtn.disabled = true;
      
      setTimeout(() => {
        sendBtn.innerHTML = '<i class="lucide-check"></i> Dispatched!';
        sendBtn.style.background = 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)';
        
        setTimeout(() => {
          alert("Your message has been dispatched to Ankit HQ. Our VIP support team will establish a communications portal shortly.");
          contactUsForm.reset();
          sendBtn.innerHTML = originalHtml;
          sendBtn.style.background = '';
          sendBtn.disabled = false;
        }, 1200);
      }, 1800);
    });
  }

  const authToggleBtn = document.getElementById('auth-toggle-btn');
  const authTitle = document.getElementById('auth-title');
  const authSub = document.getElementById('auth-sub');
  const authSubmitBtn = document.getElementById('auth-submit-btn');
  const extraAuthFields = document.getElementById('extra-auth-fields');
  
  if (authToggleBtn && authTitle && authSubmitBtn) {
    let isRegisterMode = false;
    
    authToggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      isRegisterMode = !isRegisterMode;
      
      if (isRegisterMode) {
        authTitle.textContent = 'Join the Fleet';
        authSub.innerHTML = 'Already have an account? <a href="#" id="auth-toggle-btn">Sign In</a>';
        authSubmitBtn.innerHTML = 'Sign Up';
        if (extraAuthFields) extraAuthFields.style.display = 'flex';
      } else {
        authTitle.textContent = 'Welcome Back';
        authSub.innerHTML = 'New to Ankit? <a href="#" id="auth-toggle-btn">Create Account</a>';
        authSubmitBtn.innerHTML = 'Sign In';
        if (extraAuthFields) extraAuthFields.style.display = 'none';
      }
      
      const newToggle = document.getElementById('auth-toggle-btn');
      if (newToggle) {
        newToggle.addEventListener('click', (ev) => {
          ev.preventDefault();
          authToggleBtn.click();
        });
      }
    });
  }
});
