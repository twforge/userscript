// screen=overview — a rating dot with the detailed hover on every row of the incoming-attacks widget.

import { gameData } from '../env.ts';
import { getApiKey } from '../config.ts';
import { fetchIncomingAttacks } from '../api/requests.ts';
import { injectStyles } from '../ui/styles.ts';
import { createRatingDot } from '../ui/rating-badge.ts';
import { attachRichHover } from '../ui/rich-tooltip.ts';
import { dopplerCounter } from '../match/source-count.ts';
import { showApiFeedback } from './api-feedback.ts';
import { markCommandWidget } from './attack-rows.ts';
import { apiLoaders } from './loaders.ts';

export async function runOverview(): Promise<void> {
  const widget = window.document.getElementById('commands_incomings');
  if (!widget) return;
  if (!getApiKey()) {
    showApiFeedback(undefined, widget);
    return;
  }

  const playerId = gameData().player?.id;
  if (playerId == null) return;

  // All attacks against the player rather than only this village's, so the doppler count is the same
  // as on the incomings screen.
  let attacks;
  try {
    attacks = await fetchIncomingAttacks({ defenderId: playerId });
  } catch (error) {
    console.error('[twforge] failed to fetch incoming attacks', error);
    showApiFeedback(error, widget);
    return;
  }

  injectStyles();
  const dopplerOf = dopplerCounter(attacks);
  const matched = markCommandWidget(widget, attacks, gameData().village?.id, (attack) => {
    // A dot rather than the full badge: the widget's rows are narrow, and the troop chips wrapped them.
    const dot = createRatingDot(attack.rating, dopplerOf(attack));
    attachRichHover(dot, attack, dopplerOf(attack), apiLoaders);
    return dot;
  });

  console.log(`[twforge] overview: ${attacks.length} attacks → ${matched} matched in the widget`);
}
