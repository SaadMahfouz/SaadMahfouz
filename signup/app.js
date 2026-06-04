/* ─── PARTICLES ─────────────────────────────────────────────── */
(function spawnParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      --dur: ${6 + Math.random() * 10}s;
      --delay: ${-Math.random() * 12}s;
      width: ${1 + Math.random() * 2}px;
      height: ${1 + Math.random() * 2}px;
      opacity: ${0.2 + Math.random() * 0.5};
    `;
    container.appendChild(p);
  }
})();

/* ─── STATE ─────────────────────────────────────────────────── */
let currentStep = 1;
const formData = { firstName: '', email: '' };

/* ─── STEP NAVIGATION ───────────────────────────────────────── */
function goToStep(n) {
  document.getElementById(`step-${currentStep}`).classList.add('hidden');
  document.getElementById(`step-${n}`).classList.remove('hidden');

  document.querySelectorAll('.step').forEach(el => {
    const s = parseInt(el.dataset.step);
    el.classList.remove('active', 'done');
    if (s === n) el.classList.add('active');
    else if (s < n) el.classList.add('done');
  });

  currentStep = n;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ─── STEP 1 FORM ────────────────────────────────────────────── */
document.getElementById('form-step-1').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!validateStep1(this)) return;

  formData.firstName = this.firstName.value.trim();
  formData.email = this.email.value.trim();

  const btn = this.querySelector('.btn-primary');
  simulateLoading(btn, () => goToStep(2));
});

function validateStep1(form) {
  let valid = true;

  const fields = [
    { el: form.firstName, min: 2,  msg: 'Enter at least 2 characters' },
    { el: form.lastName,  min: 2,  msg: 'Enter at least 2 characters' },
    { el: form.email,     min: 0,  msg: 'Enter a valid email address', type: 'email' },
    { el: form.password,  min: 8,  msg: 'Password must be at least 8 characters' },
  ];

  fields.forEach(({ el, min, msg, type }) => {
    const err = el.closest('.field').querySelector('.field-error');
    err.textContent = '';
    const v = el.value.trim();
    if (!v || v.length < min || (type === 'email' && !/\S+@\S+\.\S+/.test(v))) {
      err.textContent = msg;
      valid = false;
    }
  });

  const termsErr = form.terms.closest('.field').querySelector('.field-error');
  termsErr.textContent = '';
  if (!form.terms.checked) {
    termsErr.textContent = 'You must accept the terms to continue';
    valid = false;
  }

  return valid;
}

/* ─── STEP 2 FORM ────────────────────────────────────────────── */
document.getElementById('form-step-2').addEventListener('submit', function (e) {
  e.preventDefault();

  const tagErr = this.gamertag.closest('.field').querySelector('.field-error');
  tagErr.textContent = '';
  if (!this.gamertag.value.trim() || this.gamertag.value.trim().length < 3) {
    tagErr.textContent = 'Gamer tag must be at least 3 characters';
    return;
  }

  const btn = this.querySelector('.btn-primary');
  simulateLoading(btn, () => {
    goToStep(3);
    triggerSuccess();
  });
});

/* ─── PASSWORD STRENGTH ─────────────────────────────────────── */
document.getElementById('pwd-input').addEventListener('input', function () {
  const v = this.value;
  const score = getPasswordScore(v);
  const bars = [document.getElementById('bar1'), document.getElementById('bar2'),
                document.getElementById('bar3'), document.getElementById('bar4')];
  const label = document.getElementById('pwd-label');

  bars.forEach(b => b.className = 'pwd-bar');

  const levels = [
    { threshold: 0, cls: '',       text: 'Enter password' },
    { threshold: 1, cls: 'weak',   text: 'Weak' },
    { threshold: 2, cls: 'fair',   text: 'Fair' },
    { threshold: 3, cls: 'good',   text: 'Good' },
    { threshold: 4, cls: 'strong', text: 'Strong 🔥' },
  ];

  const level = levels[score];
  label.textContent = level.text;
  for (let i = 0; i < score; i++) bars[i].classList.add(level.cls);
});

function getPasswordScore(pwd) {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return Math.min(score, 4);
}

/* ─── PASSWORD TOGGLE ───────────────────────────────────────── */
window.togglePassword = function () {
  const input = document.getElementById('pwd-input');
  input.type = input.type === 'password' ? 'text' : 'password';
};

/* ─── GAMER TAG AVAILABILITY ────────────────────────────────── */
let tagTimer;
document.getElementById('gamertag-input').addEventListener('input', function () {
  const check = document.getElementById('tag-check');
  check.textContent = '';
  clearTimeout(tagTimer);
  const v = this.value.trim();
  if (v.length < 3) return;

  check.textContent = '⏳';
  tagTimer = setTimeout(() => {
    const available = !['admin', 'test', 'nexusplay'].includes(v.toLowerCase());
    check.textContent = available ? '✅' : '❌';
  }, 600);
});

/* ─── PLATFORM SELECTOR ─────────────────────────────────────── */
document.querySelectorAll('.platform-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.platform-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

/* ─── GENRE TAGS ────────────────────────────────────────────── */
document.querySelectorAll('.genre-tag').forEach(tag => {
  tag.addEventListener('click', () => tag.classList.toggle('active'));
});

/* ─── AVATAR PICKER ─────────────────────────────────────────── */
document.querySelectorAll('.av-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.av-btn').forEach(b => b.classList.remove('av-active'));
    btn.classList.add('av-active');

    const preview = document.getElementById('avatarPreview');
    const color = btn.dataset.color;
    const emoji = btn.dataset.emoji;
    preview.style.background = `${color}18`;
    preview.style.boxShadow = `0 0 24px ${color}44`;
    preview.querySelector('.avatar-ring').style.borderColor = color;
    preview.querySelector('.avatar-ring').style.boxShadow = `0 0 16px ${color}66`;
    document.getElementById('avatarInitial').style.display = 'none';

    // Emoji
    let emojiEl = preview.querySelector('.avatar-emoji');
    if (!emojiEl) {
      emojiEl = document.createElement('span');
      emojiEl.className = 'avatar-emoji';
      emojiEl.style.cssText = 'font-size: 2rem; position: relative; z-index: 1;';
      preview.appendChild(emojiEl);
    }
    emojiEl.textContent = emoji;
  });
});

/* ─── SUCCESS ANIMATIONS ────────────────────────────────────── */
function triggerSuccess() {
  // Set name
  const nameEl = document.getElementById('welcomeName');
  if (formData.firstName) nameEl.textContent = formData.firstName;

  // Sparkles
  const container = document.getElementById('successParticles');
  container.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    const angle = (i / 12) * 360;
    s.style.cssText = `
      --angle: ${angle}deg;
      top: calc(50% - 3px);
      left: calc(50% - 3px);
      background: hsl(${100 + i * 15}, 100%, 55%);
    `;
    container.appendChild(s);
  }

  // XP bar
  setTimeout(() => {
    document.getElementById('xpFill').style.width = '35%';
  }, 100);
}

/* ─── PLAY NOW ───────────────────────────────────────────────── */
window.playNow = function () {
  const btn = document.querySelector('#step-3 .btn-primary');
  simulateLoading(btn, () => {
    btn.innerHTML = '<span>Launching NexusPlay...</span>';
  });
};

/* ─── LOADING HELPER ─────────────────────────────────────────── */
function simulateLoading(btn, cb) {
  btn.classList.add('loading');
  setTimeout(() => {
    btn.classList.remove('loading');
    cb();
  }, 900);
}

/* ─── SOCIAL BUTTONS ─────────────────────────────────────────── */
document.querySelectorAll('.social-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.style.opacity = '0.7';
    setTimeout(() => btn.style.opacity = '', 300);
  });
});
