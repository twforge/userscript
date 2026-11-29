/** Replaced at build time with the package version. */
declare const __TWFORGE_VERSION__: string;

/** The game's `game_data`, as far as the script reads it. */
interface GameData {
  world: string;
  screen: string;
  mode?: string;
  village?: { id: number; name: string; x: number; y: number; buildings?: Record<string, string> };
  player?: { id: number; name: string };
  /** Epoch ms when the page was generated. */
  time_generated?: number;
  /** The units this world has, in the order the game lists them in reports. */
  units?: string[];
  /** Start of every game link up to the screen name, with the active village and any sitter parameter. */
  link_base_pure?: string;
}

interface Window {
  /** Set by the game on every game.php page. */
  game_data?: GameData;
  /** Set by the loader (dist/twforge.user.js) before it loads the main script. */
  TWForgeConfig?: { baseUrl: string };
  /** Server timezone offset from UTC in seconds. */
  server_utc_diff?: number;
  /** Base URL of the game's graphics, e.g. ".../graphic/". */
  image_base?: string;
  /** The game's UI helpers. `UI.ToolTip` binds the styled game tooltip to jQuery-wrapped elements. */
  UI?: { ToolTip(elements: unknown, options?: Record<string, unknown>): void };
  /** The game's popup dialog. `show` renders the HTML synchronously into a styled popup. */
  Dialog?: { show(id: string, html: string): void; close(): void };
  /** jQuery, as shipped by the game. */
  $?: (selector: unknown) => unknown;
}
