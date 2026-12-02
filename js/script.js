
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
