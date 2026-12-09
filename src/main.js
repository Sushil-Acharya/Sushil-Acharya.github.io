// Interactive functionality for Sushil Acharya's personal portfolio (Vanilla JS)

const PROJECT_DETAILS = {
  'well-log-alignment': {
    kicker: 'PhD Research · NTNU BRU21 & Aker BP (2022–2026)',
    title: 'Automated LWD–Wireline Well-Log Depth Alignment',
    overview:
      'Logging-while-drilling (LWD) and wireline wellbore measurements routinely suffer from non-linear depth shifts caused by drill-string stretch, tool sticking, and operational differences. This PhD research developed and benchmarked four automated depth-alignment pipelines on real Norwegian Continental Shelf well data.',
    highlights: [
      'Designed a two-stage CNN and dynamic-programming method that raised mean correlation from 0.35 to 0.91 across 89 unseen log pairs (88/89 successful alignments).',
      'Reduced average processing time versus classic Dynamic Time Warping from 25.83 seconds to 3.16 seconds per log pair (8.2x faster), while auditing geological plausibility and failure cases.',
      'Investigated CNN-based graph correlation, attention-driven CNNs, unsupervised change-point detection, and boundary-controlled signal transforms.',
      'Delivered documented Python code, a Docker container image, and an interactive inspection web application to industry partner Aker BP.'
    ],
    tools: 'Python · TensorFlow · SciPy · NumPy · Pandas · Docker · Techlog · Git'
  },
  'borehole-analytics': {
    kicker: 'Applied Geoscience & Computer Vision · Subsurface Analytics',
    title: 'Borehole Image & Missing-Log Petrophysical Analytics',
    overview:
      'Subsurface characterization relies on interpreting high-resolution borehole image logs and reconstructing incomplete petrophysical curves. This research stream combined computer vision, unsupervised multivariate analysis, and physics-constrained machine learning.',
    highlights: [
      'Applied YOLO-based object detection and PCA-based anomaly detection to locate potential fractures and structural anomalies in borehole image logs.',
      'Used Physics-Informed Neural Networks (PINNs) to estimate petrophysical properties consistent with physical constraints.',
      'Evaluated explainable machine learning approaches for missing-log prediction alongside uncertainty assessment across unseen well intervals.'
    ],
    tools: 'Python · TensorFlow · OpenCV · scikit-learn · NumPy · Pandas · Petrophysics'
  },
  'masters-research': {
    kicker: 'MSc Theses · OsloMet (Data Science) & University of Stavanger (Physics)',
    title: 'AUV Sonar SLAM & 4H-SiC Lithium Insertion DFT Modelling',
    overview:
      'Dual master-level research projects spanning autonomous underwater robotics state estimation and first-principles computational materials physics.',
    highlights: [
      'OsloMet MSc Thesis: Applied an Extended Kalman Filter (EKF) to sonar-based Simultaneous Localisation and Mapping (SLAM) for Autonomous Underwater Vehicles (AUVs).',
      'University of Stavanger MSc Thesis: Modelled lithium insertion into 4H silicon carbide (4H-SiC) using Density Functional Theory (DFT) in Quantum ESPRESSO.',
      'Compared formation energies across varying lithium concentrations and atomic configurations to assess structural stability.'
    ],
    tools: 'Python · ROS · Extended Kalman Filter · Quantum ESPRESSO · Linux · Scientific Computing'
  }
};

const WELL_LOG_STATES = {
  aligned: {
    lwdPath:
      'M 52 152 L 80 143 L 108 99 L 132 108 L 158 161 L 190 154 L 216 78 L 246 86 L 274 176 L 304 169 L 332 113 L 360 119 L 388 68 L 418 79 L 448 157 L 492 147',
    tiePoints: [
      [108, 96, 108, 99],
      [216, 74, 216, 78],
      [274, 174, 274, 176],
      [388, 64, 388, 68]
    ],
    corr: 'r = 0.91',
    rate: '88 / 89 pairs',
    time: '3.16 s (8.2×)'
  },
  unaligned: {
    lwdPath:
      'M 52 150 L 92 144 L 134 102 L 160 112 L 190 162 L 222 156 L 254 78 L 284 86 L 316 174 L 348 166 L 378 112 L 404 118 L 434 68 L 460 78 L 484 152 L 498 148',
    tiePoints: [
      [108, 96, 134, 102],
      [216, 74, 254, 78],
      [274, 174, 316, 174],
      [388, 64, 434, 68]
    ],
    corr: 'r = 0.35',
    rate: 'Raw Depth Shift',
    time: '25.83 s (DTW)'
  }
};

function initMobileMenu() {
  const toggleBtn = document.querySelector('.mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (!toggleBtn || !mobileNav) return;

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
    mobileNav.hidden = isExpanded;
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      toggleBtn.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    });
  });
}

function initHeroWellLogToggle() {
  const buttons = document.querySelectorAll('[data-align-mode]');
  const lwdCurve = document.getElementById('lwd-curve');
  const tieLinesGroup = document.getElementById('tie-lines');
  const corrEl = document.getElementById('hero-corr-val');
  const rateEl = document.getElementById('hero-rate-val');
  const timeEl = document.getElementById('hero-time-val');

  if (!buttons.length || !lwdCurve || !tieLinesGroup || !corrEl || !rateEl || !timeEl) {
    return;
  }

  function renderMode(modeKey) {
    const state = WELL_LOG_STATES[modeKey];
    if (!state) return;

    lwdCurve.setAttribute('d', state.lwdPath);
    corrEl.textContent = state.corr;
    rateEl.textContent = state.rate;
    timeEl.textContent = state.time;

    while (tieLinesGroup.firstChild) {
      tieLinesGroup.removeChild(tieLinesGroup.firstChild);
    }

    state.tiePoints.forEach(([x1, y1, x2, y2]) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', String(x1));
      line.setAttribute('y1', String(y1));
      line.setAttribute('x2', String(x2));
      line.setAttribute('y2', String(y2));
      tieLinesGroup.appendChild(line);
    });

    buttons.forEach((btn) => {
      const isCurrent = btn.getAttribute('data-align-mode') === modeKey;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const modeKey = btn.getAttribute('data-align-mode');
      if (modeKey) renderMode(modeKey);
    });
  });

  renderMode('aligned');
}

function initProfileTabs() {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  if (!tabs.length || !panels.length) return;

  function activateTab(targetTab) {
    const targetPanelId = targetTab.getAttribute('aria-controls');

    tabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });

    panels.forEach((panel) => {
      panel.hidden = panel.id !== targetPanelId;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));

    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const dir = event.key === 'ArrowRight' ? 1 : -1;
        const nextIndex = (index + dir + tabs.length) % tabs.length;
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex]);
      }
    });
  });
}

function initProjectModal() {
  const modal = document.getElementById('project-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const kickerEl = document.getElementById('modal-kicker');
  const titleEl = document.getElementById('modal-title');
  const overviewEl = document.getElementById('modal-overview');
  const highlightsEl = document.getElementById('modal-highlights');
  const toolsEl = document.getElementById('modal-tools');
  const triggerButtons = document.querySelectorAll('.project-detail-btn');

  if (
    !modal ||
    !closeBtn ||
    !kickerEl ||
    !titleEl ||
    !overviewEl ||
    !highlightsEl ||
    !toolsEl
  ) {
    return;
  }

  let lastFocusedElement = null;

  function openModal(projectId, triggerEl) {
    const data = PROJECT_DETAILS[projectId];
    if (!data) return;

    lastFocusedElement = triggerEl;
    kickerEl.textContent = data.kicker;
    titleEl.textContent = data.title;
    overviewEl.textContent = data.overview;
    toolsEl.textContent = data.tools;

    while (highlightsEl.firstChild) {
      highlightsEl.removeChild(highlightsEl.firstChild);
    }

    data.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      highlightsEl.appendChild(li);
    });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  triggerButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const projectId = btn.getAttribute('data-project-id');
      if (projectId) openModal(projectId, btn);
    });
  });

  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (!copyBtn) return;

  const email = 'sushilacharya.geo@outlook.com';
  let resetTimer = null;

  copyBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied';
      } else {
        copyBtn.textContent = email;
      }
    } catch {
      copyBtn.textContent = email;
    }

    if (resetTimer) window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 2000);
  });
}

function initActiveNavOnScroll() {
  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.replace('#', '');
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (!navLinks.length || !sections.length || !('IntersectionObserver' in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  sections.forEach((sec) => {
    if (sec) observer.observe(sec);
  });
}

function initYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initHeroWellLogToggle();
  initProfileTabs();
  initProjectModal();
  initCopyEmail();
  initActiveNavOnScroll();
  initYear();
});
