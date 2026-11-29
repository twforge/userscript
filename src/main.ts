import { isPageEnabled } from './config.ts';
import { gameData } from './env.ts';
import { runIncomings } from './pages/incomings.ts';
import { runInfoVillage } from './pages/info-village.ts';
import { runOverview } from './pages/overview.ts';
import { runSettings } from './pages/settings.ts';

async function main(): Promise<void> {
  const { world, screen, mode } = gameData();
  console.info(
    `[twforge] v${__TWFORGE_VERSION__} loaded on world ${world}, screen=${screen}${mode ? ` mode=${mode}` : ''}`,
  );

  if (screen === 'overview_villages' && mode === 'incomings' && isPageEnabled('incomings')) {
    await runIncomings();
  } else if (screen === 'overview' && isPageEnabled('overview')) {
    await runOverview();
  } else if (screen === 'info_village' && isPageEnabled('infoVillage')) {
    await runInfoVillage();
  } else if (screen === 'settings') {
    runSettings();
  }
}

// A failure in the script must never break the game page; report it and stop.
main().catch((error: unknown) => {
  console.error('[twforge] stopped:', error);
});
