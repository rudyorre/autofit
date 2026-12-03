// Clean, uniform Material-style 24x24 rounded stroke SVG icons (no emojis or Unicode dingbats).

export type IconName =
  | 'settings'
  | 'sync'
  | 'dark_mode'
  | 'light_mode'
  | 'close'
  | 'check'
  | 'edit'
  | 'chevron_down'
  | 'chevron_up'
  | 'chevron_right'
  | 'plus'
  | 'timer'
  | 'scale'
  | 'search'
  | 'star'
  | 'bolt'
  | 'spark'
  | 'insights'
  | 'calendar';

const ICON_PATHS: Record<IconName, string> = {
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  sync:
    '<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  dark_mode:
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  light_mode:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  close:
    '<path d="M18 6L6 18M6 6l12 12"/>',
  check:
    '<path d="M20 6L9 17l-5-5"/>',
  edit:
    '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  chevron_down:
    '<path d="M6 9l6 6 6-6"/>',
  chevron_up:
    '<path d="M18 15l-6-6-6 6"/>',
  chevron_right:
    '<path d="M9 18l6-6-6-6"/>',
  plus:
    '<path d="M12 5v14M5 12h14"/>',
  timer:
    '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  scale:
    '<path d="M6 7h12M4 12h16M8 7v10M16 7v10M3 10v4M21 10v4"/>',
  search:
    '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
  star:
    '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  bolt:
    '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  spark:
    '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>',
  insights:
    '<path d="M3 17l5-5 4 4 8-9"/><path d="M16 7h4v4"/>',
  calendar:
    '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
};

export function icon(name: IconName, size = 16, strokeWidth = 2): string {
  const inner = ICON_PATHS[name];
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display: inline-block; vertical-align: -0.15em; flex-shrink: 0;">${inner}</svg>`;
}
