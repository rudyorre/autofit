import './styles/tokens.css';
import './styles/layout.css';

import { api, localTodayISO, type UnifiedCheckinInput } from './api/client';
import type { BootstrapPayload, EnrichedLiftItemDTO, FeatureFlagsDTO, TrendPayload, WorkoutDTO, WorkoutSetInput } from './api/types';
import { drawCapsuleBarChart, drawMiniWaveCanvas } from './components/CapsuleChart';
import { renderMiniDayRingSVG } from './components/GappedRing';
import { bindAndDrawHorizonCanvas, renderHorizonExplorerHTML } from './components/HorizonExplorer';
import { icon } from './components/Icons';
import { flushOfflineQueue, generateLocalUUID, listQueuedWorkouts, logOrQueueWorkout } from './offline/queue';
import { renderCheckInDrawerHTML, renderCustomizeDrawerHTML } from './views/CheckInCustomizeDrawers';
import { renderCalibrationDrawerHTML, renderDataSyncDrawerHTML } from './views/Drawers';
import { renderFitnessViewHTML, type LiftPeriodKey } from './views/FitnessView';
import { renderHealthViewHTML } from './views/HealthView';
import {
  activeEquipInfoForItem,
  categoriesForDay,
  computeCalcWeights,
  groupActiveWorkoutByExercise,
  musclesForCategories,
  NEW_EXERCISE_EQUIP_OPTIONS,
  remainingRestSeconds,
  renderLiftLoggerViewHTML,
  renderLiftResultsStageHTML,
  resolveCatalogLifts,
  TARE_PRESETS,
  type LiftLoggerState,
} from './views/LiftLoggerView';
import { renderOverviewViewHTML } from './views/OverviewView';
import { renderSleepViewHTML } from './views/SleepView';

type TabKey = 'today' | 'fitness' | 'sleep' | 'health' | 'lift';

interface AppState {
  theme: 'light' | 'dark';
  viewport: 'desktop' | 'mobile';
  activeTab: TabKey;
  selectedDate: string;
  stepMode: '24h' | '7d';
  liftQuery: string;
  liftPeriod: LiftPeriodKey;
  calDrawerOpen: boolean;
  syncDrawerOpen: boolean;
  checkinDrawerOpen: boolean;
  checkinShowAll: boolean;
  customizeDrawerOpen: boolean;
  expandedPillars: Record<string, boolean>;
  explorerOpen: boolean;
  activeMetric: string;
  activeHorizon: string;
  bootstrap: BootstrapPayload | null;
  trend: TrendPayload | null;
  toastMessage: string | null;
  lift: LiftLoggerState;
}

const TAB_DEFAULT_METRICS: Record<TabKey, string> = {
  today: 'pillar:strength',
  fitness: 'lift:bench-press',
  sleep: 'pillar:sleep',
  health: 'lab:apob',
  lift: 'lift:bench-press',
};

function detectInitialViewport(): { viewport: 'desktop' | 'mobile'; forced: 'desktop' | 'mobile' | null } {
  const rootEl = document.getElementById('m3-app');
  const attr = (rootEl?.getAttribute('data-forced-viewport') || '').toLowerCase();
  if (attr === 'mobile' || attr === 'desktop') {
    return { viewport: attr, forced: attr };
  }
  const param = new URLSearchParams(window.location.search).get('viewport')?.toLowerCase();
  if (param === 'mobile' || param === 'desktop') {
    return { viewport: param, forced: param };
  }
  return { viewport: window.innerWidth < 760 ? 'mobile' : 'desktop', forced: null };
}

const initialViewport = detectInitialViewport();

const state: AppState = {
  theme: (localStorage.getItem('autofit_theme') as 'light' | 'dark') || 'light',
  viewport: initialViewport.viewport,
  activeTab: 'today',
  selectedDate: '',
  stepMode: '24h',
  liftQuery: '',
  liftPeriod: 'all',
  calDrawerOpen: false,
  syncDrawerOpen: false,
  checkinDrawerOpen: false,
  checkinShowAll: false,
  customizeDrawerOpen: false,
  expandedPillars: {},
  explorerOpen: false,
  activeMetric: 'pillar:strength',
  activeHorizon: 'all',
  bootstrap: null,
  trend: null,
  toastMessage: null,
  lift: {
    browseMode: 'schedule',
    selectedDate: localTodayISO(),
    selectedDayId: null,
    expandedMusclePools: {},
    searchQuery: '',
    selectedCategory: 'all',
    scheduleEditorOpen: false,
    scheduleDraftName: '',
    scheduleDraftTarget: 3,
    scheduleDraftRhythm: {},
    scheduleDraftDays: [],
    createFormOpen: false,
    createDraftName: '',
    calcOpen: false,
    sessionReviewOpen: false,
    expandedSlug: null,
    weightOverrides: {},
    setsOverrides: {},
    repsOverrides: {},
    equipKeyOverrides: {},
    calcTargetSlug: null,
    calcEquipKey: 'olympic_45',
    calcPlatesPerSide: [45, 10, 2.5],
    restEndAt: Number(sessionStorage.getItem('autofit_rest_end_at') || '0'),
    simulateOffline: false,
    queuedOfflineCount: 0,
  },
};

let toastTimer: number | null = null;
let restInterval: number | null = null;

function showToast(msg: string): void {
  state.toastMessage = msg;
  renderApp();
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    state.toastMessage = null;
    const el = document.getElementById('m3-toast-banner');
    if (el) el.remove();
  }, 3400);
}

function syncRestTimerInterval(): void {
  if (restInterval) {
    window.clearInterval(restInterval);
    restInterval = null;
  }
  if (!state.lift.restEndAt || state.lift.restEndAt <= Date.now()) {
    state.lift.restEndAt = 0;
    sessionStorage.removeItem('autofit_rest_end_at');
    return;
  }
  restInterval = window.setInterval(() => {
    const left = remainingRestSeconds(state.lift);
    if (left <= 0) {
      state.lift.restEndAt = 0;
      sessionStorage.removeItem('autofit_rest_end_at');
      if (restInterval) window.clearInterval(restInterval);
      restInterval = null;
      showToast('Rest complete — ready for next set!');
      return;
    }
    const clockEl = document.getElementById('rest-timer-clock');
    if (clockEl) {
      clockEl.innerHTML = `${icon('timer', 14)} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    }
  }, 500);
}

function startRestTimer(seconds: number): void {
  state.lift.restEndAt = Date.now() + seconds * 1000;
  sessionStorage.setItem('autofit_rest_end_at', String(state.lift.restEndAt));
  syncRestTimerInterval();
  renderApp();
}

function adjustRestTimer(deltaSec: number): void {
  if (!state.lift.restEndAt) return;
  const next = state.lift.restEndAt + deltaSec * 1000;
  if (next <= Date.now()) {
    cancelRestTimer();
    return;
  }
  state.lift.restEndAt = next;
  sessionStorage.setItem('autofit_rest_end_at', String(state.lift.restEndAt));
  syncRestTimerInterval();
  renderApp();
}

function cancelRestTimer(): void {
  state.lift.restEndAt = 0;
  sessionStorage.removeItem('autofit_rest_end_at');
  syncRestTimerInterval();
  renderApp();
}

async function refreshData(date?: string): Promise<void> {
  try {
    const reqDate = date || (state.activeTab === 'lift' ? state.lift.selectedDate : state.selectedDate || undefined);
    const boot = await api.getBootstrap(reqDate);
    state.bootstrap = boot;
    state.selectedDate = boot.selected_date;
    if (boot.today_date && !state.lift.selectedDate) {
      state.lift.selectedDate = boot.today_date;
    }
    const queued = await listQueuedWorkouts();
    state.lift.queuedOfflineCount = queued.length;
    await refreshTrend(state.activeMetric, state.activeHorizon, false);
    syncRestTimerInterval();
    renderApp();
  } catch (err) {
    showToast(`Offline / cached mode: ${(err as Error).message}`);
    renderApp();
  }
}

async function refreshTrend(metric: string, horizon: string, shouldRender = true): Promise<void> {
  state.activeMetric = metric;
  state.activeHorizon = horizon;
  try {
    state.trend = await api.getTrend(metric, horizon);
  } catch {
    // Keep existing trend if offline
  }
  if (shouldRender) renderApp();
}

function renderApp(): void {
  const root = document.getElementById('m3-app');
  if (!root) return;
  root.setAttribute('data-mode', state.theme);
  root.setAttribute('data-viewport', state.viewport);

  const boot = state.bootstrap;
  if (!boot) {
    root.innerHTML = `
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px;">
        <div style="width: 44px; height: 44px; border-radius: 14px; background: var(--m3-teal); color: var(--m3-canvas); display: flex; align-items: center; justify-content: center;">${icon('spark', 22, 2.2)}</div>
        <strong style="font-size: 15px;">Loading Autofit…</strong>
      </div>
    `;
    return;
  }

  const activeDay = boot.week_strip[boot.selected_index] || boot.week_strip[boot.week_strip.length - 1];
  const gh = boot.integrations?.google_health;
  const flags: FeatureFlagsDTO = boot.overview?.preferences?.feature_flags || {
    pillar_strength: true,
    pillar_cardio: false,
    pillar_sleep: false,
    pillar_weight: false,
    pillar_body_fat: false,
    pillar_flexibility: false,
    pillar_screen_time: false,
    view_health_labs: false,
    tool_ols_calibration: false,
    tool_wearable_intraday: false,
  };

  const hasCheckinPillars =
    flags.pillar_cardio ||
    flags.pillar_sleep ||
    flags.pillar_weight ||
    flags.pillar_body_fat ||
    flags.pillar_flexibility ||
    flags.pillar_screen_time;

  // Redirect back to Overview if user toggled off the tab they were currently viewing
  if (state.activeTab === 'health' && !flags.view_health_labs) {
    state.activeTab = 'today';
  }
  if (state.activeTab === 'sleep' && !flags.pillar_sleep) {
    state.activeTab = 'today';
  }
  if (!hasCheckinPillars && state.checkinDrawerOpen) {
    state.checkinDrawerOpen = false;
  }

  const fitnessNavLabel = flags.pillar_cardio ? 'Fitness' : 'Lifts';
  const tabTitles: Record<TabKey, string> = {
    today: 'Overview',
    fitness: flags.pillar_cardio ? 'Fitness & Lifts' : 'Lifts & Progression',
    sleep: 'Sleep & Recovery',
    health: 'Clinical Health',
    lift: 'Lift Logger',
  };

  const weekStripHTML = (boot.week_strip || [])
    .map((d, idx) => {
      const sel = idx === boot.selected_index;
      return `
        <button
          type="button"
          id="cal-day-${d.date}"
          class="cal-btn"
          data-select-date="${d.date}"
          data-sel="${sel ? 'true' : 'false'}"
        >
          <span style="font-size: 11px; color: var(--m3-ink-2);">${d.day_letter}</span>
          ${renderMiniDayRingSVG(d.steps / 10000, d.day_num, sel)}
        </button>
      `;
    })
    .join('');

  let tabBodyHTML = '';
  switch (state.activeTab) {
    case 'today':
      tabBodyHTML = renderOverviewViewHTML(boot, state.expandedPillars, state.stepMode);
      break;
    case 'fitness':
      tabBodyHTML = renderFitnessViewHTML(boot, state.liftQuery, state.liftPeriod);
      break;
    case 'sleep':
      tabBodyHTML = renderSleepViewHTML(boot);
      break;
    case 'health':
      tabBodyHTML = renderHealthViewHTML(boot);
      break;
    case 'lift':
      tabBodyHTML = renderLiftLoggerViewHTML(boot, state.lift);
      break;
  }

  const showWeekStrip =
    state.activeTab === 'sleep' || (state.activeTab === 'today' && flags.tool_wearable_intraday);

  root.innerHTML = `
    <div class="app-shell">
      <!-- Desktop Left Navigation Rail (Feature-Flagged) -->
      <aside id="m3-rail" aria-label="Primary Navigation">
        <div style="display: flex; flex-direction: column; align-items: center; gap: 18px; width: 100%;">
          <button
            type="button"
            id="rail-fab-lift"
            data-switch-tab="lift"
            data-active="${state.activeTab === 'lift' ? 'true' : 'false'}"
            style="width: 56px; height: 56px; border-radius: 18px; background: var(--m3-teal); color: var(--m3-canvas); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 12px; font-weight: 700;"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
            <span>Lift</span>
          </button>

          <nav style="display: flex; flex-direction: column; gap: 14px; width: 100%;">
            ${renderRailBtn('today', 'Overview', '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>')}
            ${renderRailBtn('fitness', fitnessNavLabel, '<path d="M3 17l5-5 4 4 8-9"/><path d="M16 7h4v4"/>')}
            ${
              flags.pillar_sleep
                ? renderRailBtn('sleep', 'Sleep', '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>')
                : ''
            }
            ${
              flags.view_health_labs
                ? renderRailBtn('health', 'Health', '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>')
                : ''
            }
          </nav>
        </div>

        <div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">
          <button type="button" data-action="open-customize" class="rail-util-btn" title="Settings &amp; Pillars" aria-label="Settings">${icon('settings', 19)}</button>
          <button type="button" data-action="open-sync" class="rail-util-btn" title="Sync &amp; Export" aria-label="Sync and Export" style="position: relative;">
            ${icon('sync', 18)}${gh?.status === 'expiring_soon' ? '<span style="position: absolute; top: 6px; right: 6px; width: 6px; height: 6px; border-radius: 999px; background: var(--m3-amber);"></span>' : ''}
          </button>
          <button type="button" data-action="toggle-theme" class="rail-util-btn" title="${state.theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}" aria-label="Toggle Theme">${icon(state.theme === 'light' ? 'dark_mode' : 'light_mode', 18)}</button>
        </div>
      </aside>

      <!-- Main Content Stage -->
      <main class="main-stage">
        <div class="stage-inner">
          <!-- Calm Context Bar -->
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <h1 id="top-view-title" style="margin: 0; font-size: 19px; font-weight: 800; letter-spacing: -0.02em;">
                  ${tabTitles[state.activeTab]}
                </h1>
                ${
                  flags.tool_wearable_intraday
                    ? `<button
                         type="button"
                         id="btn-device-pill"
                         data-toggle-sync="true"
                         style="background: var(--m3-surface); padding: 5px 10px 5px 8px; border-radius: 9999px; display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 600;"
                       >
                         <span style="width: 7px; height: 7px; border-radius: 9999px; background: var(--m3-teal);"></span>
                         <span>Fitbit Air</span>
                         <span class="tabular" style="color: var(--m3-ink-2); font-weight: 500;">${activeDay?.battery_pct || 92}%</span>
                       </button>`
                    : ''
                }
              </div>

              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                ${
                  hasCheckinPillars
                    ? `<button
                         type="button"
                         id="btn-open-checkin"
                         class="m3-pill"
                         style="background: var(--m3-surface); padding: 6px 11px;"
                       >
                         ${state.checkinDrawerOpen ? 'Close Check-In' : '+ Check-In'}
                       </button>`
                    : ''
                }
                <button
                  type="button"
                  id="btn-toggle-explorer"
                  class="m3-btn-tonal"
                  style="padding: 6px 11px;"
                >
                  ${state.explorerOpen ? 'Hide Chart' : 'Trends'}
                </button>
                ${
                  flags.tool_ols_calibration
                    ? `<button
                         type="button"
                         id="btn-tune-scores"
                         class="m3-pill"
                         style="background: var(--m3-surface); padding: 6px 11px;"
                       >Tune</button>`
                    : ''
                }
                <button
                  type="button"
                  data-action="open-customize"
                  class="m3-pill mobile-only-ctrl"
                  style="background: var(--m3-surface); padding: 7px 9px;"
                  title="Settings"
                  aria-label="Settings"
                >${icon('settings', 16)}</button>
                <button
                  type="button"
                  data-action="open-sync"
                  class="m3-pill mobile-only-ctrl"
                  style="background: var(--m3-surface); padding: 7px 9px;"
                  title="Sync &amp; Export"
                  aria-label="Sync and Export"
                >${icon('sync', 16)}</button>
                <button
                  type="button"
                  data-action="toggle-theme"
                  class="m3-pill mobile-only-ctrl"
                  style="background: var(--m3-surface); padding: 7px 9px;"
                  title="Toggle Theme"
                  aria-label="Toggle Theme"
                >${icon(state.theme === 'light' ? 'dark_mode' : 'light_mode', 16)}</button>
              </div>
            </div>

            ${
              showWeekStrip
                ? `<div id="week-strip" style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 3px;">
                     ${weekStripHTML}
                   </div>`
                : ''
            }
          </div>

          ${renderCheckInDrawerHTML(boot, state.checkinDrawerOpen, state.checkinShowAll)}
          ${renderCustomizeDrawerHTML(boot, state.customizeDrawerOpen)}
          ${renderCalibrationDrawerHTML(boot, state.calDrawerOpen && flags.tool_ols_calibration)}
          ${renderDataSyncDrawerHTML(boot, state.syncDrawerOpen, state.lift.simulateOffline, state.lift.queuedOfflineCount)}

          ${
            state.explorerOpen
              ? renderHorizonExplorerHTML(
                  state.trend,
                  boot.metric_catalog || [],
                  state.activeHorizon,
                  state.activeTab !== 'fitness'
                )
              : ''
          }

          ${tabBodyHTML}
        </div>
      </main>

      <!-- Mobile Sticky Frosted Pill Dock + Squircle + Lift FAB (Feature-Flagged) -->
      <div id="m3-floating-dock" role="navigation" aria-label="Mobile Navigation">
        <div class="dock-pill">
          ${renderDockBtn('today', 'Overview')}
          ${renderDockBtn('fitness', fitnessNavLabel)}
          ${flags.pillar_sleep ? renderDockBtn('sleep', 'Sleep') : ''}
          ${flags.view_health_labs ? renderDockBtn('health', 'Health') : ''}
        </div>
        <button
          type="button"
          id="dock-fab-lift"
          data-switch-tab="lift"
          data-active="${state.activeTab === 'lift' ? 'true' : 'false'}"
          class="dock-fab"
          aria-label="Log Lift"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          <span style="font-size: 10px;">Lift</span>
        </button>
      </div>
    </div>

    ${
      state.toastMessage
        ? `<div id="m3-toast-banner" class="m3-toast" role="status">${escapeHtml(state.toastMessage)}</div>`
        : ''
    }
  `;

  // Post-render Canvas drawing & interactive bindings
  hydrateCanvases(boot);
  bindInteractiveHandlers(root, boot);
}

function renderRailBtn(tab: TabKey, label: string, svgInner: string): string {
  return `
    <button type="button" id="rail-nav-${tab}" data-switch-tab="${tab}" data-active="${state.activeTab === tab ? 'true' : 'false'}" class="rail-btn">
      <span class="rail-pill">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">${svgInner}</svg>
      </span>
      <span>${label}</span>
    </button>
  `;
}

function renderDockBtn(tab: TabKey, label: string): string {
  return `
    <button type="button" id="dock-nav-${tab}" data-switch-tab="${tab}" data-active="${state.activeTab === tab ? 'true' : 'false'}" class="dock-tab">
      <span>${label}</span>
    </button>
  `;
}

function hydrateCanvases(boot: BootstrapPayload): void {
  if (state.explorerOpen && state.trend) {
    bindAndDrawHorizonCanvas(
      document.getElementById('longTermCanvas') as HTMLCanvasElement | null,
      document.getElementById('trend-scrub-readout'),
      state.trend
    );
  }

  if (state.activeTab === 'today') {
    const stepsCanvas = document.getElementById('stepsCapsuleCanvas') as HTMLCanvasElement | null;
    if (state.stepMode === '24h') {
      const hrs = boot.intraday?.hourly_steps || new Array(24).fill(0);
      const lbls = hrs.map((_, i) => (i === 0 ? '12a' : i === 6 ? '6a' : i === 12 ? '12p' : i === 18 ? '6p' : i === 23 ? '11p' : ''));
      drawCapsuleBarChart(stepsCanvas, hrs, lbls, '--m3-teal');
    } else {
      const vals = (boot.week_strip || []).map((d) => d.steps);
      const lbls = (boot.week_strip || []).map((d) => d.day_letter);
      drawCapsuleBarChart(stepsCanvas, vals, lbls, '--m3-teal', 10000);
    }

    drawMiniWaveCanvas(
      document.getElementById('rhrMiniWaveCanvas') as HTMLCanvasElement | null,
      boot.intraday?.intraday_hr || [56, 54, 53, 52, 51, 52, 50],
      '--m3-coral'
    );
  }

  if (state.activeTab === 'sleep') {
    const sl14 = boot.intraday?.sleep_14d || [];
    drawCapsuleBarChart(
      document.getElementById('sleep14dCanvas') as HTMLCanvasElement | null,
      sl14.map((d) => d.hours),
      sl14.map((d) => d.label),
      '--m3-blue',
      7.75
    );
  }
}

function bindInteractiveHandlers(root: HTMLElement, boot: BootstrapPayload): void {
  // Theme toggle (rail + mobile context bar)
  root.querySelectorAll<HTMLElement>('[data-action="toggle-theme"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('autofit_theme', state.theme);
      renderApp();
    });
  });

  // Tab switching (Desktop Left Rail + Mobile Dock + In-Card Buttons)
  root.querySelectorAll<HTMLElement>('[data-switch-tab]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const tab = el.getAttribute('data-switch-tab') as TabKey;
      if (!tab) return;
      state.activeTab = tab;
      state.calDrawerOpen = false;
      state.syncDrawerOpen = false;
      state.checkinDrawerOpen = false;
      state.customizeDrawerOpen = false;
      state.explorerOpen = tab === 'fitness';
      if (tab === 'fitness' && !state.activeMetric.startsWith('lift:') && state.activeMetric !== 'vo2') {
        void refreshTrend('lift:bench-press', state.activeHorizon, true);
      } else if (tab === 'lift') {
        void refreshData(state.lift.selectedDate);
      } else {
        renderApp();
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
  });

  // Drawers & Explorer toggles
  const toggleCheckin = () => {
    state.checkinDrawerOpen = !state.checkinDrawerOpen;
    if (state.checkinDrawerOpen) {
      state.customizeDrawerOpen = false;
      state.syncDrawerOpen = false;
      state.calDrawerOpen = false;
    }
    renderApp();
  };
  const toggleCustomize = () => {
    state.customizeDrawerOpen = !state.customizeDrawerOpen;
    if (state.customizeDrawerOpen) {
      state.checkinDrawerOpen = false;
      state.syncDrawerOpen = false;
      state.calDrawerOpen = false;
    }
    renderApp();
  };

  document.getElementById('btn-open-checkin')?.addEventListener('click', toggleCheckin);
  document.getElementById('btn-hero-checkin')?.addEventListener('click', toggleCheckin);
  document.getElementById('btn-close-checkin')?.addEventListener('click', () => {
    state.checkinDrawerOpen = false;
    renderApp();
  });
  document.getElementById('btn-toggle-all-checkin')?.addEventListener('click', () => {
    state.checkinShowAll = !state.checkinShowAll;
    renderApp();
  });

  root.querySelectorAll<HTMLElement>('[data-action="open-customize"]').forEach((btn) => {
    btn.addEventListener('click', toggleCustomize);
  });
  document.getElementById('btn-hero-customize')?.addEventListener('click', toggleCustomize);
  document.getElementById('btn-footer-customize')?.addEventListener('click', toggleCustomize);
  document.getElementById('btn-close-customize')?.addEventListener('click', () => {
    state.customizeDrawerOpen = false;
    renderApp();
  });

  document.getElementById('btn-tune-scores')?.addEventListener('click', () => {
    state.calDrawerOpen = !state.calDrawerOpen;
    renderApp();
  });
  document.getElementById('btn-close-cal')?.addEventListener('click', () => {
    state.calDrawerOpen = false;
    renderApp();
  });
  const toggleSync = () => {
    state.syncDrawerOpen = !state.syncDrawerOpen;
    if (state.syncDrawerOpen) {
      state.checkinDrawerOpen = false;
      state.customizeDrawerOpen = false;
    }
    renderApp();
  };
  root.querySelectorAll<HTMLElement>('[data-action="open-sync"]').forEach((btn) => {
    btn.addEventListener('click', toggleSync);
  });
  document.getElementById('btn-device-pill')?.addEventListener('click', toggleSync);
  document.getElementById('btn-close-sync')?.addEventListener('click', () => {
    state.syncDrawerOpen = false;
    renderApp();
  });
  document.getElementById('btn-toggle-explorer')?.addEventListener('click', () => {
    const nextOpen = !state.explorerOpen;
    state.explorerOpen = nextOpen;
    if (nextOpen) {
      const targetMetric = TAB_DEFAULT_METRICS[state.activeTab] || 'pillar:strength';
      if (state.activeTab !== 'fitness' && state.activeMetric !== targetMetric) {
        void refreshTrend(targetMetric, state.activeHorizon, true);
        return;
      }
    }
    renderApp();
  });
  document.getElementById('btn-close-explorer')?.addEventListener('click', () => {
    state.explorerOpen = false;
    renderApp();
  });

  // Glass-Box Pillar Card: expand/collapse "Under the Hood" raw breakdown
  root.querySelectorAll<HTMLElement>('[data-toggle-hood]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.getAttribute('data-toggle-hood') || '';
      if (key) {
        state.expandedPillars[key] = !state.expandedPillars[key];
        renderApp();
      }
    });
  });

  // Instant Feature Flag Toggles (persisted in SQLite user_preferences)
  root.querySelectorAll<HTMLElement>('[data-toggle-flag]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const flagKey = btn.getAttribute('data-toggle-flag') as keyof FeatureFlagsDTO | null;
      const prefs = boot.overview?.preferences;
      if (!flagKey || !prefs) return;
      const nextPrefs = {
        ...prefs,
        feature_flags: {
          ...prefs.feature_flags,
          [flagKey]: !prefs.feature_flags[flagKey],
        },
      };
      try {
        await api.updatePreferences(nextPrefs);
        await refreshData(state.selectedDate);
      } catch (err) {
        showToast(`Flag update failed: ${(err as Error).message}`);
      }
    });
  });

  // Active Phase Editor: Toggle Focus Pillar (max 2)
  root.querySelectorAll<HTMLElement>('[data-toggle-focus]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.getAttribute('data-toggle-focus') || '';
      const phase = boot.overview?.phase;
      if (!key || !phase) return;
      const cur = [...(phase.focus_pillars || [])];
      const idx = cur.indexOf(key);
      if (idx >= 0) {
        if (cur.length === 1) {
          showToast('Keep at least 1 Focus pillar in your active phase.');
          return;
        }
        cur.splice(idx, 1);
      } else {
        if (cur.length >= 2) {
          cur.shift(); // Keep clean 1-2 focus limit by cycling oldest out
        }
        cur.push(key);
      }
      try {
        await api.updateActivePhase({ ...phase, focus_pillars: cur });
        await refreshData(state.selectedDate);
      } catch (err) {
        showToast(`Phase update failed: ${(err as Error).message}`);
      }
    });
  });

  // Active Phase Form Submit (Name, Start Date, Maintenance Floor)
  document.getElementById('form-phase-editor')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const phase = boot.overview?.phase;
    if (!phase) return;
    const name = (document.getElementById('in-phase-name') as HTMLInputElement)?.value.trim() || phase.name;
    const startDate = (document.getElementById('in-phase-start') as HTMLInputElement)?.value || phase.start_date;
    const floorVal = parseFloat((document.getElementById('in-phase-floor') as HTMLInputElement)?.value || '75');
    const floors: Record<string, number> = { ...(phase.floors || {}) };
    ['strength', 'cardio', 'sleep', 'weight', 'body_fat', 'flexibility', 'screen_time'].forEach((k) => {
      floors[k] = Number.isFinite(floorVal) ? floorVal : 75;
    });
    try {
      await api.updateActivePhase({ ...phase, name, start_date: startDate, floors });
      showToast(`Updated phase "${name}"!`);
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`Phase save failed: ${(err as Error).message}`);
    }
  });

  // Formula Cohort & Optimal Targets Submit (recomputes all scores on demand!)
  document.getElementById('form-formula-prefs')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prefs = boot.overview?.preferences;
    if (!prefs) return;
    const sex = ((document.getElementById('in-pref-sex') as HTMLSelectElement)?.value || prefs.sex) as 'male' | 'female';
    const age = parseInt((document.getElementById('in-pref-age') as HTMLInputElement)?.value || String(prefs.age), 10);
    const weightTarget = parseFloat((document.getElementById('in-pref-weight') as HTMLInputElement)?.value || String(prefs.weight_target_lb));
    const bfLo = parseFloat((document.getElementById('in-pref-bflo') as HTMLInputElement)?.value || String(prefs.bf_opt_low));
    const bfHi = parseFloat((document.getElementById('in-pref-bfhi') as HTMLInputElement)?.value || String(prefs.bf_opt_high));
    const screenTarget = parseInt((document.getElementById('in-pref-screen') as HTMLInputElement)?.value || String(prefs.screen_time_target_min), 10);
    const mobTarget = parseInt((document.getElementById('in-pref-mob') as HTMLInputElement)?.value || String(prefs.mobility_weekly_target_min), 10);

    try {
      await api.updatePreferences({
        ...prefs,
        sex,
        age: Number.isFinite(age) ? age : prefs.age,
        weight_target_lb: Number.isFinite(weightTarget) ? weightTarget : prefs.weight_target_lb,
        bf_opt_low: Number.isFinite(bfLo) ? bfLo : prefs.bf_opt_low,
        bf_opt_high: Number.isFinite(bfHi) ? bfHi : prefs.bf_opt_high,
        screen_time_target_min: Number.isFinite(screenTarget) ? screenTarget : prefs.screen_time_target_min,
        mobility_weekly_target_min: Number.isFinite(mobTarget) ? mobTarget : prefs.mobility_weekly_target_min,
      });
      showToast('Formulas updated — all scores recalculated on demand!');
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`Formula save failed: ${(err as Error).message}`);
    }
  });

  // Unified Fast Check-In Form Submit
  document.getElementById('form-unified-checkin')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const numVal = (id: string): number => {
      const raw = (document.getElementById(id) as HTMLInputElement | null)?.value?.trim() || '';
      if (!raw) return 0;
      const v = parseFloat(raw);
      return Number.isFinite(v) ? v : 0;
    };
    const hasVal = (id: string): boolean => {
      return ((document.getElementById(id) as HTMLInputElement | null)?.value?.trim() || '') !== '';
    };

    const localDate = (document.getElementById('in-chk-date') as HTMLInputElement | null)?.value || state.selectedDate;
    const screenH = numVal('in-chk-screen-h');
    const screenM = numVal('in-chk-screen-m');
    const screenTotalMin = hasVal('in-chk-screen-h') || hasVal('in-chk-screen-m') ? Math.round(screenH * 60 + screenM) : 0;

    const romTests: Array<{ test_slug: string; value_num: number; unit: string }> = [];
    if (hasVal('in-rom-ankle')) romTests.push({ test_slug: 'ankle_ktw_cm', value_num: numVal('in-rom-ankle'), unit: 'cm' });
    if (hasVal('in-rom-reach')) romTests.push({ test_slug: 'sit_reach_in', value_num: numVal('in-rom-reach'), unit: 'in' });
    if (hasVal('in-rom-shoulder')) romTests.push({ test_slug: 'shoulder_flex_deg', value_num: numVal('in-rom-shoulder'), unit: 'deg' });
    if (hasVal('in-rom-squat')) romTests.push({ test_slug: 'deep_squat_score', value_num: numVal('in-rom-squat'), unit: '/5' });

    const payload: UnifiedCheckinInput = {
      local_date: localDate,
      weight_lb: numVal('in-chk-weight'),
      body_fat_pct: numVal('in-chk-bf'),
      waist_in: numVal('in-chk-waist'),
      screen_time_min: screenTotalMin,
      mobility_min: Math.round(numVal('in-chk-mob-min')),
      sleep_hours: numVal('in-chk-sleep-hrs'),
      sleep_efficiency_pct: numVal('in-chk-sleep-eff'),
      cardio_min: numVal('in-chk-cardio-min'),
      cardio_distance_mi: numVal('in-chk-cardio-mi'),
      cardio_avg_hr: Math.round(numVal('in-chk-cardio-hr')),
      mobility_tests: romTests,
    };

    try {
      const res = await api.logCheckin(payload);
      state.checkinDrawerOpen = false;
      const summary = res.logged?.length ? res.logged.join(', ') : 'check-in';
      showToast(`Saved ${summary} — scores updated!`);
      await refreshData(localDate);
    } catch (err) {
      showToast(`Check-in failed: ${(err as Error).message}`);
    }
  });

  // 7-day Calendar selection
  root.querySelectorAll<HTMLElement>('[data-select-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dt = btn.getAttribute('data-select-date');
      if (dt) void refreshData(dt);
    });
  });

  // Open any metric in Longitudinal Explorer
  root.querySelectorAll<HTMLElement>('[data-open-metric]').forEach((el) => {
    el.addEventListener('click', (e) => {
      // Ignore clicks directly on nested inputs or buttons unless it's the metric button itself
      const target = e.target as HTMLElement;
      if (target !== el && (target.tagName === 'INPUT' || target.tagName === 'BUTTON' || target.closest('form'))) {
        return;
      }
      const mKey = el.getAttribute('data-open-metric');
      if (mKey) {
        state.explorerOpen = true;
        void refreshTrend(mKey, state.activeHorizon, true).then(() => {
          document.getElementById('trend-explorer-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
    });
  });

  // Horizon Explorer chips & horizon buttons
  root.querySelectorAll<HTMLElement>('[data-metric-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const k = chip.getAttribute('data-metric-chip');
      if (k) void refreshTrend(k, state.activeHorizon, true);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-hz-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hz = btn.getAttribute('data-hz-btn');
      if (hz) void refreshTrend(state.activeMetric, hz, true);
    });
  });

  // Today View: 24h vs 7d step toggle + Quick Weight form
  root.querySelectorAll<HTMLElement>('[data-step-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.stepMode = (btn.getAttribute('data-step-mode') as '24h' | '7d') || '24h';
      renderApp();
    });
  });

  document.getElementById('form-quick-weight')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = document.getElementById('input-quick-weight') as HTMLInputElement | null;
    const val = parseFloat(inp?.value || '');
    if (!val || val < 60 || val > 500) {
      showToast('Enter a valid body weight in lb');
      return;
    }
    try {
      await api.logBody(val, boot.body?.body_fat_pct, state.selectedDate);
      showToast(`Logged ${val.toFixed(1)} lb — EWMA & outbound ledger updated!`);
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`Weight log failed: ${(err as Error).message}`);
    }
  });

  // Score Calibration Form
  document.getElementById('form-calibration')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = parseFloat((document.getElementById('in-cal-r') as HTMLInputElement)?.value || '84');
    const s = parseFloat((document.getElementById('in-cal-s') as HTMLInputElement)?.value || '88');
    const c = parseFloat((document.getElementById('in-cal-c') as HTMLInputElement)?.value || '412');
    try {
      await api.saveCalibration(r, s, c, state.selectedDate);
      state.calDrawerOpen = false;
      showToast('OLS Calibration curve updated!');
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`Calibration error: ${(err as Error).message}`);
    }
  });

  // Sync & .XLSX Backfill Drawer (including offline simulator moved out of gym header)
  document.getElementById('btn-toggle-offline-sim')?.addEventListener('click', () => {
    state.lift.simulateOffline = !state.lift.simulateOffline;
    showToast(
      state.lift.simulateOffline
        ? 'Offline mode ON: sets will save locally and sync when online'
        : 'Back online: syncing queued workouts…'
    );
    if (!state.lift.simulateOffline) {
      void flushOfflineQueue().then(async (res) => {
        state.lift.queuedOfflineCount = res.remaining;
        if (res.flushed > 0) {
          showToast(`Synced ${res.flushed} queued workout(s)`);
          await refreshData(state.lift.selectedDate);
        } else {
          renderApp();
        }
      });
    }
  });

  document.getElementById('btn-flush-offline')?.addEventListener('click', async () => {
    state.lift.simulateOffline = false;
    const res = await flushOfflineQueue();
    state.lift.queuedOfflineCount = res.remaining;
    showToast(`Synced ${res.flushed} queued workout(s)`);
    await refreshData(state.lift.selectedDate);
  });

  document.getElementById('btn-trigger-sync')?.addEventListener('click', async () => {
    try {
      await api.triggerSync();
      showToast('Connector sync poll completed.');
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`Sync note: ${(err as Error).message}`);
    }
  });

  document.getElementById('form-xlsx-url')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = (document.getElementById('input-xlsx-url') as HTMLInputElement)?.value.trim();
    if (!url) return;
    try {
      showToast('Importing Google Sheet (.xlsx)…');
      const res = await api.importXLSXUrl(url);
      showToast(`Imported ${(res.summary as Record<string, number>).workouts_imported || ''} workouts cleanly!`);
      await refreshData();
    } catch (err) {
      showToast(`.xlsx import failed: ${(err as Error).message}`);
    }
  });

  document.getElementById('input-xlsx-file')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      showToast(`Parsing ${file.name}…`);
      const res = await api.importXLSXFile(file);
      showToast(`Backfilled ${(res.summary as Record<string, number>).workouts_imported || ''} workouts!`);
      await refreshData();
    } catch (err) {
      showToast(`Upload error: ${(err as Error).message}`);
    }
  });

  // Fitness View: Leaderboard period toggle + Lift search + Garmin .FIT upload & sample generator
  root.querySelectorAll<HTMLElement>('[data-lift-period]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-lift-period') as LiftPeriodKey | null;
      if (p) {
        state.liftPeriod = p;
        renderApp();
      }
    });
  });

  const filterInp = document.getElementById('input-filter-lifts') as HTMLInputElement | null;
  if (filterInp) {
    filterInp.addEventListener('input', () => {
      state.liftQuery = filterInp.value;
      const pos = filterInp.selectionStart || filterInp.value.length;
      renderApp();
      const nextInp = document.getElementById('input-filter-lifts') as HTMLInputElement | null;
      if (nextInp) {
        nextInp.focus();
        nextInp.setSelectionRange(pos, pos);
      }
    });
  }

  document.getElementById('btn-sample-fit')?.addEventListener('click', async () => {
    try {
      const res = await api.generateSampleFIT();
      showToast(`Decoded binary .FIT: ${res.activity.splits.length} mile splits • VDOT ${res.activity.vdot_open.toFixed(1)}`);
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`.FIT decode error: ${(err as Error).message}`);
    }
  });

  document.getElementById('input-fit-upload')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const res = await api.importFITFile(file);
      showToast(`Imported ${file.name} • VDOT ${res.activity.vdot_open.toFixed(1)}`);
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`.FIT upload failed: ${(err as Error).message}`);
    }
  });

  // Health View: SMART Health Links (shlink:/) + FHIR JSON + Manual Biomarker
  document.getElementById('btn-load-sample-shlink')?.addEventListener('click', async () => {
    try {
      const res = await api.getSampleSHLink();
      const inp = document.getElementById('input-shlink-uri') as HTMLInputElement | null;
      if (inp) inp.value = res.shlink;
      showToast('Generated A256GCM encrypted shlink:/ — click Decrypt & Import!');
    } catch (err) {
      showToast(`Sample shlink error: ${(err as Error).message}`);
    }
  });

  document.getElementById('form-shlink-import')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const uri = (document.getElementById('input-shlink-uri') as HTMLInputElement)?.value.trim();
    if (!uri) return;
    try {
      const res = await api.importMedical({ shlink: uri });
      showToast(`Decrypted JWE & imported ${res.observations_imported} FHIR R4 LOINC biomarkers!`);
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`shlink:/ decrypt error: ${(err as Error).message}`);
    }
  });

  document.getElementById('input-fhir-file')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const res = await api.importMedical({ fhir_json: JSON.parse(txt) });
      showToast(`Imported ${res.observations_imported} FHIR R4 observations!`);
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`FHIR JSON error: ${(err as Error).message}`);
    }
  });

  document.getElementById('form-manual-lab')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bio = (document.getElementById('select-manual-biomarker') as HTMLSelectElement)?.value;
    const val = parseFloat((document.getElementById('input-manual-lab-val') as HTMLInputElement)?.value || '');
    if (!bio || !val || val <= 0) return;
    try {
      await api.importMedical({ biomarker: bio, value: val, local_date: state.selectedDate });
      showToast(`Saved ${bio}: ${val}`);
      await refreshData(state.selectedDate);
    } catch (err) {
      showToast(`Lab save error: ${(err as Error).message}`);
    }
  });

  // Lift Logger View handlers
  bindLiftLoggerHandlers(root, boot);
}

function initScheduleDraftFromProgram(boot: BootstrapPayload): void {
  const prog = boot.program_overview?.program;
  if (!prog) return;
  state.lift.scheduleDraftName = prog.name;
  state.lift.scheduleDraftTarget = prog.weekly_lift_target || 3;
  state.lift.scheduleDraftRhythm = { ...(prog.weekday_rhythm || {}) };
  state.lift.scheduleDraftDays = (prog.days || []).map((d) => ({
    id: d.id,
    name: d.name,
    categories: categoriesForDay(d),
  }));
}

function bindLiftLoggerHandlers(root: HTMLElement, boot: BootstrapPayload): void {
  if (state.activeTab !== 'lift') return;

  const progOv = boot.program_overview;
  const program = progOv?.program;
  const days = program?.days || [];
  const activeDay =
    days.find((d) => d.id === state.lift.selectedDayId) ||
    days.find((d) => d.id === progOv?.next_up_day_id) ||
    days[0];
  const catalogItems = resolveCatalogLifts(boot);
  const itemsBySlug = new Map<string, EnrichedLiftItemDTO>();
  catalogItems.forEach((it) => itemsBySlug.set(it.slug, it));

  // Helper to persist ONE unified workout for state.lift.selectedDate
  const saveUnifiedSession = async (
    nextSets: WorkoutSetInput[],
    toastMsg: string,
    startTimer = false
  ): Promise<void> => {
    const existing = boot.active_workout;
    const dateStr = state.lift.selectedDate || boot.today_date || localTodayISO();
    if (nextSets.length === 0) {
      if (existing?.id) {
        await api.deleteWorkout(existing.id);
        state.lift.sessionReviewOpen = false;
        showToast(toastMsg);
        await refreshData(dateStr);
      }
      return;
    }

    // Re-index set_index sequentially 1..N
    const indexedSets = nextSets.map((s, idx) => ({ ...s, set_index: idx + 1 }));
    const wkId = existing?.id || generateLocalUUID();
    const title =
      existing?.title ||
      (state.lift.browseMode === 'schedule' && activeDay ? activeDay.name : indexedSets[0]?.exercise_name || 'Gym Session');
    const progDayId =
      existing?.program_day_id || (state.lift.browseMode === 'schedule' && activeDay ? activeDay.id : '');

    const res = await logOrQueueWorkout(
      {
        id: wkId,
        local_date: dateStr,
        program_day_id: progDayId || undefined,
        status: 'completed',
        title,
        sets: indexedSets,
      },
      state.lift.simulateOffline
    );
    state.lift.queuedOfflineCount = res.queuedCount;
    if (startTimer) startRestTimer(90);
    if (res.synced) {
      showToast(toastMsg);
      await refreshData(dateStr);
    } else {
      showToast(`Saved offline (${res.queuedCount} pending sync)`);
    }
  };

  // Date picker & week strip selection
  root.querySelectorAll<HTMLElement>('[data-pick-lift-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dt = btn.getAttribute('data-pick-lift-date');
      if (dt) {
        state.lift.selectedDate = dt;
        state.lift.sessionReviewOpen = false;
        void refreshData(dt);
      }
    });
  });

  document.getElementById('input-lift-date')?.addEventListener('change', (e) => {
    const dt = (e.target as HTMLInputElement).value;
    if (dt) {
      state.lift.selectedDate = dt;
      state.lift.sessionReviewOpen = false;
      void refreshData(dt);
    }
  });

  document.getElementById('btn-reset-lift-today')?.addEventListener('click', () => {
    const today = boot.today_date || localTodayISO();
    state.lift.selectedDate = today;
    state.lift.sessionReviewOpen = false;
    void refreshData(today);
  });

  // Browse Mode toggle (Schedule vs By Muscle)
  root.querySelectorAll<HTMLElement>('[data-lift-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-lift-mode') as 'schedule' | 'muscle' | null;
      if (m) {
        state.lift.browseMode = m;
        renderApp();
      }
    });
  });

  // Program day selector pills
  root.querySelectorAll<HTMLElement>('[data-select-program-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-program-day');
      if (id) {
        state.lift.selectedDayId = id;
        renderApp();
      }
    });
  });

  // Schedule Editor toggle & controls
  document.getElementById('btn-toggle-schedule-editor')?.addEventListener('click', () => {
    state.lift.scheduleEditorOpen = !state.lift.scheduleEditorOpen;
    if (state.lift.scheduleEditorOpen) {
      initScheduleDraftFromProgram(boot);
      state.lift.createFormOpen = false;
      state.lift.calcOpen = false;
    }
    renderApp();
  });

  root.querySelectorAll<HTMLElement>('[data-apply-preset]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const presetKey = btn.getAttribute('data-apply-preset') || '';
      if (!presetKey) return;
      try {
        await api.saveProgram({ preset_key: presetKey });
        state.lift.selectedDayId = null;
        state.lift.scheduleEditorOpen = false;
        showToast('Switched schedule preset!');
        await refreshData(state.lift.selectedDate);
      } catch (err) {
        showToast(`Preset switch failed: ${(err as Error).message}`);
      }
    });
  });

  document.getElementById('in-prog-weekly-target')?.addEventListener('change', (e) => {
    const v = parseInt((e.target as HTMLInputElement).value, 10);
    if (v >= 1 && v <= 7) state.lift.scheduleDraftTarget = v;
  });

  root.querySelectorAll<HTMLElement>('[data-cycle-rhythm]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-cycle-rhythm') || '';
      if (!k) return;
      const cur = state.lift.scheduleDraftRhythm[k] || '';
      const next = cur === '' ? 'lift' : cur === 'lift' ? 'active' : '';
      if (next) state.lift.scheduleDraftRhythm[k] = next;
      else delete state.lift.scheduleDraftRhythm[k];
      renderApp();
    });
  });

  root.querySelectorAll<HTMLInputElement>('[data-draft-day-name]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const idx = parseInt(inp.getAttribute('data-draft-day-name') || '-1', 10);
      if (idx >= 0 && state.lift.scheduleDraftDays[idx]) {
        state.lift.scheduleDraftDays[idx].name = inp.value;
      }
    });
  });

  root.querySelectorAll<HTMLElement>('[data-toggle-day-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [idxStr, cat] = (btn.getAttribute('data-toggle-day-cat') || '').split(':');
      const idx = parseInt(idxStr || '-1', 10);
      const day = state.lift.scheduleDraftDays[idx];
      if (!day || !cat) return;
      const pos = day.categories.indexOf(cat);
      if (pos >= 0) day.categories.splice(pos, 1);
      else day.categories.push(cat);
      renderApp();
    });
  });

  document.getElementById('btn-add-draft-day')?.addEventListener('click', () => {
    state.lift.scheduleDraftDays.push({
      id: `day-custom-${Date.now()}`,
      name: `Day ${state.lift.scheduleDraftDays.length + 1}`,
      categories: ['chest'],
    });
    renderApp();
  });

  root.querySelectorAll<HTMLElement>('[data-remove-draft-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-remove-draft-day') || '-1', 10);
      if (idx >= 0 && state.lift.scheduleDraftDays.length > 1) {
        state.lift.scheduleDraftDays.splice(idx, 1);
        renderApp();
      }
    });
  });

  document.getElementById('btn-save-schedule-draft')?.addEventListener('click', async () => {
    const draftDays = state.lift.scheduleDraftDays.map((d, idx) => ({
      id: d.id,
      position: idx + 1,
      name: d.name.trim() || `Day ${idx + 1}`,
      target_muscles: musclesForCategories(d.categories),
    }));
    try {
      await api.saveProgram({
        name: state.lift.scheduleDraftName || program?.name || 'Custom Split',
        preset_key: 'custom',
        weekly_lift_target: state.lift.scheduleDraftTarget,
        weekday_rhythm: state.lift.scheduleDraftRhythm,
        days: draftDays,
      });
      state.lift.scheduleEditorOpen = false;
      state.lift.selectedDayId = null;
      showToast('Schedule saved!');
      await refreshData(state.lift.selectedDate);
    } catch (err) {
      showToast(`Save failed: ${(err as Error).message}`);
    }
  });

  // Category filter pills (By Muscle mode)
  root.querySelectorAll<HTMLElement>('[data-lift-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-lift-cat') || 'all';
      state.lift.selectedCategory = cat;
      state.lift.browseMode = 'muscle';
      renderApp();
    });
  });

  // Live search across ALL exercises (partial DOM update inside #lift-results-stage -> zero mobile keyboard flicker!)
  const bindCardHandlers = (scope: HTMLElement) => {
    scope.querySelectorAll<HTMLElement>('[data-toggle-muscle-pool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-toggle-muscle-pool') || '';
        if (key) {
          state.lift.expandedMusclePools[key] = !state.lift.expandedMusclePools[key];
          renderApp();
        }
      });
    });

    scope.querySelectorAll<HTMLElement>('[data-quick-create-ex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lift.createDraftName = btn.getAttribute('data-quick-create-ex') || '';
        state.lift.createFormOpen = true;
        state.lift.calcOpen = false;
        state.lift.scheduleEditorOpen = false;
        renderApp();
        (document.getElementById('in-new-ex-name') as HTMLInputElement | null)?.focus();
      });
    });

    scope.querySelectorAll<HTMLElement>('[data-open-metric]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const mKey = el.getAttribute('data-open-metric');
        if (mKey) {
          state.explorerOpen = true;
          void refreshTrend(mKey, state.activeHorizon, true).then(() => {
            document.getElementById('trend-explorer-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          });
        }
      });
    });

    scope.querySelectorAll<HTMLElement>('[data-open-calc-slug]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.getAttribute('data-open-calc-slug');
        if (slug) state.lift.calcTargetSlug = slug;
        state.lift.calcOpen = true;
        state.lift.createFormOpen = false;
        state.lift.scheduleEditorOpen = false;
        renderApp();
        document.getElementById('view-lift')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    scope.querySelectorAll<HTMLElement>('[data-expand-slug]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.getAttribute('data-expand-slug');
        state.lift.expandedSlug = state.lift.expandedSlug === slug ? null : slug;
        renderApp();
      });
    });

    scope.querySelectorAll<HTMLElement>('[data-step-weight]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [slug, deltaStr] = (btn.getAttribute('data-step-weight') || '').split(':');
        const item = itemsBySlug.get(slug);
        if (!item) return;
        const eqInfo = activeEquipInfoForItem(item, state.lift);
        const cur = state.lift.weightOverrides[slug] ?? (eqInfo.hist?.last_display_lb ?? item.last_display_lb);
        state.lift.weightOverrides[slug] = Math.max(0, cur + parseFloat(deltaStr || '0'));
        renderApp();
      });
    });

    scope.querySelectorAll<HTMLInputElement>('[data-input-weight]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const slug = inp.getAttribute('data-input-weight') || '';
        const v = parseFloat(inp.value);
        if (slug && !Number.isNaN(v) && v >= 0) {
          state.lift.weightOverrides[slug] = v;
          renderApp();
        }
      });
    });

    scope.querySelectorAll<HTMLInputElement>('[data-input-sets]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const slug = inp.getAttribute('data-input-sets') || '';
        const v = parseInt(inp.value, 10);
        if (slug && v > 0 && v <= 20) {
          state.lift.setsOverrides[slug] = v;
          renderApp();
        }
      });
    });

    scope.querySelectorAll<HTMLInputElement>('[data-input-reps]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const slug = inp.getAttribute('data-input-reps') || '';
        const v = parseInt(inp.value, 10);
        if (slug && v > 0) {
          state.lift.repsOverrides[slug] = v;
          renderApp();
        }
      });
    });

    scope.querySelectorAll<HTMLSelectElement>('[data-select-equip]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const slug = sel.getAttribute('data-select-equip') || '';
        const item = itemsBySlug.get(slug);
        if (!item) return;
        const eqKey = sel.value;
        state.lift.equipKeyOverrides[slug] = eqKey;
        // Load that equipment's own last historical weight (if any) so switching bar <-> DB never corrupts weight!
        const eh = item.equipment_history?.[eqKey];
        if (eh && eh.last_display_lb > 0) {
          state.lift.weightOverrides[slug] = eh.last_display_lb;
        }
        renderApp();
      });
    });

    // Log or update single exercise inside today's unified workout session
    scope.querySelectorAll<HTMLElement>('[data-log-lift]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slug = btn.getAttribute('data-log-lift') || '';
        const item = itemsBySlug.get(slug);
        if (!item) return;

        const eqInfo = activeEquipInfoForItem(item, state.lift);
        const dispLb = state.lift.weightOverrides[slug] ?? (eqInfo.hist?.last_display_lb ?? item.last_display_lb);
        const setsCnt = state.lift.setsOverrides[slug] ?? (eqInfo.hist?.last_sets || item.target_sets);
        const reps = state.lift.repsOverrides[slug] ?? (eqInfo.hist?.last_reps || item.target_reps);
        const isPerHand = eqInfo.loadMode === 'per_hand' || eqInfo.equipment === 'dumbbell_pair';
        const totalLb = isPerHand ? dispLb * 2 : dispLb;
        const perSide = isPerHand
          ? dispLb
          : eqInfo.tare > 0 && totalLb >= eqInfo.tare
            ? (totalLb - eqInfo.tare) / 2
            : totalLb;

        const newSetsForEx: WorkoutSetInput[] = [];
        for (let s = 0; s < setsCnt; s++) {
          newSetsForEx.push({
            exercise_id: item.exercise_id,
            exercise_slug: item.slug,
            exercise_name: item.name,
            set_index: s + 1,
            equipment: eqInfo.equipment,
            tare_lb: eqInfo.tare,
            load_mode: eqInfo.loadMode,
            per_side_or_hand_lb: perSide,
            total_weight_lb: totalLb,
            reps,
          });
        }

        // Merge cleanly into today's unified workout (replacing prior sets for this exercise so tapping again updates instead of duplicating!)
        const existingSets = (boot.active_workout?.sets || []).filter(
          (s) => (s.exercise_slug || s.exercise_id) !== item.slug && s.exercise_id !== item.exercise_id
        );
        const combined = [...existingSets, ...newSetsForEx];
        await saveUnifiedSession(combined, `Logged ${setsCnt}×${reps} ${item.name} (${dispLb} ${isPerHand ? 'lb/h' : 'lb'})`, true);
      });
    });

    // Remove a logged exercise from today's unified session (Undo)
    scope.querySelectorAll<HTMLElement>('[data-remove-logged-slug]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slug = btn.getAttribute('data-remove-logged-slug') || '';
        const item = itemsBySlug.get(slug);
        const remaining = (boot.active_workout?.sets || []).filter(
          (s) => (s.exercise_slug || s.exercise_id) !== slug && (!item || s.exercise_id !== item.exercise_id)
        );
        await saveUnifiedSession(remaining, `Removed ${item?.name || slug} from session`, false);
      });
    });
  };

  const resultsStage = document.getElementById('lift-results-stage');
  if (resultsStage) bindCardHandlers(resultsStage);
  const utilBar = document.getElementById('lift-utility-bar');
  if (utilBar) bindCardHandlers(utilBar);

  // Search input with flicker-free partial DOM update!
  const searchInp = document.getElementById('input-lift-search') as HTMLInputElement | null;
  if (searchInp) {
    searchInp.addEventListener('input', () => {
      state.lift.searchQuery = searchInp.value;
      const stage = document.getElementById('lift-results-stage');
      if (stage) {
        const q = state.lift.searchQuery.trim();
        const qLower = q.toLowerCase();
        const matches = qLower
          ? catalogItems.filter((it) => {
              return (
                it.name.toLowerCase().includes(qLower) ||
                it.primary_muscle.toLowerCase().includes(qLower) ||
                it.equipment.toLowerCase().includes(qLower)
              );
            })
          : [];
        stage.innerHTML = renderLiftResultsStageHTML(
          boot,
          state.lift,
          catalogItems,
          activeDay,
          groupActiveWorkoutByExercise(boot.active_workout),
          progOv?.muscle_recency || {},
          matches,
          q
        );
        bindCardHandlers(stage);
      }
    });
  }

  document.getElementById('btn-clear-lift-search')?.addEventListener('click', () => {
    state.lift.searchQuery = '';
    renderApp();
    (document.getElementById('input-lift-search') as HTMLInputElement | null)?.focus();
  });

  // Toggle Create New Exercise form
  document.getElementById('btn-toggle-create-ex')?.addEventListener('click', () => {
    state.lift.createFormOpen = !state.lift.createFormOpen;
    if (state.lift.createFormOpen) {
      state.lift.createDraftName = state.lift.searchQuery.trim();
      state.lift.calcOpen = false;
      state.lift.scheduleEditorOpen = false;
    }
    renderApp();
    if (state.lift.createFormOpen) {
      (document.getElementById('in-new-ex-name') as HTMLInputElement | null)?.focus();
    }
  });

  document.getElementById('form-create-exercise')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('in-new-ex-name') as HTMLInputElement | null)?.value.trim() || '';
    const primaryMuscle = (document.getElementById('in-new-ex-cat') as HTMLSelectElement | null)?.value || 'chest';
    const equip = (document.getElementById('in-new-ex-equip') as HTMLSelectElement | null)?.value || 'machine';
    const sets = parseInt((document.getElementById('in-new-ex-sets') as HTMLInputElement | null)?.value || '4', 10);
    const reps = parseInt((document.getElementById('in-new-ex-reps') as HTMLInputElement | null)?.value || '10', 10);
    if (!name) {
      showToast('Enter an exercise name');
      return;
    }
    const eqMeta = NEW_EXERCISE_EQUIP_OPTIONS.find((x) => x.value === equip);
    try {
      const res = await api.createExercise({
        name,
        primary_muscle: primaryMuscle,
        default_equipment: equip,
        default_tare_lb: eqMeta?.tare || 0,
        load_mode: eqMeta?.loadMode || 'stack_total',
        default_sets: Number.isFinite(sets) && sets > 0 ? sets : 4,
        default_reps: Number.isFinite(reps) && reps > 0 ? reps : 10,
      });
      state.lift.createFormOpen = false;
      state.lift.createDraftName = '';
      state.lift.searchQuery = res.exercise.name;
      state.lift.expandedSlug = res.exercise.slug;
      showToast(`Added "${res.exercise.name}" — ready to log!`);
      await refreshData(state.lift.selectedDate);
    } catch (err) {
      showToast(`Could not create exercise: ${(err as Error).message}`);
    }
  });

  // Plate calculator controls
  document.getElementById('btn-toggle-plate-calc')?.addEventListener('click', () => {
    state.lift.calcOpen = !state.lift.calcOpen;
    if (state.lift.calcOpen) {
      state.lift.createFormOpen = false;
      state.lift.scheduleEditorOpen = false;
    }
    renderApp();
  });

  document.getElementById('select-calc-target')?.addEventListener('change', (e) => {
    state.lift.calcTargetSlug = (e.target as HTMLSelectElement).value;
    renderApp();
  });

  root.querySelectorAll<HTMLElement>('[data-calc-equip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-calc-equip') || 'olympic_45';
      state.lift.calcEquipKey = k;
      if (k === 'dumbbell_2x') state.lift.calcPlatesPerSide = [45];
      renderApp();
    });
  });

  root.querySelectorAll<HTMLElement>('[data-add-plate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = parseFloat(btn.getAttribute('data-add-plate') || '0');
      if (p > 0) {
        state.lift.calcPlatesPerSide = [...state.lift.calcPlatesPerSide, p];
        renderApp();
      }
    });
  });

  document.getElementById('btn-clear-plates')?.addEventListener('click', () => {
    state.lift.calcPlatesPerSide = [];
    renderApp();
  });

  document.getElementById('btn-apply-calc')?.addEventListener('click', () => {
    const target = (state.lift.calcTargetSlug && itemsBySlug.get(state.lift.calcTargetSlug)) || catalogItems[0];
    if (!target) return;
    const preset = TARE_PRESETS[state.lift.calcEquipKey] || TARE_PRESETS.olympic_45;
    const calc = computeCalcWeights(state.lift.calcEquipKey, state.lift.calcPlatesPerSide);
    state.lift.weightOverrides[target.slug] = calc.displayLb;
    state.lift.equipKeyOverrides[target.slug] = preset.equipKey;
    state.lift.calcOpen = false;
    showToast(`Applied ${calc.formula} (${calc.totalLb.toFixed(1)} lb) to ${target.name}`);
  });

  // Rest timer buttons & bottom utility bar actions
  root.querySelectorAll<HTMLElement>('[data-rest-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sec = parseInt(btn.getAttribute('data-rest-sec') || '90', 10);
      startRestTimer(sec);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-rest-delta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = parseInt(btn.getAttribute('data-rest-delta') || '0', 10);
      if (d) adjustRestTimer(d);
    });
  });
  document.getElementById('btn-rest-cancel')?.addEventListener('click', cancelRestTimer);

  document.getElementById('btn-toggle-session-review')?.addEventListener('click', () => {
    state.lift.sessionReviewOpen = !state.lift.sessionReviewOpen;
    renderApp();
  });

  document.getElementById('btn-delete-active-workout')?.addEventListener('click', async () => {
    if (!boot.active_workout?.id) return;
    await saveUnifiedSession([], 'Deleted session', false);
  });

  document.getElementById('btn-flush-offline-bar')?.addEventListener('click', async () => {
    state.lift.simulateOffline = false;
    const res = await flushOfflineQueue();
    state.lift.queuedOfflineCount = res.remaining;
    showToast(`Synced ${res.flushed} queued workout(s)`);
    await refreshData(state.lift.selectedDate);
  });
}

function escapeHtml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Register Offline PWA Service Worker & online sync listeners
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // ignore SW registration failure in restricted sandboxes
    });
  });
}

window.addEventListener('online', () => {
  if (!state.lift.simulateOffline) {
    void flushOfflineQueue().then(async (res) => {
      state.lift.queuedOfflineCount = res.remaining;
      if (res.flushed > 0) {
        showToast(`Synced ${res.flushed} queued workout(s)`);
        await refreshData(state.selectedDate);
      }
    });
  }
});

let resizeTimer: number | null = null;
window.addEventListener('resize', () => {
  if (resizeTimer) window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (!initialViewport.forced) {
      const nextVp = window.innerWidth < 760 ? 'mobile' : 'desktop';
      if (nextVp !== state.viewport) {
        state.viewport = nextVp;
        renderApp();
        return;
      }
    }
    if (state.bootstrap) hydrateCanvases(state.bootstrap);
  }, 120);
});

void refreshData();
