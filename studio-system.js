/* Opt-in magnetic gesture, dock clearance, Celestial Atlas (Sky + Liquid Aperture), and rebuilt Dock.
   Bounded, pointer-event driven, zero continuous animation loops when idle or offscreen. */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;

  /* ---------- 1. Phase 02 Magnetic Gesture ([data-zcs-magnetic]) ---------- */
  document.querySelectorAll('.zcs-experience [data-zcs-magnetic]').forEach(el => {
    const reset = () => {
      el.style.removeProperty('--zcs-x');
      el.style.removeProperty('--zcs-y');
    };
    el.addEventListener('pointermove', e => {
      if (motion.matches || !pointer.matches || e.pointerType !== 'mouse') return reset();
      const r = el.getBoundingClientRect();
      el.style.setProperty('--zcs-x', Math.max(-6, Math.min(6, (e.clientX - r.left - r.width / 2) * 0.08)) + 'px');
      el.style.setProperty('--zcs-y', Math.max(-4, Math.min(4, (e.clientY - r.top - r.height / 2) * 0.08)) + 'px');
    });
    el.addEventListener('pointerleave', reset);
    el.addEventListener('blur', reset);
    motion.addEventListener?.('change', reset);
  });

  /* ---------- 2. Bottom-Dock Clearance Measurement & Focus Guard ---------- */
  const dockEl = document.querySelector('.zcs-dock') || document.querySelector('.dock');
  let dockOccupied = 0;

  const measureDock = () => {
    if (!dockEl) {
      dockOccupied = 0;
      root.style.removeProperty('--zcs-dock-occupied');
      return;
    }
    const cs = getComputedStyle(dockEl);
    if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') {
      dockOccupied = 0;
      root.style.setProperty('--zcs-dock-occupied', '0px');
      return;
    }
    const bottomGap = parseFloat(cs.bottom) || 0;
    dockOccupied = Math.ceil(dockEl.offsetHeight + bottomGap);
    root.style.setProperty('--zcs-dock-occupied', dockOccupied + 'px');
  };

  if (dockEl) {
    measureDock();
    window.addEventListener('resize', measureDock, { passive: true });
    window.visualViewport?.addEventListener('resize', measureDock, { passive: true });
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(measureDock).observe(dockEl);
    }
  }

  const ensureClearOfDock = target => {
    if (!(target instanceof Element) || document.activeElement !== target || !dockOccupied) return;
    const clearance = dockOccupied + 28;
    const safeBottom = window.innerHeight - clearance;
    const rect = target.getBoundingClientRect();
    if (rect.bottom > safeBottom) {
      window.scrollBy({
        top: Math.ceil(rect.bottom - safeBottom),
        behavior: motion.matches ? 'auto' : 'smooth'
      });
    }
  };

  document.querySelectorAll('.zcs-experience').forEach(section => {
    section.addEventListener('focusin', e => {
      const target = e.target;
      if (!(target instanceof Element) || !dockOccupied) return;
      requestAnimationFrame(() => ensureClearOfDock(target));
      setTimeout(() => ensureClearOfDock(target), 260);
    });
  });

  /* ---------- 3. Rebuilt Navigation Dock (.zcs-dock) ---------- */
  const zcsDock = document.querySelector('.zcs-dock');
  if (zcsDock) {
    const track = zcsDock.querySelector('.zcs-dock-track');
    const indicator = zcsDock.querySelector('.zcs-dock-indicator');
    const links = [...zcsDock.querySelectorAll('.zcs-dock-link')];
    const homeBtn = zcsDock.querySelector('.zcs-dock-home');
    let activeLink = links.find(l => l.hasAttribute('aria-current')) || null;

    const moveIndicator = link => {
      if (!indicator || !track) return;
      if (!link) {
        indicator.style.setProperty('--ind-o', '0');
        return;
      }
      const tr = track.getBoundingClientRect();
      const lr = link.getBoundingClientRect();
      indicator.style.setProperty('--ind-x', Math.round(lr.left - tr.left) + 'px');
      indicator.style.setProperty('--ind-w', Math.round(lr.width) + 'px');
      indicator.style.setProperty('--ind-o', '1');
    };

    const setActiveDock = link => {
      activeLink = link;
      links.forEach(l => {
        if (l === link) l.setAttribute('aria-current', l.dataset.zcsPage === 'true' ? 'page' : 'location');
        else if (l.dataset.zcsPage !== 'true') l.removeAttribute('aria-current');
      });
      if (!zcsDock.matches(':hover, :focus-within')) moveIndicator(activeLink);
    };

    /* Magnetic response (mouse + fine pointer only; disabled under reduced motion) */
    const bindDockMagnetic = el => {
      if (!el) return;
      const reset = () => {
        el.style.removeProperty('--zcs-dx');
        el.style.removeProperty('--zcs-dy');
      };
      el.addEventListener('pointermove', e => {
        if (motion.matches || !pointer.matches || e.pointerType !== 'mouse') return reset();
        const r = el.getBoundingClientRect();
        const dx = Math.max(-4, Math.min(4, ((e.clientX - r.left) / r.width - 0.5) * 8));
        const dy = Math.max(-3, Math.min(3, ((e.clientY - r.top) / r.height - 0.5) * 6));
        el.style.setProperty('--zcs-dx', dx.toFixed(2) + 'px');
        el.style.setProperty('--zcs-dy', dy.toFixed(2) + 'px');
      });
      el.addEventListener('pointerleave', reset);
      el.addEventListener('blur', reset);
      motion.addEventListener?.('change', reset);
    };

    bindDockMagnetic(homeBtn);
    links.forEach(link => {
      bindDockMagnetic(link);
      link.addEventListener('pointerenter', () => moveIndicator(link));
      link.addEventListener('focus', () => moveIndicator(link));
    });
    zcsDock.addEventListener('pointerleave', () => moveIndicator(activeLink));
    zcsDock.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (!zcsDock.contains(document.activeElement)) moveIndicator(activeLink);
      });
    });

    /* Scroll-spy for same-page sections on index.html */
    const sectionPairs = links
      .map(link => {
        const id = link.dataset.zcsSection;
        const sec = id ? document.getElementById(id) : null;
        return sec ? { link, sec } : null;
      })
      .filter(Boolean);

    if (sectionPairs.length && typeof IntersectionObserver === 'function') {
      const spy = new IntersectionObserver(
        entries => {
          for (const en of entries) {
            if (en.isIntersecting) {
              const pair = sectionPairs.find(p => p.sec === en.target);
              if (pair) setActiveDock(pair.link);
            }
          }
        },
        { rootMargin: '-36% 0px -52% 0px' }
      );
      sectionPairs.forEach(p => spy.observe(p.sec));
    }

    const syncIndicator = () => {
      const target = links.find(l => l.matches(':hover, :focus-visible')) || activeLink;
      moveIndicator(target);
    };
    window.addEventListener('resize', syncIndicator, { passive: true });
    if (typeof ResizeObserver === 'function' && track) {
      new ResizeObserver(syncIndicator).observe(track);
    }
    requestAnimationFrame(() => moveIndicator(activeLink));
  }

  /* ---------- 3b. Phase 04B — Client Door Commission Preselection ---------- */
  const briefForm = document.getElementById('brief-form');
  const serviceField = document.getElementById('f-service');
  if (briefForm && serviceField) {
    const SERVICE_MAP = {
      websites: { label: 'Websites & Client Portals', option: 'Client Portal / Dashboard' },
      'brand-identities': { label: 'Brand Identities', option: 'Brand Identity & Design' },
      'cinematic-ai': { label: 'Cinematic AI Productions', option: 'AI Video & Character Work' },
      'interactive-worlds': { label: 'Interactive Worlds & Experiences', option: 'Interactive Worlds & Experiences' },
      'intelligent-apps': { label: 'Intelligent Applications', option: 'Intelligent Applications' },
      'digital-assets': { label: 'Digital Assets', option: 'Content System' }
    };

    const params = new URLSearchParams(window.location.search);
    const paramSlug = (params.get('service') || '').trim().toLowerCase();
    let stored = null;
    try {
      const raw = sessionStorage.getItem('zcs-preselect');
      if (raw) stored = JSON.parse(raw);
    } catch {}

    const activeSlug = SERVICE_MAP[paramSlug]
      ? paramSlug
      : (window.location.hash === '#client-door' && stored && SERVICE_MAP[stored.service] ? stored.service : '');

    if (activeSlug) {
      const entry = SERVICE_MAP[activeSlug];
      /* Ensure sessionStorage reflects URL-driven arrivals as well as click arrivals */
      if (!stored || stored.service !== activeSlug) {
        try {
          sessionStorage.setItem('zcs-preselect', JSON.stringify({
            service: activeSlug,
            label: entry.label,
            formOption: entry.option,
            source: 'url'
          }));
        } catch {}
      }

      /* Apply matching option on the existing #f-service select */
      const matchOpt = [...serviceField.options].find(
        o => o.text.replace(/\s+/g, ' ').trim() === entry.option || o.value === entry.option
      );
      if (matchOpt) {
        serviceField.value = matchOpt.value || matchOpt.text;
        serviceField.dispatchEvent(new Event('change', { bubbles: true }));
      }

      /* Render a subtle, clearable preselection notice inside the Client Door card */
      let note = document.getElementById('zcsPreselectNotice');
      if (!note) {
        note = document.createElement('div');
        note.id = 'zcsPreselectNotice';
        note.className = 'zcs-preselect-notice';
        note.setAttribute('role', 'status');
        note.innerHTML =
          '<span><strong>Preselected from Services:</strong> <span data-zcs-preselect-label></span></span>' +
          '<button type="button" class="zcs-preselect-clear" aria-label="Clear preselected service">Clear</button>';
        briefForm.insertBefore(note, briefForm.firstChild);
        note.querySelector('.zcs-preselect-clear').addEventListener('click', () => {
          try { sessionStorage.removeItem('zcs-preselect'); } catch {}
          serviceField.value = '';
          serviceField.dispatchEvent(new Event('change', { bubbles: true }));
          note.remove();
          if (params.has('service')) {
            params.delete('service');
            const clean = window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash;
            try { history.replaceState(null, '', clean); } catch {}
          }
        });
      }
      const labelEl = note.querySelector('[data-zcs-preselect-label]');
      if (labelEl) labelEl.textContent = entry.label;
    }

    /* ---------- 3c. Client Door: Opt-In Draft Privacy + Honest Four-State Intake ---------- */
    if (briefForm.hasAttribute('data-zcs-door-managed')) {
      const doorCard = briefForm.closest('.zcs-door-card');
      const stateBadge = document.getElementById('door-state-badge');
      const output = document.getElementById('brief-output');
      const result = document.getElementById('brief-text');
      const briefTitle = document.getElementById('brief-title');
      const briefLead = document.getElementById('brief-lead');
      const briefFallback = document.getElementById('brief-fallback');
      const briefStatus = document.getElementById('brief-status');
      const submitBtn = document.getElementById('brief-submit');
      const retryBtn = document.getElementById('retry-brief');
      const copyBtn = document.getElementById('copy-brief');
      const editBtn = document.getElementById('edit-brief');
      const optIn = document.getElementById('f-save-draft');
      const deleteBtn = document.getElementById('delete-saved-draft');
      const privacyStatus = document.getElementById('draft-privacy-status');

      /* Versioned consent key (Dec 20 correction): the legacy 'zcs-client-door-draft' key
         predates opt-in saving, so drafts stored under it were auto-saved without consent.
         That key is intentionally never read here — legacy drafts are NOT migrated and
         are never treated as explicitly authorized. Only this fresh key is used.
         Privacy housekeeping (Dec 20, Dominic's review): the obsolete legacy key is also
         actively deleted on load, so personal details from the pre-consent era are not
         left sitting in a returning visitor's browser. */
      try { localStorage.removeItem('zcs-client-door-draft'); } catch {}
      const DRAFT_KEY = 'zcs-client-door-draft-v2-consented';
      const DRAFT_FIELDS = ['name', 'business', 'service', 'timeline', 'budget', 'contact', 'details'];
      let doorState = 'assembling';
      let lastPayload = null;
      let isSubmitting = false;

      const setDoorState = next => {
        doorState = next;
        if (doorCard) doorCard.setAttribute('data-door-state', next);
        if (stateBadge) {
          const labels = {
            assembling: 'Assembling your brief',
            sending: 'Sending to Parlay’s desk…',
            sent: 'Submitted · Accepted by the form provider',
            failed: 'Delivery failed · Brief preserved'
          };
          stateBadge.textContent = labels[next] || labels.assembling;
        }
      };

      const hasSavedDraft = () => {
        try { return localStorage.getItem(DRAFT_KEY) !== null; } catch { return false; }
      };

      const syncDraftUI = () => {
        if (deleteBtn) deleteBtn.hidden = !hasSavedDraft();
      };

      const writeDraftIfOptedIn = () => {
        if (!optIn || !optIn.checked) return;
        const data = {};
        for (const k of DRAFT_FIELDS) {
          const el = briefForm.elements[k];
          if (el) data[k] = el.value;
        }
        try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch {}
        syncDraftUI();
      };

      const deleteSavedDraft = announce => {
        try { localStorage.removeItem(DRAFT_KEY); } catch {}
        if (optIn) optIn.checked = false;
        syncDraftUI();
        if (announce && privacyStatus) {
          privacyStatus.textContent = 'Saved brief deleted from this device.';
        }
      };

      /* Restore ONLY if a saved draft already exists from a prior explicit opt-in */
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw !== null) {
          const saved = JSON.parse(raw);
          if (saved && typeof saved === 'object') {
            for (const k of DRAFT_FIELDS) {
              if (k === 'service' && activeSlug) continue; /* keep explicit Services preselection */
              const el = briefForm.elements[k];
              if (el && typeof saved[k] === 'string' && saved[k] !== '') el.value = saved[k];
            }
            if (optIn) optIn.checked = true;
          }
        }
      } catch {}
      syncDraftUI();

      if (optIn) {
        optIn.addEventListener('change', () => {
          if (optIn.checked) {
            writeDraftIfOptedIn();
            if (privacyStatus) privacyStatus.textContent = 'Draft saving is on for this device. Only your form fields are stored.';
          } else {
            deleteSavedDraft(true);
          }
        });
      }

      if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
          deleteSavedDraft(true);
          optIn?.focus();
        });
      }

      briefForm.addEventListener('input', e => {
        if (e.target === optIn) return;
        writeDraftIfOptedIn();
      });
      briefForm.addEventListener('change', e => {
        if (e.target === optIn) return;
        writeDraftIfOptedIn();
      });

      /* Field-bound accessible validation */
      const requiredDefs = [
        { id: 'f-name', errId: 'err-f-name', msg: 'Please enter your name so Parlay knows who is knocking.' },
        { id: 'f-service', errId: 'err-f-service', msg: 'Please choose what you need before sending your brief.' },
        { id: 'f-details', errId: 'err-f-details', msg: 'Please share a line or two about the project.' },
        { id: 'f-contact', errId: 'err-f-contact', msg: 'Please leave an email or an @handle so Parlay can reach you.' }
      ];

      const setFieldError = (field, errEl, message) => {
        if (!field || !errEl) return;
        if (message) {
          field.setAttribute('aria-invalid', 'true');
          errEl.textContent = message;
          errEl.hidden = false;
        } else {
          field.removeAttribute('aria-invalid');
          errEl.textContent = '';
          errEl.hidden = true;
        }
      };

      requiredDefs.forEach(({ id, errId }) => {
        const field = document.getElementById(id);
        const errEl = document.getElementById(errId);
        if (!field || !errEl) return;
        const clear = () => {
          if (String(field.value || '').trim()) setFieldError(field, errEl, '');
        };
        field.addEventListener('input', clear);
        field.addEventListener('change', clear);
      });

      const deliverPayload = async payload => {
        if (isSubmitting) return;
        isSubmitting = true;
        setDoorState('sending');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.setAttribute('aria-busy', 'true');
        }
        if (retryBtn) {
          retryBtn.hidden = true;
          retryBtn.disabled = true;
        }
        if (briefFallback) briefFallback.hidden = true;
        if (briefTitle) briefTitle.textContent = 'Sending your brief…';
        if (briefLead) {
          briefLead.textContent = 'Assembling your copy below and waiting for the form provider to accept the submission.';
        }
        if (briefStatus) briefStatus.textContent = 'Sending your brief to Parlay’s desk…';

        briefForm.hidden = true;
        if (output) output.hidden = false;
        briefTitle?.focus();

        try {
          const resp = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              'Accept': 'application/json'
            },
            body: payload
          });
          let json = null;
          try { json = await resp.json(); } catch {}

          if (resp.ok && json && json.success === true) {
            setDoorState('sent');
            if (briefTitle) briefTitle.textContent = 'Brief submitted.';
            if (briefLead) {
              briefLead.textContent = 'The form provider accepted your submission and is passing it to the studio inbox. That acceptance comes from the provider — the studio’s own confirmation is Parlay’s reply email, which follows review and Zenith’s sign-off.';
            }
            if (briefFallback) briefFallback.hidden = true;
            if (retryBtn) retryBtn.hidden = true;
            if (briefStatus) {
              briefStatus.textContent = 'Accepted by the form provider. Your personal copy stays below for your records.';
            }
          } else {
            throw new Error('delivery_failed');
          }
        } catch {
          setDoorState('failed');
          if (briefTitle) briefTitle.textContent = 'Your brief could not be delivered.';
          if (briefLead) {
            briefLead.textContent = 'The request did not reach Parlay’s desk. Your complete brief is preserved below — nothing you wrote was lost.';
          }
          if (briefFallback) briefFallback.hidden = false;
          if (retryBtn) {
            retryBtn.hidden = false;
            retryBtn.disabled = false;
          }
          if (briefStatus) {
            briefStatus.textContent = 'Not sent. Retry sending, copy your brief below, or email hello@zenithcreativestudios.com.';
          }
        } finally {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.removeAttribute('aria-busy');
          }
          briefTitle?.focus();
        }
      };

      briefForm.addEventListener('submit', e => {
        e.preventDefault();
        let firstInvalid = null;
        requiredDefs.forEach(({ id, errId, msg }) => {
          const field = document.getElementById(id);
          const errEl = document.getElementById(errId);
          const ok = field && String(field.value || '').trim().length > 0;
          setFieldError(field, errEl, ok ? '' : msg);
          if (!ok && !firstInvalid) firstInvalid = field;
        });
        if (firstInvalid) {
          setDoorState('assembling');
          firstInvalid.focus();
          return;
        }

        writeDraftIfOptedIn();

        const fd = new FormData(briefForm);
        const name = String(fd.get('name') || '').trim();
        const business = String(fd.get('business') || '').trim();
        const service = String(fd.get('service') || '').trim();
        const timeline = String(fd.get('timeline') || '').trim();
        const budget = String(fd.get('budget') || '').trim();
        const contact = String(fd.get('contact') || '').trim();
        const details = String(fd.get('details') || '').trim();

        const lines = ['A project walks through the Client Door…', '', 'Name: ' + name];
        if (business) lines.push('Business: ' + business);
        lines.push('I need: ' + service);
        if (timeline) lines.push('Timeline: ' + timeline);
        if (budget) lines.push('Budget range: ' + budget);
        if (contact) lines.push('Reach me at: ' + contact);
        lines.push('', 'The project: ' + details, '', '— Sent via the Zenith Creative Studios Client Door');

        const compiled = lines.join('\n');
        if (result) result.value = compiled;
        const msgHidden = document.getElementById('f-message');
        const subjHidden = document.getElementById('f-subject');
        if (msgHidden) msgHidden.value = compiled;
        if (subjHidden) subjHidden.value = 'Client Door brief — ' + name;

        const payload = new URLSearchParams();
        payload.set('access_key', '59cade38-8c04-4202-ad13-669e4aa8eaaa');
        payload.set('subject', 'Client Door brief — ' + name);
        payload.set('from_name', 'Zenith Creative Studios — Client Door');
        payload.set('message', compiled);
        if (contact && contact.includes('@')) payload.set('replyto', contact);

        lastPayload = payload;
        deliverPayload(payload);
      });

      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          if (lastPayload) deliverPayload(lastPayload);
        });
      }

      if (editBtn) {
        editBtn.addEventListener('click', () => {
          if (output) output.hidden = true;
          briefForm.hidden = false;
          setDoorState('assembling');
          if (briefStatus) briefStatus.textContent = '';
          document.getElementById('f-name')?.focus();
        });
      }

      if (copyBtn && result) {
        copyBtn.addEventListener('click', async () => {
          const msgByState = {
            sent: 'Copied to your clipboard. The form provider accepted your submission; Parlay’s reply email is the studio’s confirmation.',
            failed: 'Copied to your clipboard. Paste it into an email to hello@zenithcreativestudios.com or retry sending above.',
            sending: 'Copied to your clipboard while the form provider processes the submission.'
          };
          try {
            await navigator.clipboard.writeText(result.value);
            if (briefStatus) briefStatus.textContent = msgByState[doorState] || 'Copied to your clipboard.';
          } catch {
            result.focus();
            result.select();
            if (briefStatus) briefStatus.textContent = 'Your brief is selected — use your device’s Copy command.';
          }
        });
      }
    }
  }

  /* ---------- 4. Phase 03 — The Celestial Atlas (States I, II, III) ---------- */
  const atlas = document.getElementById('sky');
  if (!atlas || !atlas.classList.contains('zcs-atlas')) return;

  const DESTINATIONS = {
    work: {
      id: 'work',
      roman: 'I',
      kicker: 'I · Obsidian Gallery',
      title: 'Work',
      href: 'work.html',
      routeLabel: 'The Obsidian Gallery & Cabinet',
      desc: 'Interactive studio demonstrations, research-led UX case work, creative process, and fourteen issuer-verifiable certificates of completion kept in the Cabinet.',
      img: 'assets/orbit-preview.svg',
      imgAlt: 'Orbit Studio — interactive booking demonstration featured in the Obsidian Gallery',
      imgPos: '50% 50%',
      accent: '#F3D7B6'
    },
    services: {
      id: 'services',
      roman: 'II',
      kicker: 'II · Creative Laboratory',
      title: 'Services',
      href: 'studio.html#services',
      routeLabel: 'Studio Capabilities & AI Craft',
      desc: 'Client portals, brand identities, AI video & character direction, content systems, and interactive studio capabilities built for flat fees.',
      img: 'assets/serpent-lockup.jpg',
      imgAlt: 'Zenith Creative Studios metallic serpent mark representing precision studio services',
      imgPos: '50% 50%',
      accent: '#7B8CDE'
    },
    founder: {
      id: 'founder',
      roman: 'III',
      kicker: 'III · Editorial Intimacy',
      title: 'Founder',
      href: 'founder.html',
      routeLabel: 'The Living Editorial Portrait',
      desc: 'Meet Zenith Wilson — Agent assisted creative professional, Machine Whisperer, and author of Becoming Zenith, based in Chattanooga, Tennessee.',
      img: 'assets/zenith.webp',
      imgAlt: 'Editorial crimson portrait of founder Zenith Wilson',
      imgPos: '50% 14%',
      accent: '#D59A84'
    },
    zenscapes: {
      id: 'zenscapes',
      roman: 'IV',
      kicker: 'IV · Imagination Without Boundaries',
      title: 'ZenScapes',
      href: 'worlds.html#worlds',
      routeLabel: 'Original Worlds & Interactive Experiences',
      desc: 'Original creative worlds, interactive studies, case work, entertainment, and upcoming sealed releases — each with its own atmosphere.',
      img: 'assets/nebula-reveal.jpg',
      imgAlt: 'Purple nebula expanse representing the ZenScapes universe',
      imgPos: '50% 25%',
      accent: '#9B8CFF'
    },
    'client-door': {
      id: 'client-door',
      roman: 'V',
      kicker: 'V · Invitation to Create',
      title: 'Client Door',
      href: '#client-door',
      routeLabel: 'Start a Project Inquiry',
      desc: 'One front door for every commission. Assemble your project brief directly on the page — reviewed by Parlay and signed off by Zenith.',
      img: 'assets/threshold.webp',
      imgAlt: 'Luminous golden architectural threshold surrounded by blue-violet orbital light',
      imgPos: '50% 42%',
      accent: '#E7C989'
    }
  };

  const STORAGE_KEY = 'zcs-atlas-state-v1';
  const constellation = atlas.querySelector('.zcs-constellation');
  const lens = atlas.querySelector('.zcs-atlas-lens');
  const lensImg = atlas.querySelector('#zcsLensImg');
  const lensKicker = atlas.querySelector('#zcsLensKicker');
  const lensTitle = atlas.querySelector('#zcsLensTitle');
  const lensDesc = atlas.querySelector('#zcsLensDesc');
  const lensEnter = atlas.querySelector('#zcsLensEnter');
  const lensRoute = atlas.querySelector('#zcsLensRoute');
  const stars = [...atlas.querySelectorAll('[data-zcs-star]')];
  const dirLinks = [...atlas.querySelectorAll('[data-zcs-dir]')];
  const vectors = [...atlas.querySelectorAll('[data-zcs-vec]')];
  const aperture = document.getElementById('zcsAperture');
  const apertureKicker = document.getElementById('zcsApertureKicker');
  const apertureTitle = document.getElementById('zcsApertureTitle');
  const apertureSkip = document.getElementById('zcsApertureSkip');
  const returnSky = document.getElementById('zcsReturnSky');

  let selectedId = 'work';
  let activeTransition = null;

  /* Signature FX #1: Entering the Sky — atmospheric reveal (no work when offscreen) */
  if (!motion.matches && typeof IntersectionObserver === 'function') {
    atlas.classList.add('zcs-atlas-armed');
    const markRevealed = () => {
      atlas.classList.add('is-revealed');
      revealObs.disconnect();
      window.removeEventListener('scroll', checkVisible);
    };
    const checkVisible = () => {
      const r = atlas.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9 && r.bottom > 0) markRevealed();
    };
    const revealObs = new IntersectionObserver(
      entries => {
        if (entries.some(en => en.isIntersecting)) markRevealed();
      },
      { threshold: 0.08 }
    );
    revealObs.observe(atlas);
    window.addEventListener('scroll', checkVisible, { passive: true });
    checkVisible();
  } else {
    atlas.classList.add('is-revealed');
  }

  /* Update Overview selection across constellation stars, vectors, directory, and lens */
  const selectDestination = (id, persist = false) => {
    const dest = DESTINATIONS[id];
    if (!dest) return;
    selectedId = dest.id;

    stars.forEach(s => {
      const match = s.dataset.zcsStar === dest.id;
      s.dataset.selected = String(match);
      if (match) s.setAttribute('aria-current', 'true');
      else s.removeAttribute('aria-current');
    });

    dirLinks.forEach(a => {
      const match = a.dataset.zcsDir === dest.id;
      a.dataset.selected = String(match);
    });

    vectors.forEach(v => {
      const pair = (v.dataset.zcsVec || '').split(',');
      v.classList.toggle('is-lit', pair.includes(dest.id));
    });

    if (lens) {
      lens.style.setProperty('--dest-accent', dest.accent);
      lens.style.setProperty('--img-pos', dest.imgPos);
    }
    if (lensImg && lensImg.getAttribute('src') !== dest.img) {
      lensImg.src = dest.img;
      lensImg.alt = dest.imgAlt;
    }
    if (lensKicker) lensKicker.textContent = dest.kicker;
    if (lensTitle) lensTitle.textContent = dest.title;
    if (lensDesc) lensDesc.textContent = dest.desc;
    if (lensRoute) lensRoute.textContent = dest.routeLabel;
    if (lensEnter) {
      lensEnter.setAttribute('href', dest.href);
      lensEnter.dataset.zcsDestLink = dest.id;
      lensEnter.textContent = 'Enter ' + dest.title + ' →';
    }

    if (persist) {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ id: dest.id, skyScrollY: Math.round(window.scrollY), ts: Date.now() })
        );
      } catch {}
    }
  };

  /* Signature FX #2: Spotlight tracking + dimensional depth */
  if (constellation) {
    constellation.addEventListener('pointermove', e => {
      if (motion.matches || !pointer.matches || e.pointerType !== 'mouse') return;
      const r = constellation.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 100;
      const py = ((e.clientY - r.top) / r.height) * 100;
      constellation.dataset.hovering = 'true';
      constellation.style.setProperty('--spot-x', px.toFixed(1) + '%');
      constellation.style.setProperty('--spot-y', py.toFixed(1) + '%');
    });
    constellation.addEventListener('pointerleave', () => {
      constellation.dataset.hovering = 'false';
    });
  }

  if (lens) {
    const resetLens = () => {
      lens.style.removeProperty('--tilt-x');
      lens.style.removeProperty('--tilt-y');
      lens.style.removeProperty('--sheen-angle');
    };
    lens.addEventListener('pointermove', e => {
      if (motion.matches || !pointer.matches || e.pointerType !== 'mouse') return resetLens();
      const r = lens.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      lens.style.setProperty('--lens-x', (nx * 100).toFixed(1) + '%');
      lens.style.setProperty('--lens-y', (ny * 100).toFixed(1) + '%');
      lens.style.setProperty('--tilt-x', ((0.5 - ny) * 4.5).toFixed(2) + 'deg');
      lens.style.setProperty('--tilt-y', ((nx - 0.5) * 4.5).toFixed(2) + 'deg');
      lens.style.setProperty('--sheen-angle', ((nx - 0.5) * 32).toFixed(1) + 'deg');
    });
    lens.addEventListener('pointerleave', resetLens);
    motion.addEventListener?.('change', resetLens);
  }

  /* Hover / focus sync across stars & direct directory */
  stars.forEach((star, idx) => {
    const id = star.dataset.zcsStar;
    star.addEventListener('pointerenter', () => selectDestination(id));
    star.addEventListener('focus', () => selectDestination(id));
    star.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = stars[(idx + 1) % stars.length];
        next.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = stars[(idx - 1 + stars.length) % stars.length];
        prev.focus();
      }
    });
  });

  dirLinks.forEach(a => {
    const id = a.dataset.zcsDir;
    a.addEventListener('pointerenter', () => selectDestination(id));
    a.addEventListener('focus', () => selectDestination(id));
  });

  /* ---------- State II (Liquid Aperture) -> State III (Destination Handoff) ---------- */
  const showReturnPill = destId => {
    if (!returnSky) return;
    returnSky.hidden = false;
    returnSky.dataset.fromDest = destId || '';
  };

  const hideReturnPill = () => {
    if (returnSky) returnSky.hidden = true;
  };

  const performHandoff = (dest, pushHistory = true) => {
    if (dest.href.startsWith('#')) {
      const target = document.getElementById(dest.href.slice(1));
      if (pushHistory && location.hash !== dest.href) {
        try {
          history.pushState({ zcsFromSky: true, destId: dest.id, skyScrollY: atlas.offsetTop }, '', dest.href);
        } catch {
          location.hash = dest.href;
        }
      }
      if (target) {
        target.scrollIntoView({ behavior: motion.matches ? 'auto' : 'instant', block: 'start' });
        const heading = target.querySelector('h2, h3');
        if (heading) {
          if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      }
      showReturnPill(dest.id);
    } else {
      /* External page in workspace (studio.html#services, worlds.html#worlds) */
      window.location.href = dest.href;
    }
  };

  const finishAperture = (dest, skipImmediate = false) => {
    if (!aperture) return performHandoff(dest, true);
    if (activeTransition?.timer) {
      clearTimeout(activeTransition.timer);
      activeTransition.timer = null;
    }
    performHandoff(dest, true);
    if (dest.href.startsWith('#')) {
      if (skipImmediate || motion.matches) {
        aperture.classList.remove('is-closing', 'is-opening');
        aperture.hidden = true;
        activeTransition = null;
      } else {
        aperture.classList.remove('is-closing');
        aperture.classList.add('is-opening');
        activeTransition.timer = setTimeout(() => {
          aperture.classList.remove('is-opening');
          aperture.hidden = true;
          activeTransition = null;
        }, 280);
      }
    }
  };

  const enterDestination = (id, triggerEl) => {
    const dest = DESTINATIONS[id];
    if (!dest) return;
    selectDestination(id, true);

    /* Reduced motion: effectively instant, zero waiting */
    if (motion.matches || !aperture) {
      performHandoff(dest, true);
      return;
    }

    if (activeTransition?.timer) clearTimeout(activeTransition.timer);

    /* Center liquid aperture on the triggering star/control */
    let ax = '50%';
    let ay = '50%';
    if (triggerEl instanceof Element) {
      const r = triggerEl.getBoundingClientRect();
      ax = Math.round(r.left + r.width / 2) + 'px';
      ay = Math.round(r.top + r.height / 2) + 'px';
    }
    aperture.style.setProperty('--ax', ax);
    aperture.style.setProperty('--ay', ay);
    if (apertureKicker) apertureKicker.textContent = dest.kicker;
    if (apertureTitle) apertureTitle.textContent = dest.title;

    aperture.hidden = false;
    aperture.classList.remove('is-opening');
    void aperture.offsetWidth;
    aperture.classList.add('is-closing');
    apertureSkip?.focus({ preventScroll: true });

    activeTransition = {
      dest,
      timer: setTimeout(() => finishAperture(dest, false), 460)
    };
  };

  if (aperture) {
    apertureSkip?.addEventListener('click', () => {
      if (activeTransition) finishAperture(activeTransition.dest, true);
    });
    aperture.addEventListener('click', e => {
      if (e.target === aperture && activeTransition) finishAperture(activeTransition.dest, true);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && activeTransition && !aperture.hidden) {
        e.preventDefault();
        finishAperture(activeTransition.dest, true);
      }
    });
  }

  /* Wire all Atlas destination links (stars, lens CTA, direct list) */
  atlas.addEventListener('click', e => {
    const link = e.target instanceof Element ? e.target.closest('[data-zcs-dest-link]') : null;
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const id = link.dataset.zcsDestLink;
    if (!DESTINATIONS[id]) return;
    e.preventDefault();
    enterDestination(id, link);
  });

  /* Return to Sky: restore previously selected star & position */
  const restoreSky = (focusStar = true) => {
    hideReturnPill();
    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
    } catch {}
    if (saved?.id && DESTINATIONS[saved.id]) {
      selectDestination(saved.id, false);
    }
    atlas.classList.add('is-revealed');
    atlas.scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth', block: 'start' });
    if (focusStar) {
      const star = atlas.querySelector(`[data-zcs-star="${selectedId}"]`);
      star?.focus({ preventScroll: true });
    }
  };

  if (returnSky) {
    returnSky.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (location.hash !== '#sky') {
        try {
          history.pushState({ zcsReturnedToSky: true, destId: selectedId }, '', '#sky');
        } catch {
          location.hash = '#sky';
        }
      }
      restoreSky(true);
    });
  }

  /* Browser Back / Forward restoration */
  const handleHistoryChange = () => {
    const h = location.hash;
    if (h === '#sky' || h === '') {
      hideReturnPill();
      let saved = null;
      try {
        saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
      } catch {}
      if (saved?.id && DESTINATIONS[saved.id]) selectDestination(saved.id, false);
      if (h === '#sky') {
        atlas.classList.add('is-revealed');
        atlas.scrollIntoView({ behavior: motion.matches ? 'auto' : 'instant', block: 'start' });
      }
    } else {
      const matched = Object.values(DESTINATIONS).find(d => d.href === h);
      if (matched) {
        selectDestination(matched.id, false);
        showReturnPill(matched.id);
      }
    }
  };
  window.addEventListener('popstate', handleHistoryChange);
  window.addEventListener('hashchange', handleHistoryChange);

  /* Hide return pill automatically if the user manually scrolls back into #sky or #film */
  if (typeof IntersectionObserver === 'function' && returnSky) {
    const skyWatch = new IntersectionObserver(
      entries => {
        if (entries.some(en => en.isIntersecting)) hideReturnPill();
      },
      { threshold: 0.35 }
    );
    skyWatch.observe(atlas);
  }

  /* Restore last selected star on page load (including return from studio.html / worlds.html) */
  let initialId = 'work';
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
    if (saved?.id && DESTINATIONS[saved.id]) initialId = saved.id;
  } catch {}
  selectDestination(initialId, false);
  if (location.hash === '#sky') {
    atlas.classList.add('is-revealed');
    requestAnimationFrame(() => {
      atlas.scrollIntoView({ behavior: 'auto', block: 'start' });
      const star = atlas.querySelector(`[data-zcs-star="${selectedId}"]`);
      star?.focus({ preventScroll: true });
    });
  }
})();
