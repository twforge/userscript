// screen=settings — hangs TW Forge into the game's own settings menu and opens the dialog on first use.
//
// The entry sits in the mode menu on the left, below the game's own items, because that is the list a
// player scans when they are looking for a setting. It is not a link: there is no settings *page* to
// navigate to, the entry opens the Forge dialog. If the game ever renames that menu the code falls
// back to a plain button above the content.

import { getApiKey } from '../config.ts';
import { checkApiConnection, isAuthError } from '../api/requests.ts';
import { injectStyles } from '../ui/styles.ts';
import { TW_FORGE_LOGO } from '../ui/logo.ts';
import { openSettingsDialog } from '../ui/settings-dialog.ts';

const ENTRY_ID = 'twf-settings-open';

export function runSettings(): void {
  injectStyles();

  if (!window.document.getElementById(ENTRY_ID) && !insertMenuEntry()) {
    insertFallbackButton();
  }

  if (!getApiKey()) openSettings(); // first-time setup
}

/** The settings dialog, testing keys against the TW Forge API. */
export function openSettings(): void {
  openSettingsDialog(async (apiKey) => {
    try {
      await checkApiConnection(apiKey);
      return 'ok';
    } catch (error) {
      return isAuthError(error) ? 'unauthorized' : 'unreachable';
    }
  });
}

/**
 * The mode menu is a `table.vis.modemenu` of one-cell rows. Emitting the same row keeps the game's
 * own styling — hover, borders, spacing — without a single rule of our own.
 */
function insertMenuEntry(): boolean {
  const menu = window.document.querySelector<HTMLTableElement>('table.modemenu');
  const body = menu?.tBodies[0];
  if (!body) return false;

  const row = body.insertRow();
  row.id = ENTRY_ID;
  const cell = row.insertCell();
  // The game sets this inline on every row; without it ours would be narrower than the rest.
  cell.style.minWidth = '80px';

  const link = window.document.createElement('a');
  link.href = '#';
  link.className = 'twf-menu-link';
  link.append(logo(), window.document.createTextNode('TW Forge'));
  link.addEventListener('click', (event) => {
    event.preventDefault();
    openSettings();
  });
  cell.appendChild(link);
  return true;
}

function insertFallbackButton(): void {
  const content = window.document.getElementById('content_value');
  if (!content) return;

  const button = window.document.createElement('button');
  button.id = ENTRY_ID;
  button.className = 'twf-settings-btn';
  button.append(logo(), window.document.createTextNode('TW Forge Einstellungen'));
  button.addEventListener('click', () => openSettings());
  content.insertBefore(button, content.firstChild);
}

function logo(): HTMLImageElement {
  const img = window.document.createElement('img');
  img.className = 'twf-menu-icon';
  img.src = TW_FORGE_LOGO;
  img.alt = '';
  return img;
}
