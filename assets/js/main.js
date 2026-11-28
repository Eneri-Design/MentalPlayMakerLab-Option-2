/* ==========================================================================
   Mental Playmaker Lab — Interactive UI, Booking, Blog Loader & Chatbot
   ========================================================================== */

const MPL_CONFIG = {
  contactEmail: 'info@mentalplaymakerlab.com',
  whatsappNumber: '27734576037',
  // Update with your exact Calendly booking link when ready:
  calendlyUrl: 'https://calendly.com/mentalplaymakerlab/15min'
};

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initScrollEffects();
  initVideoCard();
  initMobileDrawer();
  initRevealAnimations();
  initScrollTopButton();
  initTabGroups();
  initContrastToggle();
  initDiagnosticTool();
  initBookingModal();
  initLabPosts();
  initModals();
  initContactForm();
  initLazyMap();
  initChatbot();
});

/* 1. Sticky Header State */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* 1b. Scroll progress line + gentle hero parallax */
function initScrollEffects() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  const heroMedia = document.querySelector('.hero__media');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = window.scrollY;
    bar.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    if (heroMedia && !reduce && y < window.innerHeight * 1.2) {
      heroMedia.style.setProperty('--py', `${(-y * 0.12).toFixed(1)}px`);
    }
    ticking = false;
  };

  update();
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('resize', update);
}

/* 1c. Video: loads on demand, custom play button */
function initVideoCard() {
  document.querySelectorAll('[data-video-card]').forEach((card) => {
    const video = card.querySelector('video');
    const play = card.querySelector('[data-video-play]');
    if (!video || !play) return;

    play.addEventListener('click', () => {
      video.controls = true;
      video.play().catch(() => { video.controls = true; });
      play.classList.add('is-hidden');
      video.focus();
    });

    video.addEventListener('ended', () => {
      video.controls = false;
      video.load();
      play.classList.remove('is-hidden');
    });
  });
}

/* 2. Accessible Mobile Navigation Drawer */
function initMobileDrawer() {
  const toggle = document.querySelector('[data-mobile-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (!toggle || !drawer) return;

  const setOpen = (open) => {
    drawer.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    setOpen(!drawer.classList.contains('is-open'));
  });

  drawer.querySelectorAll('a, button').forEach((item) => {
    item.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

/* 3. Scroll-Triggered Reveal Animations */
function initRevealAnimations() {
  const nodes = document.querySelectorAll('[data-reveal]');
  if (!nodes.length) return;

  if (!('IntersectionObserver' in window)) {
    nodes.forEach((n) => n.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  nodes.forEach((node) => observer.observe(node));
}

/* 4. Scroll-to-Top Button */
function initScrollTopButton() {
  const btn = document.querySelector('[data-scroll-top]');
  if (!btn) return;

  const toggle = () => {
    btn.classList.toggle('is-visible', window.scrollY > 420);
  };
  toggle();
  window.addEventListener('scroll', toggle, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* 5. Reusable Tab Groups */
function initTabGroups() {
  document.querySelectorAll('[data-tab-group]').forEach((group) => {
    const triggers = group.querySelectorAll('[data-tab-target]');
    const panels = group.querySelectorAll('[data-tab-panel]');

    const activate = (id) => {
      triggers.forEach((btn) => {
        const active = btn.getAttribute('data-tab-target') === id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      panels.forEach((panel) => {
        const match = panel.getAttribute('data-tab-panel') === id;
        panel.hidden = !match;
      });
    };

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        activate(btn.getAttribute('data-tab-target'));
      });
    });

    const hash = window.location.hash.replace('#', '');
    if (hash && group.querySelector(`[data-tab-target="${hash}"]`)) {
      activate(hash);
    }
  });
}

/* 6. Problem vs. Solution Toggle on Home */
function initContrastToggle() {
  const wrapper = document.querySelector('[data-contrast-toggle]');
  if (!wrapper) return;

  const buttons = wrapper.querySelectorAll('[data-contrast-btn]');
  const panes = wrapper.querySelectorAll('[data-contrast-pane]');
  const toggle = wrapper.querySelector('.contrast-toggle');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-contrast-btn');
      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (toggle) toggle.style.setProperty('--idx', target === 'solution' ? 1 : 0);
      panes.forEach((p) => {
        p.hidden = p.getAttribute('data-contrast-pane') !== target;
      });
    });
  });
}

/* 7. Interactive Blueprint Readiness Self-Check */
function initDiagnosticTool() {
  const box = document.querySelector('[data-diagnostic]');
  if (!box) return;

  const options = box.querySelectorAll('[data-diag-choice]');
  const resultTitle = box.querySelector('[data-diag-title]');
  const resultText = box.querySelector('[data-diag-text]');
  const resultWaLink = box.querySelector('[data-diag-link]');
  const resultCalLink = box.querySelector('[data-diag-calendly]');

  const recommendations = {
    perceptual: {
      title: 'Start with Perceptual Integrity — Remove Distortion',
      text: 'When stakes rise and reality feels compressed or noisy, recalibrating attention and interpretation restores clear decision-making before execution begins.',
      waHref: `https://wa.me/${MPL_CONFIG.whatsappNumber}?text=Hi%20Ian%2C%20I%E2%80%99d%20like%20to%20book%20a%20free%2015-minute%20call%20focused%20on%20Perceptual%20Integrity.`
    },
    execution: {
      title: 'Start with Execution Integrity — Remove Hesitation',
      text: 'When you already know what to do but freeze or delay under operational weight, training committed action aligns perception with real-time execution.',
      waHref: `https://wa.me/${MPL_CONFIG.whatsappNumber}?text=Hi%20Ian%2C%20I%E2%80%99d%20like%20to%20book%20a%20free%2015-minute%20call%20focused%20on%20Execution%20Integrity.`
    },
    identity: {
      title: 'Start with Self-Image Integrity — Remove Collapse',
      text: 'When cumulative pressure, setbacks, or high expectations erode consistency over time, containing identity keeps your standards stable across every cycle.',
      waHref: `https://wa.me/${MPL_CONFIG.whatsappNumber}?text=Hi%20Ian%2C%20I%E2%80%99d%20like%20to%20book%20a%20free%2015-minute%20call%20focused%20on%20Self-Image%20Integrity.`
    }
  };

  if (resultCalLink) resultCalLink.href = MPL_CONFIG.calendlyUrl;

  options.forEach((opt) => {
    opt.addEventListener('click', () => {
      const key = opt.getAttribute('data-diag-choice');
      options.forEach((o) => o.classList.toggle('is-selected', o === opt));
      const data = recommendations[key];
      if (data && resultTitle && resultText && resultWaLink) {
        resultTitle.textContent = data.title;
        resultText.textContent = data.text;
        resultWaLink.setAttribute('href', data.waHref);
      }
    });
  });
}

/* 8. Dual Booking Modal (WhatsApp OR Calendly) */
function initBookingModal() {
  // Inject unified booking modal once so every page supports WhatsApp + Calendly
  if (!document.getElementById('booking-modal')) {
    const modal = document.createElement('div');
    modal.id = 'booking-modal';
    modal.className = 'modal-backdrop';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'booking-modal-title');
    modal.innerHTML = `
      <div class="modal-dialog">
        <button type="button" class="modal-close" data-modal-close aria-label="Close">✕</button>
        <span class="eyebrow">Free 15-Minute Discovery Call</span>
        <h2 id="booking-modal-title">Choose How You Prefer to Book</h2>
        <p style="color: var(--ink-secondary);">Sessions are available online worldwide or in person in Centurion, Gauteng. Select your preferred booking method:</p>
        <div class="booking-grid">
          <div class="booking-option-card">
            <div>
              <span class="card__tag">Instant chat</span>
              <h3>Book via WhatsApp</h3>
              <p style="font-size: 0.9rem; color: var(--ink-secondary);">Message Ian directly on WhatsApp (+27 73 457 6037) to lock in a time or ask quick questions.</p>
            </div>
            <a href="https://wa.me/${MPL_CONFIG.whatsappNumber}?text=Hi%20Ian%2C%20I%E2%80%99d%20like%20to%20book%20a%20free%2015-minute%20discovery%20call." target="_blank" rel="noopener" class="btn btn--primary btn--sm">Continue on WhatsApp</a>
          </div>
          <div class="booking-option-card" style="background: var(--bg-dark); color: #ffffff; border-color: var(--bg-dark);">
            <div>
              <span class="card__tag" style="color: var(--accent-yellow);">Self-serve calendar</span>
              <h3>Schedule on Calendly</h3>
              <p style="font-size: 0.9rem; color: var(--ink-on-dark-muted);">Pick an available slot directly in your own time zone via Calendly.</p>
            </div>
            <a href="${MPL_CONFIG.calendlyUrl}" target="_blank" rel="noopener" class="btn btn--yellow btn--sm">Open Calendly Scheduler</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  document.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const modal = document.getElementById('booking-modal');
      if (modal) {
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
      }
    });
  });

  document.querySelectorAll('[data-calendly-link]').forEach((el) => {
    el.setAttribute('href', MPL_CONFIG.calendlyUrl);
  });
}

/* 9. Dynamic Blog Loader & Filter for The Lab (reads assets/data/posts.json) */
async function initLabPosts() {
  const grid = document.querySelector('[data-lab-grid]');
  if (!grid) return;

  const fallbackPosts = [
    {
      id: 'dricus',
      title: 'Military Strategy & Special Forces Mentality Coaching with “Still Knocks” Dricus Du Plessis',
      category: 'Leadership & Business',
      filterTags: ['leadership', 'sport'],
      date: '20 Jan 2025',
      author: 'Ian',
      image: 'assets/images/athlete-male.jpg',
      imageAlt: 'Elite combat sports mentality and strategy',
      excerpt: 'In the world of elite competition — whether on the battlefield or in the cage — success is determined by more than physical ability. How military strategy, Battle Handling, and Clean Language translate into championship mental preparation.',
      videoUrl: 'https://www.youtube.com/watch?v=xtmTrYPg2mc',
      externalArticleUrl: 'https://www.dailymaverick.co.za/article/2025-01-30-strickland-begins-psychological-warfare-with-du-plessis-as-title-fight-beckons/',
      externalArticleLabel: 'Dricus Du Plessis’s understanding of performance in high-stress environments',
      body: [
        'In the world of elite competition, whether on the battlefield or in the cage, success is determined by more than just physical ability—it’s about mental dominance.',
        'Our coaching sessions combine the hybrid application of Military Strategy, Special Forces Mentality, and Clean Language alongside specialised kinesiology.'
      ]
    },
    {
      id: 'hybrid-learning',
      title: 'Hybrid Learning for Hybrid Living',
      category: 'Perceptual Integrity · Sport',
      filterTags: ['perceptual', 'sport'],
      date: '28 Oct 2024',
      author: 'Ian',
      image: 'assets/images/coaching-session.jpg',
      imageAlt: 'Hybrid learning across sport and leadership',
      excerpt: '“Hybrid learning for hybrid living” captures Mental Playmaker Lab’s multidisciplinary approach — combining Special Forces mentality, warfare strategy, Clean Language, and specialised kinesiology.',
      body: [
        '“Hybrid learning for hybrid living” reflects Mental Playmaker Lab’s commitment to cross-domain performance integrity.'
      ]
    }
  ];

  let posts = fallbackPosts;
  try {
    const res = await fetch('assets/data/posts.json');
    if (res.ok) {
      const data = await res.json();
      posts = Array.isArray(data) ? data : (data.items || fallbackPosts);
    }
  } catch (_) {
    // Fallback used cleanly when opened offline via file://
  }

  grid.innerHTML = posts.map((post) => `
    <article id="${escapeHtml(post.id)}" class="card" data-lab-category="${escapeHtml((post.filterTags || []).join(','))}">
      <div class="card__media">
        <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.imageAlt || post.title)}" loading="lazy">
      </div>
      <div class="card__body">
        <span class="card__tag">${escapeHtml(post.category)} · ${escapeHtml(post.date)} · By ${escapeHtml(post.author || 'Ian')}</span>
        <h2 class="card__title">${escapeHtml(post.title)}</h2>
        <p class="card__text">${escapeHtml(post.excerpt)}</p>
        <div class="card__footer">
          <button type="button" class="btn btn--primary btn--sm" data-read-post="${escapeHtml(post.id)}">Read Article</button>
          ${post.videoUrl ? `<a href="${escapeHtml(post.videoUrl)}" target="_blank" rel="noopener" style="font-size: 0.85rem; font-weight: 600;">Watch Video ↗</a>` : ''}
        </div>
      </div>
    </article>
  `).join('');

  // Wire filters
  const buttons = document.querySelectorAll('[data-lab-filter]');
  const cards = grid.querySelectorAll('[data-lab-category]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-lab-filter');
      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
      cards.forEach((card) => {
        const cats = (card.getAttribute('data-lab-category') || '').split(',');
        card.hidden = !(filter === 'all' || cats.includes(filter));
      });
    });
  });

  // Wire dynamic article reader modal
  const readerModal = document.getElementById('article-reader-modal');
  if (readerModal) {
    grid.querySelectorAll('[data-read-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const post = posts.find((p) => p.id === btn.getAttribute('data-read-post'));
        if (!post) return;
        readerModal.querySelector('[data-reader-meta]').textContent = `${post.category} · ${post.date}`;
        readerModal.querySelector('[data-reader-title]').textContent = post.title;
        const bodyEl = readerModal.querySelector('[data-reader-body]');
        bodyEl.innerHTML = (post.body || []).map((para) => `<p>${escapeHtml(para)}</p>`).join('');
        if (post.externalArticleUrl) {
          bodyEl.innerHTML += `<p><a href="${escapeHtml(post.externalArticleUrl)}" target="_blank" rel="noopener" style="text-decoration: underline; font-weight: 600;">${escapeHtml(post.externalArticleLabel || 'Related Reference')} ↗</a></p>`;
        }
        const videoLink = readerModal.querySelector('[data-reader-video]');
        if (videoLink) {
          if (post.videoUrl) {
            videoLink.hidden = false;
            videoLink.href = post.videoUrl;
          } else {
            videoLink.hidden = true;
          }
        }
        readerModal.hidden = false;
        document.body.style.overflow = 'hidden';
      });
    });
  }
}

/* 10. Accessible Modals */
function initModals() {
  const closeModal = (modal) => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-modal-open]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const id = trigger.getAttribute('data-modal-open');
      const modal = document.getElementById(id);
      if (!modal) return;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  document.addEventListener('click', (e) => {
    const backdrop = e.target.closest('.modal-backdrop');
    if (backdrop && (e.target === backdrop || e.target.closest('[data-modal-close]'))) {
      closeModal(backdrop);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(closeModal);
    }
  });
}

/* 11. Contact Form -> Direct Email Delivery to info@mentalplaymakerlab.com + Fallback */
function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const feedback = form.querySelector('[data-form-feedback]');
  const statusText = form.querySelector('[data-form-status]');
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const name = form.querySelector('[name="name"]').value.trim();
    const email = form.querySelector('[name="email"]').value.trim();
    const phone = form.querySelector('[name="phone"]').value.trim();
    const focus = form.querySelector('[name="focus"]').value;
    const message = form.querySelector('[name="message"]').value.trim();

    const summary = `Hello Ian, my name is ${name} (${email}${phone ? ', ' + phone : ''}). Area of interest: ${focus}. ${message}`;
    const mailtoHref = `mailto:${MPL_CONFIG.contactEmail}?subject=${encodeURIComponent('Mental Playmaker Lab Inquiry — ' + focus)}&body=${encodeURIComponent(summary)}`;
    const waHref = `https://wa.me/${MPL_CONFIG.whatsappNumber}?text=${encodeURIComponent(summary)}`;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    let sentViaEndpoint = false;
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${MPL_CONFIG.contactEmail}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone: phone || 'Not provided',
          area_of_interest: focus,
          message,
          _subject: `Mental Playmaker Lab Inquiry — ${focus}`
        })
      });
      if (response.ok) sentViaEndpoint = true;
    } catch (_) {
      sentViaEndpoint = false;
    }

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Inquiry to info@mentalplaymakerlab.com';
    }

    if (feedback) {
      feedback.hidden = false;
      if (statusText) {
        statusText.textContent = sentViaEndpoint
          ? `Thank you, ${name}. Your inquiry has been sent directly to ${MPL_CONFIG.contactEmail}. You can also message via WhatsApp or schedule on Calendly right away:`
          : `Your inquiry for ${MPL_CONFIG.contactEmail} is prepared below (direct email relay activates once hosted on your live domain). Send immediately via Email Draft, WhatsApp, or Calendly:`;
      }
      const mailLink = feedback.querySelector('[data-mailto-handoff]');
      const waLink = feedback.querySelector('[data-wa-handoff]');
      const calLink = feedback.querySelector('[data-calendly-link]');
      if (mailLink) mailLink.href = mailtoHref;
      if (waLink) waLink.href = waHref;
      if (calLink) calLink.href = MPL_CONFIG.calendlyUrl;
    }

    if (sentViaEndpoint) form.reset();
  });
}

/* 12. Click-to-Load Map */
function initLazyMap() {
  const btn = document.querySelector('[data-load-map]');
  const container = document.querySelector('[data-map-container]');
  if (!btn || !container) return;

  btn.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.title = 'Centurion, Gauteng — Mental Playmaker Lab';
    iframe.src = 'https://www.google.com/maps?q=Centurion,Gauteng,South+Africa&output=embed';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.minHeight = '340px';
    iframe.style.border = '0';
    iframe.loading = 'lazy';
    container.innerHTML = '';
    container.appendChild(iframe);
  });
}

/* 13. Mental Playmaker Lab Interactive Chatbot Assistant */
function initChatbot() {
  if (document.getElementById('mpl-chatbot')) return;

  const floating = document.querySelector('.floating-actions');
  if (!floating) return;

  // Add Chatbot trigger pill next to WhatsApp
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'chat-trigger-pill';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'mpl-chatbot');
  trigger.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffd60a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
    <span>Ask Lab AI</span>
  `;
  floating.insertBefore(trigger, floating.querySelector('.whatsapp-pill'));

  const panel = document.createElement('aside');
  panel.id = 'mpl-chatbot';
  panel.className = 'chatbot-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Mental Playmaker Assistant');
  panel.innerHTML = `
    <div class="chatbot-header">
      <div>
        <strong>Mental Playmaker Assistant</strong>
        <small>Instant Guide · Protocols &amp; Booking</small>
      </div>
      <button type="button" class="chatbot-close" aria-label="Close chat">✕</button>
    </div>
    <div class="chatbot-messages" data-chat-log>
      <div class="chat-msg chat-msg--bot">
        Welcome to Mental Playmaker Lab. Ask me about our 3 Integrity Layers, session pricing, Ian’s background, or how to book via WhatsApp or Calendly.
      </div>
    </div>
    <div class="chatbot-chips">
      <button type="button" class="chat-chip" data-chat-q="What are the 3 layers?">3 Layers</button>
      <button type="button" class="chat-chip" data-chat-q="How much do sessions cost?">Pricing</button>
      <button type="button" class="chat-chip" data-chat-q="How do I book a call?">Book Call</button>
      <button type="button" class="chat-chip" data-chat-q="Who is Ian?">About Ian</button>
    </div>
    <form class="chatbot-form" data-chat-form>
      <input type="text" placeholder="Ask a question..." aria-label="Ask a question" required>
      <button type="submit">Send</button>
    </form>
  `;
  document.body.appendChild(panel);

  const log = panel.querySelector('[data-chat-log]');
  const closeBtn = panel.querySelector('.chatbot-close');
  const form = panel.querySelector('[data-chat-form]');
  const input = form.querySelector('input');

  const toggleChat = (open) => {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
  };

  trigger.addEventListener('click', () => toggleChat(panel.hidden));
  closeBtn.addEventListener('click', () => toggleChat(false));

  const appendMessage = (text, who) => {
    const div = document.createElement('div');
    div.className = `chat-msg chat-msg--${who}`;
    div.innerHTML = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  };

  const getReply = (q) => {
    const s = q.toLowerCase();
    if (s.includes('price') || s.includes('cost') || s.includes('invest') || s.includes('how much') || s.includes('rand') || s.includes('usd')) {
      return 'We offer two tracks (online worldwide or in-person in Centurion):<br>• <strong>60-Minute Session:</strong> R 1,100 / USD 200<br>• <strong>Full Performance Protocol:</strong> R 10,500 / USD 1,450<br>Start with a free 15-minute discovery call.';
    }
    if (s.includes('book') || s.includes('call') || s.includes('calendly') || s.includes('whatsapp') || s.includes('schedule')) {
      return `You can book your free 15-minute call via <a href="https://wa.me/${MPL_CONFIG.whatsappNumber}" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:600;">WhatsApp (+27 73 457 6037)</a> or <a href="${MPL_CONFIG.calendlyUrl}" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:600;">Calendly</a>.`;
    }
    if (s.includes('layer') || s.includes('blueprint') || s.includes('protocol') || s.includes('perceptual') || s.includes('execution')) {
      return 'The Mental Playmaker Blueprint has 3 integrated layers:<br>1. <strong>Perceptual Integrity</strong> (Remove Distortion)<br>2. <strong>Execution Integrity</strong> (Remove Hesitation)<br>3. <strong>Self-Image Integrity</strong> (Remove Collapse)<br>Explore them on <a href="protocols.html" style="text-decoration:underline;font-weight:600;">Protocols</a>.';
    }
    if (s.includes('ian') || s.includes('founder') || s.includes('special forces') || s.includes('dricus')) {
      return 'Ian is a former Senior Officer in the South African Special Forces (18+ years military experience), specialised kinesiologist, Clean Language practitioner, and ISTA Temple Arts practitioner—coaching UFC champions like Dricus Du Plessis, elite athletes, and executives.';
    }
    if (s.includes('email') || s.includes('contact') || s.includes('where') || s.includes('location') || s.includes('online')) {
      return `Sessions run <strong>online worldwide</strong> or <strong>in person in Centurion, Gauteng</strong>. Email <a href="mailto:${MPL_CONFIG.contactEmail}" style="text-decoration:underline;font-weight:600;">${MPL_CONFIG.contactEmail}</a> or visit the <a href="contact.html" style="text-decoration:underline;font-weight:600;">Contact page</a>.`;
    }
    return `Mental Playmaker Lab develops performance integrity under load across sport, business, leadership, and relationships. Would you like to check <a href="protocols.html" style="text-decoration:underline;font-weight:600;">Protocols</a> or book via <a href="https://wa.me/${MPL_CONFIG.whatsappNumber}" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:600;">WhatsApp</a> / <a href="${MPL_CONFIG.calendlyUrl}" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:600;">Calendly</a>?`;
  };

  const handleQuestion = (q) => {
    if (!q.trim()) return;
    appendMessage(escapeHtml(q), 'user');
    const typing = document.createElement('div');
    typing.className = 'chat-msg chat-msg--bot chat-msg--typing';
    typing.setAttribute('aria-label', 'Assistant is typing');
    typing.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      typing.remove();
      appendMessage(getReply(q), 'bot');
    }, 650);
  };

  panel.querySelectorAll('[data-chat-q]').forEach((chip) => {
    chip.addEventListener('click', () => handleQuestion(chip.getAttribute('data-chat-q')));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    handleQuestion(val);
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
