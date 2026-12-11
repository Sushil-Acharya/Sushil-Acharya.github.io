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

const CV_KNOWLEDGE_BASE = [
  {
    id: 'overview',
    phrases: ['who is sushil', 'tell me about sushil', 'about him', 'about you', 'introduce', 'profile', 'summary', 'looking for', 'seeking', 'role', 'hire', 'job'],
    keywords: ['sushil', 'acharya', 'who', 'bio', 'overview', 'background', 'career', 'industry', 'role', 'hire', 'job', 'seeking', 'available', 'availability'],
    answer:
      'Sushil Acharya, PhD is an applied geoscience researcher and technology developer based in Trondheim, Norway. He holds a PhD in Geosciences from NTNU (Oct 2022–Aug 2026) and an MSc in Data Science from OsloMet, combining petrophysical domain knowledge with machine learning, scientific computing, and systematic technical validation. He is seeking an industry role developing practical subsurface technology and data-driven tools.'
  },
  {
    id: 'phd-alignment',
    phrases: ['well log', 'well-log', 'depth alignment', 'dynamic time warping', 'change point', 'change-point', 'norwegian continental shelf'],
    keywords: ['phd', 'ntnu', 'lwd', 'wireline', 'alignment', 'depth', 'cnn', 'dtw', 'correlation', '0.91', '0.35', '89', '88', '3.16', '25.83', 'warping', 'benchmark', 'wellbore'],
    answer:
      'During his PhD at NTNU (Oct 2022–Aug 2026), Sushil developed four automated LWD–wireline well-log depth-alignment methods using deep learning, signal processing, change-point detection, and dynamic programming on Norwegian Continental Shelf well data. His two-stage CNN and dynamic-programming method increased mean correlation from 0.35 to 0.91 on 89 unseen log pairs (88/89 successful alignments) and reduced average runtime from 25.83s to 3.16s per pair (8.2x faster than DTW).'
  },
  {
    id: 'akerbp',
    phrases: ['aker bp', 'bru21', 'docker image', 'web application', 'industry partner'],
    keywords: ['aker', 'bp', 'akerbp', 'bru21', 'docker', 'container', 'containerised', 'handover', 'production', 'webapp'],
    answer:
      'Within the NTNU BRU21 programme with industry partner Aker BP, Sushil presented his findings to Aker BP’s data science team and delivered documented, Docker-packaged code plus an interactive web application allowing users to run the alignment methods and inspect results (industry workflow integration is in progress, not yet confirmed as production use).'
  },
  {
    id: 'borehole',
    phrases: ['borehole image', 'missing log', 'missing-log', 'physics informed', 'physics-informed', 'anomaly detection', 'object detection'],
    keywords: ['borehole', 'yolo', 'pca', 'pinn', 'fracture', 'fractures', 'anomaly', 'anomalies', 'explainable', 'uncertainty', 'petrophysics', 'petrophysical'],
    answer:
      'In borehole image and well-log analytics, Sushil applied YOLO-based object detection and PCA-based anomaly detection to identify potential fractures and anomalies in borehole image logs. He also used a physics-informed neural network (PINN) to estimate petrophysical properties and investigated explainable machine learning for missing-log prediction and uncertainty assessment.'
  },
  {
    id: 'ecg',
    phrases: ['ecg records', 'trace extraction', 'research assistant', 'hospital research'],
    keywords: ['ecg', '7000', '7,000', 'hospital', 'opencv', 'clinical', 'scanned', 'deterministic', 'trace', 'calibration'],
    answer:
      'As a Research Assistant in an OsloMet / hospital research collaboration (Jun–Dec 2021), Sushil built a Python/OpenCV pipeline that converted approximately 7,000 scanned ECG records into structured signal data, including trace extraction, calibration, and visual quality checks. He selected a transparent deterministic approach when limited training data made machine learning unreliable.'
  },
  {
    id: 'masters-research',
    phrases: ['sonar slam', 'kalman filter', 'autonomous underwater', 'silicon carbide', 'quantum espresso', 'density functional theory', 'lithium insertion'],
    keywords: ['slam', 'ekf', 'kalman', 'sonar', 'auv', 'underwater', 'dft', 'espresso', 'quantum', 'lithiation', 'lithium', '4h-sic', 'sic', 'carbide', 'formation'],
    answer:
      'Across his two Master’s research projects, Sushil applied an Extended Kalman Filter (EKF) to sonar-based Simultaneous Localisation and Mapping (SLAM) for autonomous underwater vehicles at OsloMet, and modelled lithium insertion into silicon carbide (4H-SiC) using Density Functional Theory (DFT) in Quantum ESPRESSO at the University of Stavanger.'
  },
  {
    id: 'education',
    phrases: ['education background', 'degrees', 'where did he study', 'university', 'universities', 'thesis', 'bachelor', 'master'],
    keywords: ['education', 'degree', 'degrees', 'msc', 'bsc', 'phd', 'thesis', 'ntnu', 'oslomet', 'stavanger', 'uis', 'tribhuvan', 'nepal', 'physics', 'study'],
    answer:
      'Sushil holds four university degrees: (1) PhD in Geosciences, NTNU (2022–2026) — Dynamic Depth Alignment of Wellbore Measurements Using Machine Learning; (2) MSc in Applied Computer & IT (Data Science), OsloMet (2020–2022) — Sonar SLAM for AUVs; (3) MSc in Physics & Mathematics, University of Stavanger (2016–2018) — Lithiation of Silicon Carbide; and (4) BSc in Physics, Tribhuvan University, Nepal (2006–2009).'
  },
  {
    id: 'experience',
    phrases: ['work experience', 'career history', 'teaching assistant', 'head of department', 'shift manager', 'burger king'],
    keywords: ['experience', 'work', 'worked', 'teaching', 'teacher', 'teachers', 'head', 'department', 'whitehouse', 'himalayan', 'manager', 'servsafe', 'thermodynamics', 'fluid'],
    answer:
      'Sushil’s experience spans PhD Researcher at NTNU (2022–2026), Research Assistant at OsloMet (2021), Teaching Assistant in thermodynamics and fluid dynamics at the University of Stavanger (2017), Head of Department of Physics leading ~15 teachers at Himalayan WhiteHouse International College in Nepal (2010–2016), and Shift Manager at Burger King Norway (2017–2022).'
  },
  {
    id: 'skills',
    phrases: ['technical skills', 'tech stack', 'programming languages', 'computational tools', 'what tools'],
    keywords: ['skills', 'skill', 'stack', 'tools', 'python', 'tensorflow', 'scikit-learn', 'sklearn', 'pandas', 'numpy', 'scipy', 'opencv', 'docker', 'git', 'linux', 'ros', 'sql', 'r', 'techlog', 'programming', 'coding'],
    answer:
      'His competencies cover Subsurface & Energy (well-log analysis, LWD & wireline measurements, depth alignment, petrophysics, geological data interpretation, Techlog), Applied R&D (experimental design, benchmarking, unseen-data validation, failure-case analysis), and Computational Tools (Python, TensorFlow, scikit-learn, Pandas, NumPy, SciPy, OpenCV, Docker, Git, Linux, ROS, SQL, R, Quantum ESPRESSO).'
  },
  {
    id: 'publications',
    phrases: ['google scholar', 'peer reviewed', 'peer-reviewed', 'geohackathon', 'ml competitions'],
    keywords: ['publication', 'publications', 'paper', 'papers', 'scholar', 'article', 'articles', 'publish', 'published', 'conference', 'hackathon', 'geohackathon', 'spe', 'pdda', 'competition', 'competitions'],
    answer:
      'Sushil has peer-reviewed publications on machine-learning-based well-log alignment (2025–2026) and presented at technical conferences. He also participated in the SPE Europe Energy GeoHackathon (2024) and PDDA machine learning competitions.',
    links: [
      {
        label: 'Google Scholar Profile',
        href: 'https://scholar.google.com/citations?user=IOTF1esAAAAJ&hl=en',
        external: true
      }
    ]
  },
  {
    id: 'location-languages',
    phrases: ['where does he live', 'what languages', 'speak norwegian', 'driving licence', 'driver license'],
    keywords: ['location', 'where', 'trondheim', 'norway', 'language', 'languages', 'english', 'norwegian', 'norsk', 'fluent', 'b1', 'driving', 'licence', 'license'],
    answer:
      'Sushil is based in Trondheim, Norway. He is fluent in English, speaks Norwegian at B1 level, and holds a Category B driving licence.'
  },
  {
    id: 'contact',
    phrases: ['how to contact', 'contact details', 'reach him', 'download cv', 'view cv', 'email address', 'phone number'],
    keywords: ['contact', 'email', 'mail', 'phone', 'call', 'linkedin', 'github', 'cv', 'resume', 'pdf', 'reach', 'links'],
    answer:
      'You can reach Sushil at sushilacharya.geo@outlook.com or +47 966 93 637 (Trondheim, Norway). You can also inspect his code, publications, and full CV directly below:',
    links: [
      { label: 'Email Sushil', href: 'mailto:sushilacharya.geo@outlook.com', external: false },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sushil-acharya-6945577a/', external: true },
      { label: 'GitHub', href: 'https://github.com/Sushil-Acharya', external: true },
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=IOTF1esAAAAJ&hl=en', external: true },
      { label: 'View CV (PDF)', href: './assets/aistudio/Sushil_CV_Subsurface_RnD_425b4489.pdf', external: true }
    ]
  }
];

function findCvAnswer(rawQuery) {
  const normalized = rawQuery.toLowerCase().trim();
  if (!normalized) {
    return {
      text: 'Please type a question about Sushil’s research, skills, education, or contact details.',
      links: []
    };
  }

  if (/^(hi|hello|hey|hei|greetings|good morning|good afternoon)\b/.test(normalized)) {
    return {
      text: 'Hello! I can answer questions about Sushil Acharya based on his CV—including his NTNU PhD on well-log alignment, Aker BP collaboration, OsloMet ECG project, technical stack, education, and contact info. What would you like to know?',
      links: []
    };
  }

  const tokens = normalized
    .replace(/[^a-z0-9.+/-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const scored = CV_KNOWLEDGE_BASE.map((entry) => {
    let score = 0;

    entry.phrases.forEach((phrase) => {
      if (normalized.includes(phrase)) {
        score += 4;
      }
    });

    entry.keywords.forEach((kw) => {
      if (tokens.includes(kw)) {
        score += 2;
      } else if (
        kw.length >= 4 &&
        tokens.some((tok) => tok.length >= 4 && (tok.startsWith(kw) || kw.startsWith(tok)))
      ) {
        score += 1;
      }
    });

    return { entry, score };
  })
    .filter((item) => item.score >= 2)
    .sort((a, b) => b.score - a.score);

  if (!scored.length) {
    return {
      text: 'I can only answer questions grounded in Sushil’s CV. Try asking about his PhD well-log alignment work, Aker BP collaboration, borehole analytics, the 7,000-ECG OpenCV pipeline, his degrees, technical skills, or how to contact him.',
      links: [
        { label: 'View CV (PDF)', href: './assets/aistudio/Sushil_CV_Subsurface_RnD_425b4489.pdf', external: true }
      ]
    };
  }

  const topMatches = [scored[0]];
  if (scored.length > 1 && scored[1].score >= 3 && scored[1].score >= scored[0].score * 0.6) {
    topMatches.push(scored[1]);
  }

  const combinedText = topMatches.map((m) => m.entry.answer).join('\n\n');
  const combinedLinks = [];
  const seenHrefs = new Set();

  topMatches.forEach((m) => {
    if (Array.isArray(m.entry.links)) {
      m.entry.links.forEach((lnk) => {
        if (!seenHrefs.has(lnk.href)) {
          seenHrefs.add(lnk.href);
          combinedLinks.push(lnk);
        }
      });
    }
  });

  return { text: combinedText, links: combinedLinks };
}

function initChatbot() {
  const launcher = document.getElementById('chatbot-launcher');
  const panel = document.getElementById('chatbot-panel');
  const closeBtn = document.getElementById('chatbot-close-btn');
  const clearBtn = document.getElementById('chatbot-clear-btn');
  const messagesEl = document.getElementById('chatbot-messages');
  const form = document.getElementById('chatbot-form');
  const input = document.getElementById('chatbot-input');
  const suggestionBtns = document.querySelectorAll('[data-chat-prompt]');

  if (!launcher || !panel || !closeBtn || !clearBtn || !messagesEl || !form || !input) {
    return;
  }

  const WELCOME_MESSAGE =
    'Hi! Ask me anything from Sushil Acharya’s CV—his PhD research, Aker BP collaboration, technical stack, OsloMet ECG pipeline, education, or contact links.';

  function appendMessage(role, text, links = []) {
    const bubble = document.createElement('div');
    bubble.className = `chat-msg ${role === 'user' ? 'chat-msg--user' : 'chat-msg--bot'}`;

    const paragraphs = text.split('\n\n');
    paragraphs.forEach((para, idx) => {
      const p = document.createElement('p');
      p.textContent = para;
      if (idx > 0) p.style.marginTop = '8px';
      bubble.appendChild(p);
    });

    if (links.length) {
      const linksRow = document.createElement('div');
      linksRow.className = 'chat-msg-links';
      links.forEach((lnk) => {
        const a = document.createElement('a');
        a.className = 'chat-msg-link';
        a.href = lnk.href;
        a.textContent = lnk.label;
        if (lnk.external) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        linksRow.appendChild(a);
      });
      bubble.appendChild(linksRow);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function resetConversation() {
    while (messagesEl.firstChild) {
      messagesEl.removeChild(messagesEl.firstChild);
    }
    appendMessage('bot', WELCOME_MESSAGE);
  }

  function setOpen(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    if (open) {
      input.focus();
    } else {
      launcher.focus();
    }
  }

  function handleUserQuery(question) {
    const trimmed = question.trim();
    if (!trimmed) return;
    appendMessage('user', trimmed);
    const reply = findCvAnswer(trimmed);
    appendMessage('bot', reply.text, reply.links);
  }

  resetConversation();

  launcher.addEventListener('click', () => {
    setOpen(panel.hidden);
  });

  closeBtn.addEventListener('click', () => {
    setOpen(false);
  });

  clearBtn.addEventListener('click', () => {
    resetConversation();
    input.focus();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!(input instanceof HTMLInputElement)) return;
    handleUserQuery(input.value);
    input.value = '';
  });

  suggestionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.getAttribute('data-chat-prompt');
      if (prompt) {
        if (panel.hidden) setOpen(true);
        handleUserQuery(prompt);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOpen(false);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initHeroWellLogToggle();
  initProfileTabs();
  initProjectModal();
  initCopyEmail();
  initActiveNavOnScroll();
  initYear();
  initChatbot();
});
