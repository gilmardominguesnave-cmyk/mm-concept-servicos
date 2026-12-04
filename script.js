const SITE_CONFIG = {
  whatsappNumber: '5528992748294',
};

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initServiceFilters();
  initBeforeAfterSlider();
  initAccordions();
  initQuoteBuilder();
  initScrollReveal();

  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  const setOpen = (isOpen) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !isOpen;
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initServiceFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('#services-grid .service-card');
  if (!filterButtons.length || !cards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'todos';

      filterButtons.forEach((other) => {
        const isActive = other === btn;
        other.classList.toggle('is-active', isActive);
        other.setAttribute('aria-selected', String(isActive));
      });

      cards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const shouldShow = filter === 'todos' || category === filter;
        card.hidden = !shouldShow;
        if (shouldShow) {
          card.classList.add('is-visible');
        }
      });
    });
  });
}

function initBeforeAfterSlider() {
  const range = document.getElementById('ba-range');
  const beforeClip = document.getElementById('ba-before-clip');
  const divider = document.getElementById('ba-divider');
  if (!range || !beforeClip || !divider) return;

  const updateSlider = (value) => {
    const pct = Math.max(0, Math.min(100, Number(value)));
    beforeClip.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    divider.style.left = `${pct}%`;
  };

  range.addEventListener('input', (event) => {
    updateSlider(event.target.value);
  });

  updateSlider(range.value);
}

function initAccordions() {
  document.querySelectorAll('.accordion').forEach((group) => {
    const triggers = group.querySelectorAll('.accordion-trigger');

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;

        triggers.forEach((other) => {
          if (other !== trigger) {
            other.setAttribute('aria-expanded', 'false');
            const otherId = other.getAttribute('aria-controls');
            const otherPanel = otherId ? document.getElementById(otherId) : null;
            if (otherPanel) otherPanel.hidden = true;
          }
        });

        trigger.setAttribute('aria-expanded', String(!isExpanded));
        if (panel) {
          panel.hidden = isExpanded;
        }
      });
    });
  });
}

function initQuoteBuilder() {
  const form = document.getElementById('quote-form');
  const summaryVehicle = document.getElementById('summary-vehicle');
  const summaryServices = document.getElementById('summary-services');
  const quoteError = document.getElementById('quote-error');
  const whatsappBtn = document.getElementById('btn-whatsapp-quote');
  const selectServiceButtons = document.querySelectorAll('.btn-select-service');

  if (!form || !summaryVehicle || !summaryServices || !whatsappBtn) return;

  const getSelectedVehicle = () => {
    const checked = form.querySelector('input[name="vehicle"]:checked');
    return checked ? checked.value : 'Hatch / Compacto';
  };

  const getSelectedServices = () => {
    return Array.from(form.querySelectorAll('input[name="services"]:checked')).map(
      (input) => input.value
    );
  };

  const syncServiceCardButtons = (selected) => {
    selectServiceButtons.forEach((btn) => {
      const name = btn.getAttribute('data-service');
      const isSelected = selected.includes(name);
      btn.classList.toggle('btn-selected', isSelected);
      btn.textContent = isSelected ? '✓ Selecionado no orçamento' : 'Incluir no orçamento';
    });
  };

  const buildWhatsappUrl = () => {
    const vehicle = getSelectedVehicle();
    const services = getSelectedServices();
    const carModel = (document.getElementById('car-model')?.value || '').trim();
    const clientCity = (document.getElementById('client-city')?.value || '').trim();

    const lines = [
      'Olá Eric! Gostaria de solicitar um orçamento de serviços na MM Concept.',
      '',
      `• Porte do veículo: ${vehicle}`,
    ];

    if (carModel) lines.push(`• Modelo: ${carModel}`);
    if (clientCity) lines.push(`• Cidade: ${clientCity}`);

    if (services.length) {
      lines.push(`• Serviços de interesse: ${services.join(', ')}`);
    }

    const message = encodeURIComponent(lines.join('\n'));
    return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${message}`;
  };

  const updateSummary = () => {
    const vehicle = getSelectedVehicle();
    const services = getSelectedServices();

    summaryVehicle.textContent = vehicle;
    summaryServices.innerHTML = '';

    if (services.length === 0) {
      const li = document.createElement('li');
      li.className = 'summary-empty';
      li.textContent = 'Nenhum serviço selecionado';
      summaryServices.appendChild(li);
    } else {
      if (quoteError) quoteError.hidden = true;
      services.forEach((service) => {
        const li = document.createElement('li');
        li.textContent = service;
        summaryServices.appendChild(li);
      });
    }

    syncServiceCardButtons(services);
    whatsappBtn.setAttribute('href', buildWhatsappUrl());
  };

  form.addEventListener('change', updateSummary);
  form.addEventListener('input', updateSummary);

  whatsappBtn.addEventListener('click', (event) => {
    const services = getSelectedServices();
    if (services.length === 0) {
      event.preventDefault();
      if (quoteError) quoteError.hidden = false;
      return;
    }
    whatsappBtn.setAttribute('href', buildWhatsappUrl());
  });

  selectServiceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceName = btn.getAttribute('data-service');
      const checkbox = Array.from(form.querySelectorAll('input[name="services"]')).find(
        (input) => input.value === serviceName
      );
      if (checkbox) {
        checkbox.checked = true;
        updateSummary();
      }
      const target = document.getElementById('agendamento');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  updateSummary();
}

function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
}
