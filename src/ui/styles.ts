// One injected <style> for all TW Forge UI. Plain colors (this runs on the game page, not our themed
// Forge app) chosen to sit next to the game's own attack-size colouring.

const STYLE_ID = 'twf-styles';

export function injectStyles(): void {
  if (window.document.getElementById(STYLE_ID)) return;
  const style = window.document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    /* text-bottom rather than middle: the 18px pill is taller than the game's text line, and middle hangs
       it below the attack name and stretches the row. */
    .twf-wrap { display: inline-flex; align-items: center; gap: 4px; margin-left: 4px; vertical-align: text-bottom; }
    .twf-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 0 6px;
      border-radius: 3px;
      font-size: 11px;
      font-weight: 700;
      line-height: 18px;
      color: #fff;
      white-space: nowrap;
    }
    .twf-large { background: #b83227; }
    .twf-medium { background: #d9822b; }
    .twf-medium-small { background: #b8991f; }
    .twf-small { background: #5b8c5a; }
    .twf-fake { background: #5b8c5a; }
    .twf-unknown { background: #95a5a6; }
    .twf-dot {
      display: inline-block; width: 10px; height: 10px; border-radius: 50%;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
    }
    .twf-unit { display: inline-flex; align-items: center; gap: 2px; }
    .twf-unit-ic { width: 14px; height: 14px; display: block; }
    /* Watchtower indicator sits OUTSIDE the coloured pill (no background), followed by the doppler count. */
    .twf-wt { display: inline-flex; align-items: center; gap: 2px; }
    .twf-wt-ic { width: 14px; height: 14px; display: block; }
    .twf-dop {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 16px; height: 16px; padding: 0 3px; border-radius: 8px;
      background: #2e6da4; color: #fff; font-size: 10px; font-weight: 700; line-height: 16px;
    }

    /* Settings modal (game context — plain colours, fixed positioning). */
    .twf-modal-backdrop {
      position: fixed; inset: 0; z-index: 12000; background: rgba(0, 0, 0, 0.5);
      display: flex; align-items: center; justify-content: center;
    }
    .twf-modal {
      width: 380px; max-width: 92vw; box-sizing: border-box; padding: 16px 18px;
      background: #f4e4bc; border: 2px solid #7d510e; border-radius: 4px;
      color: #2b1c0a; font-size: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);
    }
    .twf-modal-title { font-size: 14px; font-weight: 700; margin-bottom: 12px; }
    .twf-field-label { display: block; font-weight: 700; margin: 10px 0 3px; }
    .twf-input {
      width: 100%; box-sizing: border-box; padding: 5px 6px; font-size: 12px;
      border: 1px solid #b0906a; border-radius: 2px; background: #fff;
    }
    .twf-key-row { display: flex; align-items: center; gap: 6px; }
    .twf-key-row .twf-settings-btn { white-space: nowrap; }
    .twf-connection-status { min-height: 16px; margin-top: 3px; font-size: 11px; color: #6a5a3a; }
    .twf-connection-ok { color: #27632a; }
    .twf-connection-error { color: #a0261d; }
    .twf-hint { font-size: 11px; color: #6a5a3a; margin-top: 10px; }
    .twf-preview { margin-top: 8px; }
    .twf-preview b { font-weight: 700; }
    .twf-rename-explainer {
      margin-top: 6px; padding: 6px 8px; border-left: 3px solid #7d510e; background: rgba(125, 81, 14, 0.08);
      font-size: 11px; line-height: 1.4; color: #4a3a1a;
    }
    .twf-ph-table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    .twf-ph-table tr { cursor: pointer; }
    .twf-ph-table tr:hover td { background: #e7d3a4; }
    .twf-ph-table td { padding: 2px 6px; border: 1px solid #cdb488; }
    .twf-ph-table td:first-child { white-space: nowrap; width: 1%; }
    .twf-ph-table code { font-family: 'Roboto Mono', monospace; color: #5a3a0a; }
    .twf-page-toggles {
      display: flex; flex-direction: column; gap: 4px; margin: 12px 0 0; padding: 8px 10px;
      border: 1px solid #cdb488;
    }
    .twf-page-toggles legend { padding: 0 4px; font-weight: 700; }
    .twf-page-toggles label { display: flex; align-items: center; gap: 6px; }
    .twf-modal-actions { margin-top: 16px; display: flex; gap: 8px; justify-content: flex-end; }
    .twf-settings-btn { padding: 4px 12px; cursor: pointer; }
    /* The entry in the game's settings menu. Everything but the mark itself is the game's own styling,
       so it only needs the icon sized and set beside the label. */
    .twf-menu-icon { width: 16px; height: 16px; vertical-align: text-bottom; margin-right: 4px; }
    .twf-menu-link { white-space: nowrap; }
    /* Inline next to the game's buttons, not floated: a float drops to its own line as soon as the bar
       runs out of width. The bar keeps all buttons on one line instead. */
    .twf-action-bar { white-space: nowrap; }
    .twf-action { margin-left: 4px; }
    .twf-banner {
      margin: 0 0 6px; padding: 6px 10px; font-size: 12px;
      background: #f4e4bc; border: 1px solid #7d510e; border-radius: 3px; color: #2b1c0a;
    }
    .twf-api-feedback { display: flex; align-items: center; justify-content: space-between; gap: 10px; }

    /* Detailed hover panel of a rated attack. Fixed, floats over the game; positioned in JS. */
    /* Every hover uses the same floating element (see hover-panel.ts); the classes below only give
       it a surface. Position, stacking and visibility live here, once. */
    .twf-hover { position: fixed; z-index: 12000; display: none; }
    .twf-rich {
      max-width: 320px;
      padding: 8px 10px; background: #f4e4bc; border: 2px solid #7d510e; border-radius: 4px;
      color: #2b1c0a; font-size: 12px; line-height: 1.45; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
    }
    .twf-rich-title { font-weight: 700; }
    .twf-rich-sub { font-size: 11px; color: #6a5a3a; margin-bottom: 4px; }
    .twf-rich-note { font-size: 11px; margin-top: 2px; }
    .twf-rich-section { margin-top: 6px; }
    .twf-rich-section-title { font-weight: 700; font-size: 11px; margin-bottom: 3px; }
    .twf-rich-transit { border-top: 1px solid #c9ad78; padding-top: 5px; }
    .twf-unit-grid { display: flex; flex-wrap: wrap; gap: 4px 10px; }
    .twf-unit-chip { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; }
    .twf-unit-chip img { width: 14px; height: 14px; display: block; }
    .twf-rich-links { margin-top: 7px; display: flex; gap: 12px; pointer-events: auto; }
    /* The panel paints its own parchment, so links in it need a colour of their own — the game's
       ink, not the browser's blue. Covers the deep links as well as the player and village links. */
    .twf-rich a { color: #5a3a0a; text-decoration: underline; }

    /* ------------------------------------------------------------------------------------------
       Everything the Forge adds to the village page.

       The game page is warm parchment. The obvious way to stand out from it is to go dark — and that
       is exactly what produced a zebra pattern, because our blocks sit scattered between the game's
       own tables and each one flipped the luminance. The distinction is carried by temperature
       instead: cool slate against warm sand is unmistakable at a glance, while every surface stays
       in the same brightness band as the page around it.

       The only dark element is the header bar — a rule, never a field. #53606d is the web app's own
       primary colour for light surfaces, so this reads as the same product, not a second theme.
       ------------------------------------------------------------------------------------------ */
    /* A full frame plus a shallow shadow lifts the block off the page. An accent edge on one side
       only looked like a stray rule wherever the block sat next to game furniture. */
    .twf-panel {
      border: 1px solid #c6ccd4;
      border-radius: 3px;
      background: #edeff2;
      color: #25303a;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(37, 48, 58, 0.18);
      font-size: 12px;
    }
    .twf-panel-header {
      display: flex; align-items: center; gap: 6px;
      padding: 4px 10px; background: #53606d; color: #f2f5f8;
      font-size: 10px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase;
    }
    .twf-panel a { color: #3a5a7a; }
    .twf-panel a:hover { color: #24435f; }

    /* Facts: one line per fact, carried by the game's own icon, value hard right so the column of
       values stays scannable regardless of how long the labels are. */
    .twf-facts-cell { padding: 8px !important; }
    .twf-fact {
      display: flex; align-items: center; gap: 8px;
      padding: 5px 10px; border-top: 1px solid #dbe0e6;
    }
    .twf-fact-icon { width: 18px; height: 18px; flex: none; display: block; }
    .twf-fact-label { flex: 1; min-width: 0; color: #61707e; }
    .twf-fact-value { font-weight: 700; text-align: right; overflow-wrap: anywhere; }
    /* The column holding the facts can get very narrow. There the label goes and the icon, whose
       tooltip names the fact, carries it alone. */
    .twf-facts { container-type: inline-size; }
    @container (max-width: 240px) {
      .twf-fact-label { display: none; }
      .twf-fact-value { flex: 1; text-align: left; }
    }
    .twf-info {
      display: inline-block; width: 12px; height: 12px; margin-right: 5px; border-radius: 50%;
      background: #8794a1; color: #fff; font-size: 9px; font-style: italic; line-height: 12px;
      text-align: center; vertical-align: 1px; cursor: help;
    }

    /* Notes: pinned under the game's own notes panel. */
    .twf-notes-cell { padding: 8px !important; }
    .twf-note { padding: 7px 10px; border-top: 1px solid #dbe0e6; }
    .twf-note-text { line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
    .twf-note-meta { display: flex; align-items: center; gap: 6px; margin-top: 4px; }
    .twf-note-author { font-size: 10px; color: #61707e; }
    .twf-note-type {
      padding: 1px 6px; border-radius: 8px; color: #fff;
      font-size: 9px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
    }
    .twf-note-off { background: #b83227; }
    .twf-note-def { background: #2e6da4; }

    /* Embedded champion reports. The report itself carries the game's own classes and is therefore
       styled by the game; everything below only frames and positions it. */
    .twf-champions { width: 100%; margin: 10px 0; }
    /* Two side by side on the regular game page; auto-fit only stacks them where the compact unit table
       below would not fit. Its minimum depends on the world's unit count and is set on the element. */
    .twf-champion-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(var(--twf-report-min, 340px), 1fr)); gap: 8px;
    }
    /* Frame and header are ours; the area holding the report is not painted at all. A report is game
       content and its tables bring their own backgrounds — putting our surface behind them left cool
       strips showing between and around them, which read as stray outlines. Leaving it transparent
       lets the page's own ground run through the whole report without a seam. */
    .twf-champion {
      border: 1px solid #c6ccd4; border-radius: 3px; overflow: hidden;
      box-shadow: 0 1px 3px rgba(37, 48, 58, 0.18);
    }
    .twf-champion-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 4px 10px; background: #53606d;
      font-size: 10px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase;
    }
    .twf-champion-label { color: #f2f5f8; }
    .twf-champion-head a { color: #cfdae6; text-transform: none; letter-spacing: 0; font-weight: 400; white-space: nowrap; }
    /* One surface from header to footer — the report no longer sits on its own island of parchment. */
    .twf-champion-body { padding: 8px; overflow-x: auto; }
    .twf-report > table, .twf-report > div { margin-bottom: 6px; }
    .twf-report-headline { margin: 2px 0; font-size: 13px; }
    .twf-report-section-title { margin: 8px 0 3px; font-size: 12px; color: #5a4a2a; }
    .twf-report-luck { display: flex; align-items: center; gap: 6px; margin: 4px 0 6px; font-size: 11px; }
    .twf-report-luck-icon { width: 18px; height: 18px; flex: none; }
    /* The game's luck bar is a track split in the middle; the fill grows out from there. */
    .twf-report-luck-track {
      position: relative; flex: 1; max-width: 120px; height: 12px;
      background: #e3d3ab; border: 1px solid #b0906a;
    }
    .twf-report-luck-track::before {
      content: ''; position: absolute; left: 50%; top: 0; bottom: 0; width: 1px; background: #7d510e;
    }
    .twf-report-luck-bar { position: absolute; top: 0; bottom: 0; }
    .twf-report-luck-good { left: 50%; background: #4f8a5b; }
    .twf-report-luck-bad { right: 50%; background: #b83227; }
    .twf-report-luck-value { font-weight: 700; }
    .twf-report-morale { margin-left: auto; color: #6a5a3a; }
    .twf-report-units-cell { padding: 0 !important; }
    /* Fixed layout gives every unit column the same share, which keeps attacker and defender rows aligned
       at any width. */
    .twf-report-units { width: 100%; table-layout: fixed; }
    table.vis.twf-report-units td { text-align: center; font-size: 11px; padding-left: 0; padding-right: 0; }
    table.vis.twf-report-units td:first-child { width: 56px; text-align: left; white-space: nowrap; color: #6a5a3a; }
    .twf-report-units img { width: 18px; height: 18px; display: block; margin: 0 auto; }
    /* The game fades empty unit counts rather than dropping the column. */
    .twf-report-units .hidden, .twf-report-units img.faded { opacity: 0.3; }
    .twf-report-building-columns { display: flex; gap: 6px; align-items: flex-start; }
    .twf-report-buildings { flex: 1; min-width: 0; table-layout: fixed; }
    /* The game gives the name column 60% and lets the level take the rest; without that the name
       column swallows the leftover space and the two look wildly out of proportion. */
    .twf-report-buildings th:first-child, .twf-report-buildings td:first-child { width: 60%; }
    .twf-report-building-icon { width: 16px; height: 16px; vertical-align: middle; }
    .twf-report-resource { margin-right: 8px; }

    /* Latest reports: directly above the game's report list. Columns mirror the web app's list —
       result, size, units, subject, time. */
    /* Sits on the game's parchment, so it takes the game's ink and link colour, not the panel's. */
    .twf-latest { margin-top: 10px; background: transparent; color: #000; }
    .twf-latest .twf-latest-table th, .twf-latest .twf-latest-table td:last-child { color: #000; }
    .twf-panel.twf-latest a, .twf-panel.twf-latest a:hover { color: #603000; }
    .twf-latest-table { width: 100%; border-collapse: collapse; }
    .twf-latest-table th {
      padding: 3px 8px; text-align: left; color: #61707e;
      font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
    }
    .twf-latest-table td { padding: 4px 8px; border-top: 1px solid #dbe0e6; vertical-align: middle; }
    .twf-latest-row { cursor: help; }
    .twf-latest-row:hover td { background: #e0e5ea; }
    .twf-latest-dot, .twf-latest-size, .twf-latest-icons { width: 1%; white-space: nowrap; }
    .twf-latest-icons img { display: inline-block; margin-right: 2px; }
    .twf-latest-subject { overflow-wrap: anywhere; }
    .twf-latest-table td:last-child { width: 1%; white-space: nowrap; color: #61707e; }

    /* Hover panel for a report row. Fixed, floats over the game; positioned in JS. It carries the
       accent edge too, so a panel appearing out of nowhere is still recognisably ours. */
    .twf-report-hover {
      width: 460px; max-width: 92vw; max-height: 88vh; overflow: auto;
      padding: 10px; background: #f4e4bc; color: #2b1c0a;
      border: 1px solid #c6ccd4; border-radius: 3px;
      box-shadow: 0 8px 26px rgba(20, 28, 36, 0.35);
      font-size: 12px;
    }
    .twf-report-hover a { color: #5a3a0a; }
    .twf-report-hover-loading { padding: 10px; color: #6a5a3a; }

    /* Detail panel behind the "troops outside" fact. Unlike the report hover this holds our own
       content, not a game report, so it wears the Forge surface rather than the game's parchment. */
    .twf-fact.twf-has-detail { cursor: help; }
    .twf-fact.twf-has-detail:hover { background: #e4e8ec; }
    .twf-troops-panel {
      width: 300px; max-width: 92vw;
      padding: 9px 11px; background: #edeff2; color: #25303a;
      border: 1px solid #c6ccd4; border-radius: 3px;
      box-shadow: 0 8px 26px rgba(20, 28, 36, 0.35);
      font-size: 12px; line-height: 1.45;
    }
    .twf-troops-panel a { color: #3a5a7a; }
    .twf-troops-title { display: block; font-weight: 700; }
    .twf-troops-origin { display: block; margin-bottom: 6px; font-size: 11px; color: #61707e; }
    .twf-troops-grid { margin-bottom: 6px; }
    /* Each army gets its own block; the rules between them are what makes several readable at all. */
    .twf-troops-movement { margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #dbe0e6; }
    .twf-troops-movement:last-of-type { margin-bottom: 0; border-bottom: 0; }
    .twf-troops-row { display: flex; gap: 8px; }
    .twf-troops-label { flex: none; width: 46px; color: #61707e; }
    .twf-new-tab-link { display: inline-flex; align-items: center; gap: 3px; }
    .twf-new-tab-link svg { width: 12px; height: 12px; flex: none; fill: currentColor; }
    .twf-troops-note { display: block; margin-top: 2px; font-size: 11px; color: #61707e; }

    /* Village dossier, inserted as native vis tables in the page's right-hand column. */
    .twf-dossier, .twf-attack-table { width: 100%; margin: 0 0 10px; }
    .twf-dossier > tbody > tr > td, .twf-attack-table > tbody > tr > td { padding: 8px; }
    .twf-dossier-title { font-weight: 700; }
    .twf-dossier-links { display: flex; gap: 12px; margin-top: 6px; }
    .twf-foreign-attack-table { width: 100%; margin-top: 4px; }
    .twf-report-icon { width: 14px; height: 14px; display: block; }
    .twf-foreign-attack-table td:first-child,
    .twf-foreign-attack-table td:last-child { white-space: nowrap; width: 1%; }
  `;
  window.document.head.appendChild(style);
}
