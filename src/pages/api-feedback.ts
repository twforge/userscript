import { isAuthError, isNotFound } from '../api/requests.ts';
import { getApiKey } from '../config.ts';

import { openSettings } from './settings.ts';
import { injectStyles } from '../ui/styles.ts';

const FEEDBACK_ID = 'twf-api-feedback';

export function showApiFeedback(error?: unknown, anchor?: HTMLElement | null): void {
  window.document.getElementById(FEEDBACK_ID)?.remove();
  // A village or report TW Forge does not know is nothing the player could fix.
  if (isNotFound(error)) return;

  injectStyles();
  const host =
    anchor ?? window.document.getElementById('content_value') ?? window.document.getElementById('contentContainer');
  if (!host) return;

  const unauthorized = !getApiKey() || isAuthError(error);
  const banner = window.document.createElement('div');
  banner.id = FEEDBACK_ID;
  banner.className = 'twf-banner twf-api-feedback';

  const message = window.document.createElement('span');
  message.textContent = unauthorized
    ? 'TW Forge: API-Key fehlt oder ist nicht mehr gültig.'
    : 'TW Forge: Daten konnten gerade nicht geladen werden. Bitte die Seite später neu laden.';
  banner.appendChild(message);

  if (unauthorized) {
    const button = window.document.createElement('button');
    button.className = 'twf-settings-btn';
    button.textContent = 'API-Key prüfen';
    button.addEventListener('click', () => openSettings());
    banner.appendChild(button);
  }

  host.prepend(banner);
}
