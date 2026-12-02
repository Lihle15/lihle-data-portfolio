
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
