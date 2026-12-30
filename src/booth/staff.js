import { saveConfig } from '../shared/config.js';
import { clearToday, exportBoard } from '../shared/storage.js';

const ICONS = ['star', 'heart', 'crown', 'bolt'];

export function validateConfig(values, current) {
  const rawTarget = String(values.targetScore ?? '').trim();
  const rawSeconds = String(values.roundSeconds ?? '').trim();
  const targetScore = rawTarget === '' ? null : Number(rawTarget);
  const roundSeconds = Number(rawSeconds);

  if (targetScore !== null && (!/^\d+$/.test(rawTarget) || !Number.isSafeInteger(targetScore) || targetScore < 1 || targetScore > 1000000000)) {
    throw new Error('Target score must be a whole number from 1 to 1000000000, or blank.');
  }
  if (!/^\d+$/.test(rawSeconds) || !Number.isSafeInteger(roundSeconds) || roundSeconds < 1 || roundSeconds > 3600) {
    throw new Error('Round length must be a whole number from 1 to 3600 seconds.');
  }
  if (!ICONS.includes(values.targetIcon)) throw new Error('Choose a target icon.');
  if (typeof values.sound !== 'boolean') throw new Error('Choose a sound setting.');

  return { ...current, targetScore, roundSeconds, targetIcon: values.targetIcon, sound: values.sound };
}

export function createStaffPanel(ctx) {
  const overlay = document.createElement('div');
  overlay.hidden = true;
  overlay.innerHTML = `
    <style>
      .booth-staff[hidden] { display: none; }
      .booth-staff { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 18px; box-sizing: border-box; background: rgba(3, 10, 30, .78); font: 16px system-ui, sans-serif; color: #eefaff; }
      .booth-staff * { box-sizing: border-box; }
      .booth-staff__panel { width: min(520px, 100%); max-height: 100%; overflow: auto; padding: 24px; border: 1px solid #65cbe8; border-radius: 20px; background: #102645; box-shadow: 0 16px 70px #0009; }
      .booth-staff h2 { margin: 0 0 18px; font-size: 24px; }
      .booth-staff label { display: grid; gap: 6px; margin: 14px 0; }
      .booth-staff input:not([type=checkbox]), .booth-staff select { width: 100%; padding: 10px; color: #eefaff; background: #07182e; border: 1px solid #5b839c; border-radius: 8px; font: inherit; }
      .booth-staff .booth-staff__check { display: flex; align-items: center; gap: 10px; }
      .booth-staff input[type=checkbox] { width: 20px; height: 20px; accent-color: #54d6ee; }
      .booth-staff__actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
      .booth-staff button { padding: 10px 14px; border: 1px solid #71cde6; border-radius: 8px; background: #173c5b; color: #fff; font: inherit; cursor: pointer; }
      .booth-staff button[type=submit] { background: #087c91; }
      .booth-staff button:focus-visible, .booth-staff input:focus-visible, .booth-staff select:focus-visible { outline: 3px solid #ffdb79; outline-offset: 2px; }
      .booth-staff__confirm { margin-top: 14px; padding: 12px; border: 1px solid #ff8b94; border-radius: 8px; }
      .booth-staff__confirm[hidden] { display: none; }
      .booth-staff__message { min-height: 1.4em; margin: 10px 0 0; color: #ffe294; }
    </style>
    <section class="booth-staff__panel" role="dialog" aria-modal="true" aria-labelledby="booth-staff-title">
      <h2 id="booth-staff-title">Staff settings</h2>
      <form novalidate>
        <label>Target score (blank disables target)
          <input name="targetScore" type="number" min="1" max="1000000000" step="1" inputmode="numeric">
        </label>
        <label>Target icon
          <select name="targetIcon">
            <option value="star">★ Star</option>
            <option value="heart">♥ Heart</option>
            <option value="crown">♛ Crown</option>
            <option value="bolt">ϟ Bolt</option>
          </select>
        </label>
        <label>Round length (seconds)
          <input name="roundSeconds" type="number" min="1" max="3600" step="1" inputmode="numeric" required>
        </label>
        <label class="booth-staff__check"><input name="sound" type="checkbox"> Sound on</label>
        <div class="booth-staff__actions">
          <button type="submit">Save settings</button>
          <button type="button" data-action="close">Close</button>
        </div>
      </form>
      <div class="booth-staff__actions">
        <button type="button" data-action="reset">Reset today's board</button>
        <button type="button" data-action="export">Export board JSON</button>
      </div>
      <div class="booth-staff__confirm" hidden>
        <strong>Remove all of today's scores?</strong>
        <div class="booth-staff__actions">
          <button type="button" data-action="confirm-reset">Yes, reset today</button>
          <button type="button" data-action="cancel-reset">Cancel</button>
        </div>
      </div>
      <p class="booth-staff__message" role="status" aria-live="polite"></p>
    </section>`;
  overlay.className = 'booth-staff';
  document.body.append(overlay);

  const form = overlay.querySelector('form');
  const confirm = overlay.querySelector('.booth-staff__confirm');
  const message = overlay.querySelector('.booth-staff__message');
  const targetScore = form.elements.namedItem('targetScore');
  const targetIcon = form.elements.namedItem('targetIcon');
  const roundSeconds = form.elements.namedItem('roundSeconds');
  const sound = form.elements.namedItem('sound');

  function close() {
    overlay.hidden = true;
    confirm.hidden = true;
    ctx.canvas.focus();
  }

  function open() {
    targetScore.value = ctx.config.targetScore ?? '';
    targetIcon.value = ICONS.includes(ctx.config.targetIcon) ? ctx.config.targetIcon : 'star';
    roundSeconds.value = ctx.config.roundSeconds;
    sound.checked = ctx.config.sound;
    confirm.hidden = true;
    message.textContent = '';
    overlay.hidden = false;
    targetScore.focus();
  }

  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.shiftKey && !event.altKey && !event.metaKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) overlay.hidden ? open() : close();
      return;
    }
    if (overlay.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!confirm.hidden) confirm.hidden = true;
      else close();
    } else if (!overlay.contains(event.target)) {
      event.stopImmediatePropagation();
    }
  }, true);
  overlay.addEventListener('keydown', (event) => event.stopPropagation());

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const next = validateConfig({
        targetScore: targetScore.value,
        targetIcon: targetIcon.value,
        roundSeconds: roundSeconds.value,
        sound: sound.checked,
      }, ctx.config);
      Object.assign(ctx.config, next);
      saveConfig(ctx.config);
      ctx.audio.setMuted(!ctx.config.sound);
      ctx.bus.post({ type: 'config', config: { ...ctx.config } });
      message.textContent = 'Settings saved.';
    } catch (error) {
      message.textContent = error.message;
    }
  });

  overlay.addEventListener('click', (event) => {
    const action = event.target.closest('button[data-action]')?.dataset.action;
    if (action === 'close') close();
    if (action === 'reset') {
      confirm.hidden = false;
      message.textContent = '';
      confirm.querySelector('[data-action="cancel-reset"]').focus();
    }
    if (action === 'cancel-reset') confirm.hidden = true;
    if (action === 'confirm-reset') {
      clearToday();
      ctx.bus.post({ type: 'boardChanged' });
      confirm.hidden = true;
      message.textContent = "Today's board was reset.";
    }
    if (action === 'export') {
      const url = URL.createObjectURL(new Blob([exportBoard()], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'cloud-control-board.json';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      message.textContent = 'Board exported.';
    }
  });
}