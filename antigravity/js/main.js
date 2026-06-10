document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     MOBILE NAVIGATION MENU
     ========================================================================== */
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navItems = document.querySelectorAll('.nav-links a');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }

  // Scroll effect on Navbar
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  /* ==========================================================================
     INTERACTIVE LENS TRACKING (Verre de Précision)
     ========================================================================== */
  const lensArea = document.querySelector('.lens-interactive-area');
  
  if (lensArea) {
    const handleMove = (clientX, clientY) => {
      const rect = lensArea.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      
      // Set CSS custom variables to update clip-path and lens center position
      lensArea.style.setProperty('--mouse-x', `${x}%`);
      lensArea.style.setProperty('--mouse-y', `${y}%`);
    };

    // Mouse Move Events
    lensArea.addEventListener('mousemove', (e) => {
      handleMove(e.clientX, e.clientY);
    });

    // Touch Support for Mobile Devices
    lensArea.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        // Prevent scrolling while interacting with the lens
        e.preventDefault();
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });

    // Initial position in center
    lensArea.style.setProperty('--mouse-x', '50%');
    lensArea.style.setProperty('--mouse-y', '50%');
  }

  /* ==========================================================================
     3D CARD TILT EFFECT (Collection Showcase)
     ========================================================================== */
  const frameCards = document.querySelectorAll('.frame-card');

  frameCards.forEach(card => {
    const inner = card.querySelector('.frame-card-inner');
    
    if (inner) {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        
        // Mouse coordinate relative to the card's top-left corner
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calculate offsets relative to the card's center (normalized between -0.5 and 0.5)
        const xc = (x / rect.width) - 0.5;
        const yc = (y / rect.height) - 0.5;
        
        // Convert normalized offsets to rotation degrees (tilt intensity)
        const maxTilt = 12; // Maximum tilt rotation in degrees
        const tiltX = -yc * maxTilt;
        const tiltY = xc * maxTilt;
        
        // Apply 3D transform with depth perspective
        inner.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        // Smoothly reset card rotation and scale
        inner.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
    }
  });

  /* ==========================================================================
     COLLECTION FILTER SYSTEM
     ========================================================================== */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const collectionItems = document.querySelectorAll('.frame-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active classes on buttons
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      collectionItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        
        // Animate filter change using scaling and opacity
        if (filterValue === 'all' || itemCategory === filterValue) {
          item.style.display = 'block';
          // Force layout recalculation for transition to trigger
          void item.offsetWidth;
          item.style.opacity = '1';
          item.style.transform = 'scale(1)';
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.8)';
          // Hide element from layout after transition completes
          setTimeout(() => {
            if (btn.getAttribute('data-filter') !== 'all' && item.getAttribute('data-category') !== btn.getAttribute('data-filter')) {
              item.style.display = 'none';
            }
          }, 400);
        }
      });
    });
  });

  /* ==========================================================================
     APPOINTMENT BOOKING WIZARD
     ========================================================================== */
  let currentStep = 1;
  const totalSteps = 3;
  
  // Element selectors
  const steps = document.querySelectorAll('.booking-step');
  const stepNodes = document.querySelectorAll('.step-node');
  const progressBar = document.querySelector('.steps-progress-bar');
  
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');
  const successScreen = document.querySelector('.booking-success');
  const bookingFormBox = document.querySelector('.booking-form-box');
  
  // Data variables
  let selectedService = '';
  let selectedServiceName = '';
  let selectedDate = '';
  let selectedTime = '';

  // Step 1: Service Selection cards
  const serviceCards = document.querySelectorAll('.service-choice-card');
  serviceCards.forEach(card => {
    card.addEventListener('click', () => {
      serviceCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      
      const radio = card.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        selectedService = radio.value;
        selectedServiceName = card.querySelector('h4').textContent;
      }
      
      validateCurrentStep();
    });
  });

  // Step 2: Date input and time slot buttons
  const dateInput = document.getElementById('booking-date');
  const timeSlots = document.querySelectorAll('.time-slot');
  
  if (dateInput) {
    // Prevent selecting past dates (min = today)
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
    
    dateInput.addEventListener('change', (e) => {
      selectedDate = e.target.value;
      validateCurrentStep();
    });
  }

  timeSlots.forEach(slot => {
    slot.addEventListener('click', () => {
      timeSlots.forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      
      const radio = slot.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        selectedTime = radio.value;
      }
      
      validateCurrentStep();
    });
  });

  // Step 3: Contact Inputs
  const contactInputs = document.querySelectorAll('#step-3-inputs input');
  contactInputs.forEach(input => {
    input.addEventListener('input', () => {
      validateCurrentStep();
    });
  });

  // Step navigation buttons
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentStep < totalSteps && isStepValid()) {
        currentStep++;
        updateWizardUI();
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        updateWizardUI();
      }
    });
  }

  // Handle final submission
  const bookingForm = document.getElementById('optician-booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      if (isStepValid()) {
        // Gather final values
        const name = document.getElementById('client-name').value;
        const email = document.getElementById('client-email').value;
        const phone = document.getElementById('client-phone').value;
        
        // Populate summary card
        document.getElementById('summary-service').textContent = selectedServiceName;
        
        // Format French Date
        let formattedDate = selectedDate;
        if (selectedDate) {
          const dateObj = new Date(selectedDate);
          formattedDate = dateObj.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        }
        document.getElementById('summary-date').textContent = formattedDate;
        document.getElementById('summary-time').textContent = selectedTime;
        document.getElementById('summary-client').textContent = name;
        
        // Hide forms container, display success container
        bookingFormBox.style.display = 'none';
        successScreen.style.display = 'block';
        
        // Mark all steps as complete
        stepNodes.forEach(node => {
          node.classList.add('completed');
          node.classList.remove('active');
        });
        progressBar.style.width = '100%';
      }
    });
  }

  // Wizard state helper functions
  function updateWizardUI() {
    // Toggle active step forms
    steps.forEach((step, idx) => {
      if (idx + 1 === currentStep) {
        step.classList.add('active');
      } else {
        step.classList.remove('active');
      }
    });

    // Update node status
    stepNodes.forEach((node, idx) => {
      const stepNum = idx + 1;
      node.classList.remove('active', 'completed');
      
      if (stepNum === currentStep) {
        node.classList.add('active');
      } else if (stepNum < currentStep) {
        node.classList.add('completed');
        // Add checkmark check icon inside completed node
        node.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 6L9 17L4 12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      } else {
        node.textContent = stepNum;
      }
    });

    // Progress bar width
    const progressPercent = ((currentStep - 1) / (totalSteps - 1)) * 100;
    progressBar.style.width = `${progressPercent}%`;

    // Button states
    if (currentStep === 1) {
      prevBtn.style.visibility = 'hidden';
      nextBtn.style.display = 'inline-flex';
      submitBtn.style.display = 'none';
    } else if (currentStep === totalSteps) {
      prevBtn.style.visibility = 'visible';
      nextBtn.style.display = 'none';
      submitBtn.style.display = 'inline-flex';
    } else {
      prevBtn.style.visibility = 'visible';
      nextBtn.style.display = 'inline-flex';
      submitBtn.style.display = 'none';
    }

    validateCurrentStep();
  }

  function isStepValid() {
    if (currentStep === 1) {
      return selectedService !== '';
    } else if (currentStep === 2) {
      return selectedDate !== '' && selectedTime !== '';
    } else if (currentStep === 3) {
      const name = document.getElementById('client-name').value.trim();
      const email = document.getElementById('client-email').value.trim();
      const phone = document.getElementById('client-phone').value.trim();
      
      // Simple email validation regex
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return name.length > 2 && emailRegex.test(email) && phone.length >= 8;
    }
    return false;
  }

  function validateCurrentStep() {
    const isValid = isStepValid();
    if (currentStep === totalSteps) {
      submitBtn.disabled = !isValid;
      submitBtn.style.opacity = isValid ? '1' : '0.5';
      submitBtn.style.cursor = isValid ? 'pointer' : 'not-allowed';
    } else {
      nextBtn.disabled = !isValid;
      nextBtn.style.opacity = isValid ? '1' : '0.5';
      nextBtn.style.cursor = isValid ? 'pointer' : 'not-allowed';
    }
  }

  // Initialize wizard validation at start
  updateWizardUI();


  /* ==========================================================================
     SCROLL TRIGGER ANIMATIONS (Intersection Observer)
     ========================================================================== */
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  
  if (revealElements.length > 0) {
    const revealCallback = (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-active');
          // Once animated, stop observing this element
          observer.unobserve(entry.target);
        }
      });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
      root: null, // Viewport
      threshold: 0.15, // Trigger when 15% of the element is visible
      rootMargin: '0px 0px -50px 0px' // Margins to trigger slightly early or late
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  }

});
