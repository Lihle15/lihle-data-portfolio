
/* ---------- CERTIFICATES ---------- */
const GROUP_LABELS = {
  'ai-bootcamp': 'AI Bootcamp',
  'google-ai-essentials': 'Google AI Essentials',
  'professional-development': 'Professional Development'
};
let allCerts = [];
let activeGroup = 'all';

async function loadCertificates() {
  const grid = document.getElementById('certGrid');
  try {
    const res = await fetch('data/certificates.json');
    allCerts = await res.json();
    renderFilters();
    renderCerts();
  } catch (err) {
    grid.innerHTML = '<p class="cert-empty">Could not load certificates. Open the site with Live Server.</p>';
  }
}

function renderFilters() {
  const box = document.getElementById('certFilters');
  const groups = ['all', ...Object.keys(GROUP_LABELS)];
  box.innerHTML = groups.map(g => {
    const count = g === 'all' ? allCerts.length : allCerts.filter(c => c.group === g).length;
    const label = g === 'all' ? 'All' : GROUP_LABELS[g];
    return `<button class="filter-btn ${g === activeGroup ? 'active' : ''}" data-group="${g}">${label} <span>${count}</span></button>`;
  }).join('');
  box.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeGroup = btn.dataset.group;
      renderFilters();
      renderCerts();
    });
  });
}

function renderCerts() {
  const q = document.getElementById('certSearch').value.trim().toLowerCase();
  const list = allCerts.filter(c =>
    (activeGroup === 'all' || c.group === activeGroup) &&
    (c.title + ' ' + c.issuer).toLowerCase().includes(q)
  );
  const grid = document.getElementById('certGrid');
  if (!list.length) {
    grid.innerHTML = '<p class="cert-empty">No certificates match your search.</p>';
    return;
  }
  grid.innerHTML = list.map(c => `
    <article class="cert-card">
      <span class="cert-tag">${GROUP_LABELS[c.group]}</span>
      <h3>${c.title}</h3>
      <p class="cert-issuer">${c.issuer}</p>
      <div class="cert-foot">
        <span class="cert-date">${c.date || ''}</span>
        <a href="${c.file}" target="_blank" rel="noopener">View certificate ↗</a>
      </div>
    </article>`).join('');
}

document.getElementById('certSearch').addEventListener('input', renderCerts);
loadCertificates();

/* ---------- ACADEMICS ---------- */
let acad = [];
let acadYear = 2026;
const avg = arr => arr.reduce((a, m) => a + m.s, 0) / arr.length;

async function loadAcademics() {
  try {
    const res = await fetch('data/academics.json');
    acad = await res.json();
    renderAcadKpis();
    renderYearChart();
    renderYearFilters();
    renderModules();
  } catch (err) {
    document.getElementById('acadKpis').innerHTML = '<p class="cert-empty">Could not load academic data. Open the site with Live Server.</p>';
  }
}

function renderAcadKpis() {
  const dist = acad.filter(m => m.s >= 75).length;
  const best = Math.max(...acad.map(m => m.s));
  const items = [
    [acad.length, 'Modules passed', '100% pass rate'],
    [avg(acad).toFixed(1) + '%', 'Overall average', 'Across all years'],
    [dist, 'Distinctions', Math.round(dist / acad.length * 100) + '% of modules'],
    [best + '%', 'Highest mark', 'Reached three times']
  ];
  document.getElementById('acadKpis').innerHTML = items.map(i =>
    `<div class="kpi-card"><div class="kpi-num">${i[0]}</div><div class="kpi-label">${i[1]}</div><div class="kpi-sub">${i[2]}</div></div>`
  ).join('');
}

function renderYearChart() {
  const years = [...new Set(acad.map(m => m.y))];
  document.getElementById('yearChart').innerHTML = years.map(y => {
    const a = avg(acad.filter(m => m.y === y));
    return `<div class="year-col"><span class="year-val">${a.toFixed(1)}%</span><div class="year-bar" style="height:${a * 2}px"></div><span class="year-lbl">${y}</span></div>`;
  }).join('');
}

function renderYearFilters() {
  const years = [...new Set(acad.map(m => m.y))];
  const box = document.getElementById('yearFilters');
  box.innerHTML = years.map(y =>
    `<button class="filter-btn ${y === acadYear ? 'active' : ''}" data-year="${y}">${y}</button>`
  ).join('');
  box.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      acadYear = Number(btn.dataset.year);
      renderYearFilters();
      renderModules();
    });
  });
}

function renderModules() {
  const list = acad.filter(m => m.y === acadYear);
  document.getElementById('moduleList').innerHTML = list.map(m => `
    <div class="mod-row">
      <div class="mod-name"><strong>${m.m}</strong><small>${m.c}</small></div>
      <div class="mod-bar"><div class="mod-fill ${m.s >= 75 ? 'dist' : ''}" style="width:${m.s}%"></div></div>
      <span class="mod-mark">${m.s}%</span>
    </div>`).join('');
}

loadAcademics();

/* ---------- PROJECTS ---------- */
const PROJ_GROUPS = { data: 'Data & Analytics', fullstack: 'Full-Stack', ai: 'AI' };
let allProjects = [];
let activeProj = 'all';

async function loadProjects() {
  try {
    const res = await fetch('data/projects.json');
    allProjects = await res.json();
    renderProjFilters();
    renderProjects();
  } catch (err) {
    document.getElementById('projGrid').innerHTML = '<p class="cert-empty">Could not load projects. Open the site with Live Server.</p>';
  }
}

function renderProjFilters() {
  const box = document.getElementById('projFilters');
  const groups = ['all', ...Object.keys(PROJ_GROUPS)];
  box.innerHTML = groups.map(g => {
    const count = g === 'all' ? allProjects.length : allProjects.filter(p => p.group === g).length;
    const label = g === 'all' ? 'All' : PROJ_GROUPS[g];
    return `<button class="filter-btn ${g === activeProj ? 'active' : ''}" data-group="${g}">${label} <span>${count}</span></button>`;
  }).join('');
  box.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeProj = btn.dataset.group;
      renderProjFilters();
      renderProjects();
    });
  });
}

function renderProjects() {
  const list = allProjects.filter(p => activeProj === 'all' || p.group === activeProj);
  document.getElementById('projGrid').innerHTML = list.map(p => `
    <article class="proj-card">
      <div class="proj-thumb">
        ${p.img ? `<img src="${p.img}" alt="${p.title} screenshot">` : icon(p.icon)}
        ${p.status ? `<span class="proj-status">${p.status}</span>` : ''}
      </div>
      <div class="proj-body">
        <h3>${p.title}</h3>
        <p>${p.summary}</p>
        ${p.stack.length ? `<div class="stack">${p.stack.map(s => `<span>${s}</span>`).join('')}</div>` : ''}
        <div class="proj-links">
          ${p.repo ? `<a href="${p.repo}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}
          ${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>` : ''}
        </div>
      </div>
    </article>`).join('');
}

loadProjects();

/* ---------- MOBILE MENU ---------- */
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.querySelector('.nav-links');
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));
}

/* ---------- ROADMAP ---------- */
const RM_LABEL = { done: 'Done', progress: 'In progress', next: 'Up next' };
let rmItems = [];
let rmFilter = 'all';

async function loadRoadmap() {
  try {
    const res = await fetch('data/roadmap.json');
    const data = await res.json();
    rmItems = data.items;
    document.getElementById('rmUpdated').textContent = data.updated;
    renderRmProgress();
    renderRmFilters();
    renderRoadmap();
  } catch (err) {
    document.getElementById('rmList').innerHTML = '<p class="cert-empty">Could not load the roadmap. Open the site with Live Server.</p>';
  }
}

function renderRmProgress() {
  const done = rmItems.filter(i => i.status === 'done').length;
  const prog = rmItems.filter(i => i.status === 'progress').length;
  const next = rmItems.filter(i => i.status === 'next').length;
  const pct = Math.round((done + prog * 0.5) / rmItems.length * 100);
  document.getElementById('rmPct').textContent = pct + '%';
  document.getElementById('rmSummary').textContent = done + ' done · ' + prog + ' in progress · ' + next + ' up next';
  setTimeout(() => { document.getElementById('rmFill').style.width = pct + '%'; }, 200);
}

function renderRmFilters() {
  const box = document.getElementById('rmFilters');
  const opts = ['all', 'done', 'progress', 'next'];
  box.innerHTML = opts.map(o => {
    const count = o === 'all' ? rmItems.length : rmItems.filter(i => i.status === o).length;
    const label = o === 'all' ? 'All' : RM_LABEL[o];
    return `<button class="filter-btn ${o === rmFilter ? 'active' : ''}" data-s="${o}">${label} <span>${count}</span></button>`;
  }).join('');
  box.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      rmFilter = btn.dataset.s;
      renderRmFilters();
      renderRoadmap();
    });
  });
}

function renderRoadmap() {
  const list = rmItems.filter(i => rmFilter === 'all' || i.status === rmFilter);
  document.getElementById('rmList').innerHTML = list.map(i => `
    <article class="rm-item ${i.status}">
      <div class="rm-card">
        <div class="rm-head"><span class="rm-num">${String(i.n).padStart(2, '0')}</span><span class="rm-status">${RM_LABEL[i.status]}</span></div>
        <h3>${i.title}</h3>
        <div class="stack">${i.tags.map(t => `<span>${t}</span>`).join('')}</div>
      </div>
    </article>`).join('');
}

loadRoadmap();

/* ---------- CONTACT ---------- */
(function () {
  var mail = document.getElementById('mailLink');
  if (mail) {
    var u = 'lihlemalopee', d = 'gmail.com';
    mail.href = 'mailto:' + u + '@' + d;
    mail.querySelector('.contact-val').textContent = u + '@' + d;
  }
  var form = document.getElementById('contactForm');
  if (!form) return;
  var status = document.getElementById('formStatus');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    status.textContent = 'Sending...';
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    }).then(function (r) {
      if (!r.ok) throw new Error('failed');
      form.reset();
      status.textContent = "Thank you! Your message has been sent. I'll get back to you soon.";
    }).catch(function () {
      status.textContent = 'Something went wrong. Please email me directly instead.';
    }).finally(function () { btn.disabled = false; });
  });
})();

/* ---------- ACADEMICS: grouped by qualification ---------- */
const QUALS = [
  { key: 'hc', name: 'Higher Certificate', years: [2022] },
  { key: 'nd', name: 'National Diploma', years: [2023, 2024, 2025] },
  { key: 'ad', name: 'Advanced Diploma', years: [2026] }
];
function qualOf(year) { return QUALS.find(q => q.years.includes(year)); }

function renderYearChart() {
  document.getElementById('yearChart').innerHTML = QUALS.map(q => {
    const bars = q.years.map(y => {
      const a = avg(acad.filter(m => m.y === y));
      return `<div class="year-col"><span class="year-val">${a.toFixed(1)}%</span><div class="year-bar bar-${q.key}" style="height:${a * 2}px"></div><span class="year-lbl">${y}</span></div>`;
    }).join('');
    const mods = acad.filter(m => q.years.includes(m.y));
    return `<div class="qgroup" style="flex:${q.years.length}"><div class="qbars">${bars}</div><div class="qlabel q-${q.key}"><strong>${q.name}</strong><span>${avg(mods).toFixed(1)}% avg</span></div></div>`;
  }).join('');
}

function renderYearFilters() {
  const box = document.getElementById('yearFilters');
  box.innerHTML = QUALS.map(q =>
    `<div class="yr-group"><span class="yr-label">${q.name}</span><div class="yr-btns">${q.years.map(y =>
      `<button class="filter-btn ${y === acadYear ? 'active' : ''}" data-year="${y}">${y}</button>`).join('')}</div></div>`
  ).join('');
  box.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      acadYear = Number(btn.dataset.year);
      renderYearFilters();
      renderModules();
    });
  });
}

function renderModules() {
  const list = acad.filter(m => m.y === acadYear);
  const q = qualOf(acadYear);
  const head = `<div class="mod-head"><strong>${q.name} · ${acadYear}</strong><span>${avg(list).toFixed(1)}% average · ${list.length} modules · ${list.filter(m => m.s >= 75).length} distinctions</span></div>`;
  document.getElementById('moduleList').innerHTML = head + list.map(m => `
    <div class="mod-row">
      <div class="mod-name"><strong>${m.m}</strong><small>${m.c}</small></div>
      <div class="mod-bar"><div class="mod-fill ${m.s >= 75 ? 'dist' : ''}" style="width:${m.s}%"></div></div>
      <span class="mod-mark">${m.s}%</span>
    </div>`).join('');
}

/* ---------- CERTIFICATES: collapsible groups ---------- */
const openCertGroups = new Set();

function renderFilters() {
  const box = document.getElementById('certFilters');
  box.innerHTML = `<p class="cert-total"><strong>${allCerts.length}</strong> certificates in ${Object.keys(GROUP_LABELS).length} groups</p>`;
}

function renderCerts() {
  const q = document.getElementById('certSearch').value.trim().toLowerCase();
  const grid = document.getElementById('certGrid');
  const html = Object.keys(GROUP_LABELS).map(g => {
    const all = allCerts.filter(c => c.group === g);
    const list = all.filter(c => (c.title + ' ' + c.issuer).toLowerCase().includes(q));
    if (!list.length) return '';
    const issuers = [...new Set(all.map(c => c.issuer.split('·')[0].trim()))].slice(0, 4).join(' · ');
    const isOpen = q ? true : openCertGroups.has(g);
    return `<details class="cert-group" data-g="${g}" ${isOpen ? 'open' : ''}>
      <summary>
        <span class="cg-main"><span class="cg-title">${GROUP_LABELS[g]}</span><span class="cg-issuers">${issuers}</span></span>
        <span class="cg-count">${q ? list.length + ' of ' + all.length : all.length}</span>
      </summary>
      <div class="cg-list">${list.map(c => `
        <a class="cg-row" href="${c.file}" target="_blank" rel="noopener">
          <span class="cg-t">${c.title}<small>${c.issuer}${c.date ? ' · ' + c.date : ''}</small></span>
          <span class="cg-go">View ↗</span>
        </a>`).join('')}</div>
    </details>`;
  }).join('');
  grid.innerHTML = html || '<p class="cert-empty">No certificates match your search.</p>';
  grid.querySelectorAll('.cert-group').forEach(d => d.addEventListener('toggle', () => {
    if (document.getElementById('certSearch').value.trim()) return;
    if (d.open) openCertGroups.add(d.dataset.g); else openCertGroups.delete(d.dataset.g);
  }));
}

/* ---------- PROJECTS: illustrated thumbnails and lightbox ---------- */
const ART = {
  data: '<rect class="p" width="320" height="180"/><g class="g"><path d="M0 45H320M0 90H320M0 135H320"/></g><g class="a"><rect x="40" y="100" width="26" height="50" rx="4"/><rect x="82" y="78" width="26" height="72" rx="4"/><rect x="124" y="92" width="26" height="58" rx="4"/><rect x="166" y="56" width="26" height="94" rx="4"/><rect x="208" y="70" width="26" height="80" rx="4"/><rect x="250" y="38" width="26" height="112" rx="4"/></g><path class="l" d="M30 120L95 92L150 104L200 62L255 76L295 36"/><circle class="d" cx="295" cy="36" r="6"/>',
  fullstack: '<rect class="p" width="320" height="180"/><rect class="w" x="36" y="22" width="248" height="140" rx="12"/><circle class="a" cx="54" cy="38" r="4"/><circle class="a2" cx="68" cy="38" r="4"/><circle class="a2" cx="82" cy="38" r="4"/><rect class="a2" x="48" y="56" width="52" height="94" rx="6"/><rect class="a" x="110" y="56" width="82" height="38" rx="6"/><rect class="a2" x="200" y="56" width="72" height="38" rx="6"/><rect class="a2" x="110" y="102" width="162" height="48" rx="6"/>',
  ai: '<rect class="p" width="320" height="180"/><rect class="a2" x="40" y="28" width="156" height="42" rx="16"/><rect class="a" x="124" y="84" width="156" height="42" rx="16"/><circle class="a2" cx="60" cy="150" r="5"/><circle class="a" cx="78" cy="150" r="5"/><circle class="a2" cx="96" cy="150" r="5"/><path class="d" d="M262 30l5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/>'
};
function art(g) {
  return `<svg class="art" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[g] || ART.ai}</svg>`;
}

function openLightbox(src, alt) {
  const box = document.createElement('div');
  box.className = 'lb';
  box.innerHTML = `<img src="${src}" alt="${alt}"><button class="lb-close" aria-label="Close">&times;</button>`;
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  box.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(box);
}

function renderProjects() {
  const list = allProjects.filter(p => activeProj === 'all' || p.group === activeProj);
  const grid = document.getElementById('projGrid');
  grid.innerHTML = list.map((p, i) => `
    <article class="proj-card">
      ${p.img
        ? `<button class="proj-thumb zoomable" data-i="${i}" aria-label="View larger image of ${p.title}"><img src="${p.img}" alt="${p.title} preview" loading="lazy">${p.status ? `<span class="proj-status">${p.status}</span>` : ''}</button>`
        : `<div class="proj-thumb">${art(p.group)}${p.status ? `<span class="proj-status">${p.status}</span>` : ''}</div>`}
      <div class="proj-body">
        <h3>${p.title}</h3>
        <p>${p.summary}</p>
        ${p.stack.length ? `<div class="stack">${p.stack.map(s => `<span>${s}</span>`).join('')}</div>` : ''}
        <div class="proj-links">
          ${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>` : ''}
          ${p.repo ? `<a href="${p.repo}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}
        </div>
      </div>
    </article>`).join('');
  grid.querySelectorAll('.zoomable').forEach(b => b.addEventListener('click', () => {
    const p = list[Number(b.dataset.i)];
    openLightbox(p.img, p.title + ' preview');
  }));
}

/* ---------- PROJECT ILLUSTRATIONS: full-colour versions ---------- */
const ART_COLOUR = {
  data: '<rect class="bg" width="320" height="180"/><g class="grid"><path d="M0 45H320M0 90H320M0 135H320"/></g><rect class="c1" x="40" y="100" width="26" height="50" rx="4"/><rect class="c2" x="82" y="78" width="26" height="72" rx="4"/><rect class="c3" x="124" y="92" width="26" height="58" rx="4"/><rect class="c1" x="166" y="56" width="26" height="94" rx="4"/><rect class="c2" x="208" y="70" width="26" height="80" rx="4"/><rect class="c3" x="250" y="38" width="26" height="112" rx="4"/><path class="ln" d="M30 120L95 92L150 104L200 62L255 76L295 36"/><circle class="dt" cx="295" cy="36" r="6"/>',
  fullstack: '<rect class="bg" width="320" height="180"/><rect class="win" x="36" y="22" width="248" height="140" rx="12"/><circle cx="54" cy="38" r="4" fill="#F87171"/><circle cx="68" cy="38" r="4" fill="#FBBF24"/><circle cx="82" cy="38" r="4" fill="#34D399"/><rect class="c1" x="48" y="56" width="52" height="94" rx="6"/><rect class="c2" x="110" y="56" width="82" height="38" rx="6"/><rect class="c3" x="200" y="56" width="72" height="38" rx="6"/><rect class="soft" x="110" y="102" width="162" height="48" rx="6"/><rect class="line" x="122" y="116" width="100" height="6" rx="3"/><rect class="line" x="122" y="130" width="64" height="6" rx="3"/>',
  ai: '<rect class="bg" width="320" height="180"/><rect class="c1" x="40" y="28" width="156" height="42" rx="16"/><rect class="line" x="56" y="42" width="96" height="6" rx="3"/><rect class="line" x="56" y="54" width="62" height="6" rx="3"/><rect class="c3" x="124" y="84" width="156" height="42" rx="16"/><rect class="line" x="140" y="98" width="100" height="6" rx="3"/><rect class="line" x="140" y="110" width="70" height="6" rx="3"/><circle class="c2" cx="60" cy="150" r="5"/><circle class="c1" cx="78" cy="150" r="5"/><circle class="c3" cx="96" cy="150" r="5"/><path class="spark" d="M262 30l5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/>'
};
function art(g) {
  return `<svg class="art art-${g}" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART_COLOUR[g] || ART_COLOUR.ai}</svg>`;
}

/* ---------- PROJECTS: real screenshots with labels ---------- */
function renderProjects() {
  const list = allProjects.filter(p => activeProj === 'all' || p.group === activeProj);
  const grid = document.getElementById('projGrid');
  grid.innerHTML = list.map((p, i) => `
    <article class="proj-card">
      ${p.img
        ? `<button class="proj-thumb zoomable" data-i="${i}" aria-label="View larger image of ${p.title}"><img src="${p.img}" alt="${p.title} preview" loading="lazy">${p.status ? `<span class="proj-status">${p.status}</span>` : ''}${p.imgLabel ? `<span class="img-label">${p.imgLabel}</span>` : ''}</button>`
        : `<div class="proj-thumb">${art(p.group)}${p.status ? `<span class="proj-status">${p.status}</span>` : ''}</div>`}
      <div class="proj-body">
        <h3>${p.title}</h3>
        <p>${p.summary}</p>
        ${p.stack.length ? `<div class="stack">${p.stack.map(s => `<span>${s}</span>`).join('')}</div>` : ''}
        <div class="proj-links">
          ${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>` : ''}
          ${p.repo ? `<a href="${p.repo}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}
        </div>
      </div>
    </article>`).join('');
  grid.querySelectorAll('.zoomable').forEach(b => b.addEventListener('click', () => {
    const p = list[Number(b.dataset.i)];
    openLightbox(p.img, p.title + ' preview');
  }));
}
