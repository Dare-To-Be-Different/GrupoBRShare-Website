// "Avaliar meu projeto": 4-step qualifying form in a drawer / bottom sheet.
// Steps share one grid cell; [data-pos] before/current/after makes transitions direction-aware.
import { openDialog } from './dialogs.js';
import { track } from '../lib/track.js';

const WA_NUMBER = '5564981150825';
const EMAIL = 'contato@grupobrshare.com';
const TOTAL = 4;
const LABELS = {
  projectType: {
    multipropriedade: 'Multipropriedade',
    'time-share': 'Time-share',
    parque: 'Parque aquático ou temático',
    'hotel-resort': 'Hotel ou resort',
    clube: 'Clube de benefícios',
    outro: 'Outro',
  },
  stage: { ideia: 'Ideia ou estudo', desenvolvimento: 'Em desenvolvimento', operacao: 'Em operação' },
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initLeadForm() {
  const dialog = document.getElementById('lead-dialog');
  const form = document.getElementById('lead-form');
  if (!dialog || !form) return;

  const steps = [...form.querySelectorAll('[data-lead-step]')];
  const segs = [...dialog.querySelectorAll('.lead__progress span')];
  const foot = form.querySelector('[data-lead-foot]');
  const back = form.querySelector('[data-lead-back]');
  const next = form.querySelector('[data-lead-next]');
  const submit = form.querySelector('[data-lead-submit]');
  const count = form.querySelector('[data-lead-count]');
  const waLink = form.querySelector('[data-lead-wa]');
  const waLabel = form.querySelector('[data-wa-label]');
  const mailLink = form.querySelector('[data-lead-mail]');
  const successTitle = form.querySelector('[data-success-title]');
  const successText = form.querySelector('[data-success-text]');
  const endpoint = form.dataset.endpoint || '';
  const successDefaults = { title: successTitle.textContent, text: successText.textContent, wa: waLabel.textContent };
  const el = form.elements;

  let current = 1;
  let busy = false;
  let pointerChoice = false;

  function go(n, { focus = true } = {}) {
    current = n;
    steps.forEach((step, i) => {
      const pos = i + 1 < n ? 'before' : i + 1 === n ? 'current' : 'after';
      step.dataset.pos = pos;
      step.inert = pos !== 'current';
    });
    segs.forEach((seg, i) => seg.toggleAttribute('data-done', i < n));
    const done = n > TOTAL;
    foot.hidden = done;
    back.hidden = n === 1;
    next.hidden = n >= TOTAL;
    submit.hidden = n !== TOTAL;
    count.textContent = `${Math.min(n, TOTAL)} / ${TOTAL}`;
    if (focus) {
      const step = steps[n - 1];
      const target = done ? step : step.querySelector('input:checked, input:not([type="hidden"]):not([tabindex="-1"]), select, textarea');
      requestAnimationFrame(() => target?.focus({ preventScroll: true }));
    }
    if (!done) track('lead_step', { step: n });
  }

  function fieldError(input, message) {
    const field = input.closest('.field');
    if (!field) return;
    field.toggleAttribute('data-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    const out = field.querySelector('.field__error');
    if (out) out.textContent = message || '';
  }

  function validate(n) {
    const step = steps[n - 1];
    const stepError = step.querySelector('[data-step-error]');
    let firstBad = null;
    const fail = (input, msg) => {
      fieldError(input, msg);
      if (msg && !firstBad) firstBad = input;
    };

    if (n === 1 || n === 2) {
      const name = n === 1 ? 'projectType' : 'stage';
      const ok = Boolean(el[name].value);
      stepError.textContent = ok ? '' : 'Selecione uma opção para continuar.';
      if (!ok) firstBad = step.querySelector('input');
    }
    if (n === 3) {
      fail(el.uf, el.uf.value ? '' : 'Selecione o estado.');
    }
    if (n === 4) {
      fail(el.name, el.name.value.trim().length >= 2 ? '' : 'Informe seu nome.');
      fail(el.email, EMAIL_RE.test(el.email.value.trim()) ? '' : 'Informe um e-mail válido.');
      fail(el.phone, el.phone.value.replace(/\D/g, '').length >= 10 ? '' : 'Informe um WhatsApp com DDD.');
      const consentOk = el.consent.checked;
      stepError.textContent = consentOk ? '' : 'Para enviar, aceite a Política de Privacidade.';
      if (!consentOk && !firstBad) firstBad = el.consent;
    }
    firstBad?.focus();
    return !firstBad;
  }

  function advance() {
    if (!validate(current)) return;
    if (current < TOTAL) go(current + 1);
  }

  // Revalidate a field once the user fixes it
  form.addEventListener('input', (e) => {
    if (e.target.closest('.field[data-invalid]')) fieldError(e.target, '');
  });
  form.addEventListener('change', (e) => {
    if (e.target.type === 'radio') {
      const err = e.target.closest('[data-lead-step]').querySelector('[data-step-error]');
      if (err) err.textContent = '';
      // Auto-advance only for pointer choices — never while arrowing through options with the keyboard
      if (pointerChoice && current < 3) setTimeout(() => current < 3 && advance(), 280);
    }
    pointerChoice = false;
  });
  form.addEventListener('pointerup', (e) => {
    if (e.target.closest('.chip, .option')) pointerChoice = true;
  });

  // Phone mask: (00) 00000-0000
  el.phone.addEventListener('input', () => {
    const d = el.phone.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 6) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    el.phone.value = v;
  });

  next.addEventListener('click', advance);
  back.addEventListener('click', () => current > 1 && go(current - 1));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (current < TOTAL) return advance();
    if (busy || !validate(TOTAL)) return;

    busy = true;
    submit.dataset.state = 'busy';
    const stepError = steps[TOTAL - 1].querySelector('[data-step-error]');
    stepError.textContent = '';
    const data = Object.fromEntries(new FormData(form));
    data.consent = el.consent.checked;

    try {
      // Static hosting (GitHub Pages) has no backend: POST answers 404/405, or there is no endpoint at all.
      // In that case hand the lead off to WhatsApp / e-mail with everything pre-filled.
      if (!endpoint) return handoff(data);
      let res;
      try {
        res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(data),
        });
      } catch {
        return handoff(data); // network error / no server
      }
      if ([404, 405, 501].includes(res.status)) return handoff(data);
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);

      submit.dataset.state = 'done';
      track('lead_submit', { projectType: data.projectType, stage: data.stage });
      waLink.href = whatsappSummary(data);
      setTimeout(() => go(TOTAL + 1), 450);
    } catch (err) {
      submit.dataset.state = 'idle';
      stepError.innerHTML =
        'Não foi possível enviar agora. Tente novamente ou <a href="' +
        whatsappSummary(data) +
        '" target="_blank" rel="noopener">fale conosco pelo WhatsApp</a>.';
    } finally {
      busy = false;
    }
  });

  // Openers: any [data-open-lead]; [data-lead-type] preselects the project type and skips step 1
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-lead]');
    if (!trigger || e.metaKey || e.ctrlKey) return;
    e.preventDefault();

    if (current > TOTAL) reset();
    const type = trigger.dataset.leadType;
    let start = current;
    if (type && el.projectType) {
      const radio = form.querySelector(`input[name="projectType"][value="${type}"]`);
      if (radio) radio.checked = true;
      if (current === 1) start = 2;
    }
    go(start, { focus: false });
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu?.open) mobileMenu.close();
    openDialog(dialog, trigger);
    requestAnimationFrame(() => {
      const step = steps[start - 1];
      (step.querySelector('input:checked') || step.querySelector('input, select'))?.focus({ preventScroll: true });
    });
    track('lead_open', { source: trigger.dataset.source });
  });

  function handoff(data) {
    submit.dataset.state = 'idle';
    successTitle.textContent = 'Falta só um passo.';
    successText.textContent =
      'Seu resumo já está pronto. Envie pelo WhatsApp ou por e-mail e nossa equipe responde em breve.';
    waLabel.textContent = 'Enviar pelo WhatsApp';
    waLink.href = whatsappSummary(data);
    mailLink.href = mailSummary(data);
    mailLink.hidden = false;
    track('lead_handoff', { projectType: data.projectType, stage: data.stage });
    go(TOTAL + 1);
  }

  function reset() {
    successTitle.textContent = successDefaults.title;
    successText.textContent = successDefaults.text;
    waLabel.textContent = successDefaults.wa;
    mailLink.hidden = true;
    form.reset();
    submit.dataset.state = 'idle';
    form.querySelectorAll('.field[data-invalid]').forEach((f) => f.removeAttribute('data-invalid'));
    form.querySelectorAll('[data-step-error]').forEach((p) => (p.textContent = ''));
    go(1, { focus: false });
  }

  go(1, { focus: false });
}

function summaryLines(d) {
  return [
    d.projectType && `Tipo: ${LABELS.projectType[d.projectType] || d.projectType}`,
    d.stage && `Estágio: ${LABELS.stage[d.stage] || d.stage}`,
    (d.city || d.uf) && `Local: ${[d.city, d.uf].filter(Boolean).join(' — ')}`,
    d.size && `Porte: ${d.size}`,
    d.name && `Nome: ${d.name}${d.company ? ` (${d.company}${d.role ? `, ${d.role}` : ''})` : ''}`,
    d.email && `E-mail: ${d.email}`,
    d.phone && `WhatsApp: ${d.phone}`,
    d.message && `Mensagem: ${d.message}`,
  ].filter(Boolean);
}

function mailSummary(d) {
  const subject = `Projeto (${LABELS.projectType[d.projectType] || 'novo'}) — ${d.name || 'site BRShare'}`;
  const body = ['Olá! Vim pelo site da BRShare e gostaria de avaliar meu projeto.', '', ...summaryLines(d)].join('\n');
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function whatsappSummary(d) {
  const lines = ['Olá! Vim pelo site da BRShare. Seguem os dados do meu projeto:', ...summaryLines(d)];
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
