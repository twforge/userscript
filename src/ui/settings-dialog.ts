// Self-contained settings modal (game context). Holds the API key and the rename template with a
// clickable placeholder table and a live preview.

import { serverClock, worldHasWatchtower } from '../env.ts';
import {
  getApiKey,
  getRenameTemplate,
  isPageEnabled,
  resolveRenameTemplate,
  setApiKey,
  setPageEnabled,
  setRenameTemplate,
} from '../config.ts';
import { buildRenameName, RENAME_CLOSE, RENAME_OPEN, RENAME_PLACEHOLDERS } from '../features/rename.ts';
import { injectStyles } from './styles.ts';
import type { IncomingAttack } from '../api/types.ts';

export type ConnectionStatus = 'ok' | 'unauthorized' | 'unreachable';

/** Tests an API key without saving it. */
export type ConnectionCheck = (apiKey: string) => Promise<ConnectionStatus>;

const CONNECTION_MESSAGE: Record<ConnectionStatus, string> = {
  ok: 'Verbindung erfolgreich.',
  unauthorized: 'API-Key ist ungültig oder abgelaufen.',
  unreachable: 'Verbindung fehlgeschlagen. Bitte später erneut versuchen.',
};

// Sample attack + current name used only for the live template preview. The name carries an earlier
// result and a hand-written note, so the preview shows which part is replaced and which is kept.
const SAMPLE_NAME = 'Ramme';
const SAMPLE_CURRENT_NAME = `Ramme ${RENAME_OPEN} Klein ${RENAME_CLOSE} gedefft`;

function sampleAttack(): IncomingAttack {
  const arrival = new Date(serverClock().nowMs + 45 * 60_000).toISOString();
  return {
    id: 1,
    name: SAMPLE_NAME,
    commandId: 1,
    sourceId: 1,
    targetId: 1,
    sourceX: 480,
    sourceY: 655,
    arrival,
    sendTime: arrival,
    unit: 'light',
    attackerName: 'sKiLeRiX',
    attackerId: 1577344226,
    actions: [],
    attackCount: 1,
    rating: { attackSize: 'MEDIUM', isOffensive: true, watchtowerDetected: true, units: {} },
  };
}

export function openSettingsDialog(checkConnection: ConnectionCheck): void {
  injectStyles();
  if (window.document.getElementById('twf-modal')) return;

  const placeholders = RENAME_PLACEHOLDERS.filter((p) => !p.watchtowerOnly || worldHasWatchtower());
  const rows = placeholders
    .map((p) => `<tr data-key="${p.key}"><td><code>{${p.key}}</code></td><td>${p.desc}</td></tr>`)
    .join('');

  const backdrop = window.document.createElement('div');
  backdrop.id = 'twf-modal';
  backdrop.className = 'twf-modal-backdrop';
  backdrop.innerHTML = `
    <div class="twf-modal">
      <div class="twf-modal-title">TW Forge — Einstellungen</div>
      <label class="twf-field-label" for="twf-apikey">API-Key</label>
      <div class="twf-key-row">
        <input type="password" class="twf-input" id="twf-apikey" placeholder="API-Key aus TW Forge" autocomplete="off" />
        <button class="twf-settings-btn" id="twf-test-key">Verbindung testen</button>
      </div>
      <div class="twf-connection-status" id="twf-connection-status" aria-live="polite"></div>
      <label class="twf-field-label" for="twf-template">Rename-Template</label>
      <input type="text" class="twf-input" id="twf-template" />
      <div class="twf-preview">Vorschau: <b id="twf-preview-out"></b></div>
      <div class="twf-rename-explainer">
        So funktioniert's: TW Forge schreibt das Ergebnis der Vorlage zwischen
        <b>${RENAME_OPEN}</b> und <b>${RENAME_CLOSE}</b>. Was davor steht (der bisherige Name) und was
        du hinter <b>${RENAME_CLOSE}</b> ergänzt, bleibt erhalten. Beim nächsten Umbenennen wird nur
        der Teil dazwischen neu geschrieben; Angriffe, deren Name schon stimmt, bleiben zu.
        Zwischen <b>${RENAME_OPEN}</b> und <b>${RENAME_CLOSE}</b> also nichts von Hand ändern.
      </div>
      <div class="twf-hint">Platzhalter anklicken zum Einfügen:</div>
      <table class="twf-ph-table">${rows}</table>
      <fieldset class="twf-page-toggles">
        <legend>Aktive Seiten</legend>
        <label><input type="checkbox" id="twf-page-overview" /> Dorfübersicht</label>
        <label><input type="checkbox" id="twf-page-info-village" /> Dorfinfo</label>
        <label><input type="checkbox" id="twf-page-incomings" /> Angriffsübersicht</label>
      </fieldset>
      <div class="twf-modal-actions">
        <button class="twf-settings-btn" id="twf-close">Schließen</button>
        <button class="twf-settings-btn" id="twf-save">Speichern</button>
      </div>
    </div>`;
  window.document.body.appendChild(backdrop);

  const apiKeyInput = backdrop.querySelector<HTMLInputElement>('#twf-apikey')!;
  const templateInput = backdrop.querySelector<HTMLInputElement>('#twf-template')!;
  const previewOut = backdrop.querySelector<HTMLElement>('#twf-preview-out')!;
  const overviewEnabled = backdrop.querySelector<HTMLInputElement>('#twf-page-overview')!;
  const infoVillageEnabled = backdrop.querySelector<HTMLInputElement>('#twf-page-info-village')!;
  const incomingsEnabled = backdrop.querySelector<HTMLInputElement>('#twf-page-incomings')!;
  const testButton = backdrop.querySelector<HTMLButtonElement>('#twf-test-key')!;
  const connectionStatus = backdrop.querySelector<HTMLElement>('#twf-connection-status')!;

  apiKeyInput.value = getApiKey() ?? '';
  templateInput.value = getRenameTemplate();
  overviewEnabled.checked = isPageEnabled('overview');
  infoVillageEnabled.checked = isPageEnabled('infoVillage');
  incomingsEnabled.checked = isPageEnabled('incomings');

  const sample = sampleAttack();
  const clock = serverClock();
  const updatePreview = (): void => {
    const template = resolveRenameTemplate(templateInput.value);
    previewOut.textContent = `${SAMPLE_CURRENT_NAME}  →  ${buildRenameName(sample, template, SAMPLE_CURRENT_NAME, 3, clock)}`;
  };
  updatePreview();
  templateInput.addEventListener('input', updatePreview);

  testButton.addEventListener('click', async () => {
    testButton.disabled = true;
    connectionStatus.className = 'twf-connection-status';
    connectionStatus.textContent = 'Verbindung wird geprüft …';
    const status = await checkConnection(apiKeyInput.value);
    connectionStatus.classList.add(status === 'ok' ? 'twf-connection-ok' : 'twf-connection-error');
    connectionStatus.textContent = CONNECTION_MESSAGE[status];
    testButton.disabled = false;
  });

  // Click a placeholder row to append it, separated by " | ".
  backdrop.querySelector('.twf-ph-table')!.addEventListener('click', (event) => {
    const row = (event.target as HTMLElement).closest<HTMLElement>('tr[data-key]');
    const key = row?.dataset['key'];
    if (!key) return;
    const token = `{${key}}`;
    const current = templateInput.value.trim();
    templateInput.value = current ? `${current} | ${token}` : token;
    updatePreview();
  });

  const close = (): void => backdrop.remove();
  backdrop.querySelector('#twf-close')!.addEventListener('click', close);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
  });
  backdrop.querySelector('#twf-save')!.addEventListener('click', () => {
    setApiKey(apiKeyInput.value);
    setRenameTemplate(templateInput.value);
    setPageEnabled('overview', overviewEnabled.checked);
    setPageEnabled('infoVillage', infoVillageEnabled.checked);
    setPageEnabled('incomings', incomingsEnabled.checked);
    close();
  });
}
