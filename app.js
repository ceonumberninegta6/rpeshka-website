const config = window.RPESHKA_CONFIG || {};
function safeUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value, location.href);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch { return null; }
}
document.querySelectorAll('[data-version]').forEach(node => {
  node.textContent = config.version || '—';
});
function openDialog(id) {
  const active = document.querySelector('dialog[open]');
  if (active) active.close();
  const next = document.getElementById(id);
  if (next && !next.open) next.showModal();
}
document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', event => {
    event.preventDefault();
    openDialog(button.dataset.open);
  });
});
const installerUrl = safeUrl(config.installer);
document.querySelectorAll('[data-download]').forEach(button => {
  if (installerUrl) {
    button.href = installerUrl;
    button.target = '_blank';
    button.rel = 'noopener noreferrer';
  } else {
    button.removeAttribute('href');
    button.setAttribute('role','button');
    button.tabIndex = 0;
    button.addEventListener('click', () => openDialog('download-dialog'));
    button.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDialog('download-dialog'); }
    });
  }
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', e => { if (e.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) dialog.close();
  }});
});
document.querySelectorAll('[data-social]').forEach(link => {
  const url = safeUrl(config[link.dataset.social]);
  if (url) link.href = url;
  else link.hidden = true;
});
function chooseHeroPhoto() {
  const available = Array.isArray(config.heroPhotos)
    ? config.heroPhotos.map(safeUrl).filter(Boolean)
    : [];
  if (!available.length) return safeUrl(config.heroPhoto);
  let previous = null;
  try { previous = sessionStorage.getItem('rpeshka-last-background'); } catch {}
  const candidates = available.length > 1 ? available.filter(url => url !== previous) : available;
  const photo = candidates[Math.floor(Math.random() * candidates.length)];
  try { sessionStorage.setItem('rpeshka-last-background', photo); } catch {}
  return photo;
}
const photo = chooseHeroPhoto();
if (photo) {
  const hero = document.querySelector('.hero');
  hero.style.setProperty('--hero-photo', 'url(' + JSON.stringify(photo) + ')');
  hero.classList.add('has-photo');
}
const header = document.querySelector('.site-header');
const navLinks = [...document.querySelectorAll('.site-nav a')];
function updateNavigation() {
  header.classList.toggle('scrolled', scrollY > 24);
  let current = '#home';
  const trigger = Math.max(100, innerHeight * 0.35);
  for (const link of navLinks.slice(1)) {
    const section = document.querySelector(link.hash);
    if (section.getBoundingClientRect().top <= trigger) current = link.hash;
  }
  if (scrollY > 100 && scrollY + innerHeight >= document.documentElement.scrollHeight - 3) current = '#socials';
  for (const link of navLinks) {
    if (link.hash === current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
updateNavigation();
window.addEventListener('scroll', updateNavigation, {passive:true});
window.addEventListener('resize', updateNavigation);

document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const status = document.getElementById('copy-status');
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      status.textContent = 'Ник ' + button.dataset.copy + ' скопирован.';
    } catch {
      status.textContent = 'Не удалось скопировать автоматически. Выделите ник и скопируйте его вручную.';
    }
  });
});

document.querySelectorAll('.spoiler-button').forEach(button => {
  button.addEventListener('click', () => {
    const revealed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!revealed));
    if (revealed) {
      button.setAttribute('aria-label', 'Открыть спойлер');
      button.title = 'Нажми, чтобы открыть спойлер';
    } else {
      button.removeAttribute('aria-label');
      button.title = 'Нажми, чтобы скрыть спойлер';
    }
  });
});
