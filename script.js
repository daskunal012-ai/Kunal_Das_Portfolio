
(() => {
  const emailJsPublicKey = 'LMvZNJqNR1snmfiM1';
  const emailJsServiceId = 'service_c49vb1g';
  const emailJsTemplateId = 'template_rnpg3bf';

  // Your WhatsApp number
  const whatsappNumber = '9779744907807';

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];

  // Mobile navigation
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });

  navLinks.forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  // Project filters
  const filters = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.project-card');

  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.classList.toggle('active', item === button));
    const filter = button.dataset.filter;

    cards.forEach(card => {
      const categories = (card.dataset.category || '').split(' ');
      card.hidden = filter !== 'all' && !categories.includes(filter);
    });
  }));

  // Active navigation section
  const sections = [...document.querySelectorAll('main section[id]')];

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link =>
            link.classList.toggle(
              'active',
              link.getAttribute('href') === `#${entry.target.id}`
            )
          );
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });

    sections.forEach(section => observer.observe(section));
  }

  // Contact form: Gmail + WhatsApp
  const contactForm = document.querySelector('.contact-form');

  if (contactForm) {
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitButton?.querySelector('.button-label');
    const status = contactForm.querySelector('.form-status');

    if (typeof emailjs !== 'undefined') {
      emailjs.init({ publicKey: emailJsPublicKey });
    }

    contactForm.addEventListener('submit', async event => {
      event.preventDefault();

      if (submitButton) submitButton.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending…';

      if (status) {
        status.hidden = false;
        status.textContent = 'Sending your message...';
        status.dataset.state = 'pending';
      }

      try {
        if (typeof emailjs === 'undefined') {
          throw new Error('EmailJS did not load. Check your internet connection.');
        }

        // Send message to your Gmail
        await emailjs.sendForm(
          emailJsServiceId,
          emailJsTemplateId,
          contactForm
        );

        // Get contact form information
        const formData = new FormData(contactForm);

        const name = formData.get('name') || '';
        const email = formData.get('email') || '';
        const message = formData.get('message') || '';

        // Prepare WhatsApp message
        const whatsappMessage =
          `Hello! New Portfolio Contact\n\n` +
          `Name: ${name}\n` +
          `Email: ${email}\n` +
          `Message: ${message}`;

        const whatsappURL =
          `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

        // Open WhatsApp
        const whatsappWindow = window.open(whatsappURL, '_blank');

        if (!whatsappWindow) {
          if (status) {
            status.textContent =
              'Email sent! Please allow popups to open WhatsApp.';
          }
        } else if (status) {
          status.textContent =
            'Email sent successfully! WhatsApp message is ready to send.';
        }

        // Clear form
        contactForm.reset();

        if (status) {
          status.dataset.state = 'success';
        }

      } catch (error) {
        console.error('Contact form error:', error);

        if (status) {
          status.textContent =
            'Sorry, your message could not be sent. Please try again.';
          status.dataset.state = 'error';
        }

      } finally {
        if (submitButton) submitButton.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Send message';
      }
    });
  }

  // Automatic copyright year
  const year = document.querySelector('#year');

  if (year) {
    year.textContent = new Date().getFullYear();
  }

})();
