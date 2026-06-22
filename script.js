const PHONE = '972535227103';
const SENT_KEY = 'ms_wa_sent';
let locked = false;

const form = document.getElementById('form');
const success = document.getElementById('success');
const intro = document.querySelector('.intro');
const submitBtn = document.getElementById('submitBtn');

function buildMessage(data) {
  const field = data.field || 'לא צוין';
  const date = new Date().toLocaleString('he-IL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return [
    '*פנייה חדשה — M&S*',
    '─────────────────',
    '',
    '*שם:* ' + data.name,
    '*טלפון:* ' + data.phone,
    '*עיר:* ' + data.city,
    '*תחום:* ' + field,
    '',
    '─────────────────',
    '*תאריך:* ' + date,
  ].join('\n');
}

function showSuccess() {
  form.hidden = true;
  intro.hidden = true;
  success.hidden = false;
}

function openWhatsApp(url) {
  const link = document.createElement('a');
  link.href = url;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function sendForm() {
  if (locked) return;

  const lastSent = sessionStorage.getItem(SENT_KEY);
  if (lastSent && Date.now() - Number(lastSent) < 60000) {
    showSuccess();
    return;
  }

  const fields = form.querySelectorAll('[required]');
  let valid = true;

  fields.forEach((el) => {
    el.classList.remove('error');
    if (!el.value.trim()) {
      el.classList.add('error');
      valid = false;
    }
  });

  if (!valid) return;

  locked = true;
  submitBtn.disabled = true;
  sessionStorage.setItem(SENT_KEY, String(Date.now()));

  const data = {
    name: document.getElementById('fullName').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    field: document.getElementById('field').value.trim(),
    city: document.getElementById('city').value.trim(),
  };

  const msg = buildMessage(data);
  const waUrl = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg);

  showSuccess();
  openWhatsApp(waUrl);
}

submitBtn.addEventListener('click', sendForm);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  sendForm();
});

if (sessionStorage.getItem(SENT_KEY)) {
  showSuccess();
}
