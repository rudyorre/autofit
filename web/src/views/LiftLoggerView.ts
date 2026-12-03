import type {
  BootstrapPayload,
  EnrichedLiftItemDTO,
  EquipmentHistoryDTO,
  ProgramDayDTO,
  WorkoutDTO,
  WorkoutSetInput,
} from '../api/types';
import { buildSparklineSVG } from '../components/CapsuleChart';
import { icon } from '../components/Icons';

export type LiftBrowseMode = 'schedule' | 'muscle';

export interface CustomDayDraft {
  id: string;
  name: string;
  categories: string[]; // canonical category keys: chest, back, shoulders, legs, biceps, triceps, core
}

export interface LiftLoggerState {
  browseMode: LiftBrowseMode;
  selectedDate: string; // YYYY-MM-DD (defaults to local wall-clock today)
  selectedDayId: string | null; // null = follow Next Up automatically
  expandedMusclePools: Record<string, boolean>; // `${dayId}:${catKey}` -> expanded
  searchQuery: string;
  selectedCategory: string;
  scheduleEditorOpen: boolean;
  scheduleDraftName: string;
  scheduleDraftTarget: number;
  scheduleDraftRhythm: Record<string, string>;
  scheduleDraftDays: CustomDayDraft[];
  createFormOpen: boolean;
  createDraftName: string;
  calcOpen: boolean;
  sessionReviewOpen: boolean;
  expandedSlug: string | null;
  weightOverrides: Record<string, number>;
  setsOverrides: Record<string, number>;
  repsOverrides: Record<string, number>;
  equipKeyOverrides: Record<string, string>;
  calcTargetSlug: string | null;
  calcEquipKey: string;
  calcPlatesPerSide: number[];
  restEndAt: number; // wall-clock epoch ms (0 = inactive)
  simulateOffline: boolean;
  queuedOfflineCount: number;
}

export const EXERCISE_CATEGORIES: Array<{
  key: string;
  label: string;
  defaultMuscle: string;
  muscles: string[];
}> = [
  { key: 'all', label: 'All', defaultMuscle: 'chest', muscles: [] },
  { key: 'chest', label: 'Chest', defaultMuscle: 'chest', muscles: ['chest'] },
  { key: 'back', label: 'Back', defaultMuscle: 'lats', muscles: ['lats', 'middle_back', 'lower_back', 'back', 'traps'] },
  { key: 'shoulders', label: 'Shoulders', defaultMuscle: 'shoulders', muscles: ['shoulders', 'delts'] },
  { key: 'legs', label: 'Legs', defaultMuscle: 'quadriceps', muscles: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors', 'legs'] },
  { key: 'biceps', label: 'Biceps', defaultMuscle: 'biceps', muscles: ['biceps', 'forearms'] },
  { key: 'triceps', label: 'Triceps', defaultMuscle: 'triceps', muscles: ['triceps'] },
  { key: 'core', label: 'Core', defaultMuscle: 'core', muscles: ['core', 'abs', 'obliques'] },
];

export const EQUIP_CHOICE_PRESETS: Array<{
  equipKey: string;
  label: string;
  equipment: string;
  tare: number;
  loadMode: string;
}> = [
  { equipKey: 'olympic_bar:45', label: '45 lb Barbell', equipment: 'olympic_bar', tare: 45, loadMode: 'plates_per_side' },
  { equipKey: 'olympic_bar:0', label: 'Fixed / EZ Bar', equipment: 'olympic_bar', tare: 0, loadMode: 'stack_total' },
  { equipKey: 'dumbbell_pair:0', label: 'Dumbbells (per hand)', equipment: 'dumbbell_pair', tare: 0, loadMode: 'per_hand' },
  { equipKey: 'dumbbell_single:0', label: 'Single Dumbbell', equipment: 'dumbbell_single', tare: 0, loadMode: 'stack_total' },
  { equipKey: 'smith:20', label: '20 lb Smith', equipment: 'smith', tare: 20, loadMode: 'plates_per_side' },
  { equipKey: 'smith:15', label: '15 lb Smith', equipment: 'smith', tare: 15, loadMode: 'plates_per_side' },
  { equipKey: 'cable:0', label: 'Cable Stack', equipment: 'cable', tare: 0, loadMode: 'stack_total' },
  { equipKey: 'machine:0', label: 'Machine', equipment: 'machine', tare: 0, loadMode: 'stack_total' },
  { equipKey: 'sled:125', label: '125 lb Sled', equipment: 'sled', tare: 125, loadMode: 'plates_per_side' },
  { equipKey: 'sled:118', label: '118 lb Sled', equipment: 'sled', tare: 118, loadMode: 'plates_per_side' },
  { equipKey: 'bodyweight:0', label: 'Bodyweight', equipment: 'bodyweight', tare: 0, loadMode: 'bodyweight_plus' },
];

export const NEW_EXERCISE_EQUIP_OPTIONS = [
  { value: 'olympic_bar', label: '45 lb Barbell', tare: 45, loadMode: 'plates_per_side' },
  { value: 'dumbbell_pair', label: 'Dumbbells (per hand)', tare: 0, loadMode: 'per_hand' },
  { value: 'dumbbell_single', label: 'Single Dumbbell', tare: 0, loadMode: 'stack_total' },
  { value: 'cable', label: 'Cable Stack', tare: 0, loadMode: 'stack_total' },
  { value: 'machine', label: 'Machine', tare: 0, loadMode: 'stack_total' },
  { value: 'smith', label: 'Smith Machine (20 lb)', tare: 20, loadMode: 'plates_per_side' },
  { value: 'sled', label: 'Leg Press Sled (125 lb)', tare: 125, loadMode: 'plates_per_side' },
  { value: 'bodyweight', label: 'Bodyweight', tare: 0, loadMode: 'bodyweight_plus' },
];

export const TARE_PRESETS: Record<string, { label: string; equipKey: string; equipment: string; tare: number; mode: string }> = {
  olympic_45: { label: '45 lb Barbell', equipKey: 'olympic_bar:45', equipment: 'olympic_bar', tare: 45, mode: 'plates_per_side' },
  smith_20: { label: '20 lb Smith', equipKey: 'smith:20', equipment: 'smith', tare: 20, mode: 'plates_per_side' },
  smith_15: { label: '15 lb Smith', equipKey: 'smith:15', equipment: 'smith', tare: 15, mode: 'plates_per_side' },
  sled_125: { label: '125 lb Sled', equipKey: 'sled:125', equipment: 'sled', tare: 125, mode: 'plates_per_side' },
  sled_118: { label: '118 lb Sled', equipKey: 'sled:118', equipment: 'sled', tare: 118, mode: 'plates_per_side' },
  dumbbell_2x: { label: '2× Per-Hand DB', equipKey: 'dumbbell_pair:0', equipment: 'dumbbell_pair', tare: 0, mode: 'per_hand' },
};

export function categoryForMuscle(muscle: string): string {
  const m = (muscle || '').toLowerCase().trim();
  for (const cat of EXERCISE_CATEGORIES) {
    if (cat.key !== 'all' && cat.muscles.includes(m)) {
      return cat.key;
    }
  }
  return 'other';
}

export function categoryLabelForKey(catKey: string): string {
  const found = EXERCISE_CATEGORIES.find((c) => c.key === catKey);
  return found ? found.label : 'Other';
}

export function categoryLabelForMuscle(muscle: string): string {
  return categoryLabelForKey(categoryForMuscle(muscle));
}

export function categoriesForDay(day: ProgramDayDTO): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of day.target_muscles || []) {
    const ck = categoryForMuscle(m);
    if (ck !== 'other' && !seen.has(ck)) {
      seen.add(ck);
      out.push(ck);
    }
  }
  return out;
}

export function musclesForCategories(cats: string[]): string[] {
  const out: string[] = [];
  for (const ck of cats) {
    const meta = EXERCISE_CATEGORIES.find((c) => c.key === ck);
    if (meta) out.push(...meta.muscles);
  }
  return out;
}

export function computeCalcWeights(equipKey: string, plates: number[]): { displayLb: number; totalLb: number; formula: string } {
  const preset = TARE_PRESETS[equipKey] || TARE_PRESETS.olympic_45;
  const sideSum = plates.reduce((acc, p) => acc + p, 0);
  if (preset.mode === 'per_hand') {
    const hand = sideSum || 40;
    return {
      displayLb: hand,
      totalLb: hand * 2,
      formula: `=2*${hand}`,
    };
  }
  const total = preset.tare + 2 * sideSum;
  return {
    displayLb: total,
    totalLb: total,
    formula: `=${preset.tare}+2*(${plates.length ? plates.join('+') : '0'})`,
  };
}

export function resolveCatalogLifts(data: BootstrapPayload): EnrichedLiftItemDTO[] {
  if (data.catalog_lifts && data.catalog_lifts.length > 0) {
    return data.catalog_lifts;
  }
  const bySlug = new Map<string, EnrichedLiftItemDTO>();
  for (const sp of data.splits || []) {
    for (const it of sp.items || []) {
      if (!bySlug.has(it.slug)) bySlug.set(it.slug, it);
    }
  }
  return Array.from(bySlug.values());
}

export function activeEquipInfoForItem(
  item: EnrichedLiftItemDTO,
  st: LiftLoggerState
): { equipKey: string; equipment: string; tare: number; loadMode: string; label: string; hist?: EquipmentHistoryDTO } {
  const chosenKey = st.equipKeyOverrides[item.slug] || item.default_equip_key || `${item.equipment}:${Math.round(item.tare_lb || 0)}`;
  const hist = item.equipment_history?.[chosenKey];
  if (hist) {
    return {
      equipKey: chosenKey,
      equipment: hist.equipment,
      tare: hist.tare_lb,
      loadMode: hist.load_mode,
      label: hist.label,
      hist,
    };
  }
  const preset = EQUIP_CHOICE_PRESETS.find((p) => p.equipKey === chosenKey);
  if (preset) {
    return {
      equipKey: preset.equipKey,
      equipment: preset.equipment,
      tare: preset.tare,
      loadMode: preset.loadMode,
      label: preset.label,
    };
  }
  return {
    equipKey: chosenKey,
    equipment: item.equipment,
    tare: item.tare_lb,
    loadMode: item.load_mode,
    label: formatEquipBaseLabel(item.equipment, item.tare_lb),
  };
}

export function groupActiveWorkoutByExercise(wk: WorkoutDTO | null | undefined): Map<string, WorkoutSetInput[]> {
  const map = new Map<string, WorkoutSetInput[]>();
  if (!wk || !wk.sets) return map;
  for (const s of wk.sets) {
    const key = s.exercise_slug || s.exercise_id || '';
    if (!key) continue;
    const arr = map.get(key) || [];
    arr.push(s);
    map.set(key, arr);
  }
  return map;
}

export function remainingRestSeconds(st: LiftLoggerState): number {
  if (!st.restEndAt) return 0;
  return Math.max(0, Math.ceil((st.restEndAt - Date.now()) / 1000));
}

export function renderLiftLoggerViewHTML(data: BootstrapPayload, st: LiftLoggerState): string {
  const allCatalog = resolveCatalogLifts(data);
  const progOv = data.program_overview;
  const program = progOv?.program;
  const days = program?.days || [];
  const weekly = progOv?.weekly_lifts;
  const recency = progOv?.muscle_recency || {};

  const activeDay =
    days.find((d) => d.id === st.selectedDayId) ||
    days.find((d) => d.id === progOv?.next_up_day_id) ||
    days[0];

  const activeWk = data.active_workout || null;
  const loggedBySlug = groupActiveWorkoutByExercise(activeWk);
  const loggedExerciseCount = loggedBySlug.size;
  const loggedSetCount = activeWk?.sets?.length || 0;

  const todayISO = data.today_date || st.selectedDate;
  const isBackfill = Boolean(st.selectedDate && todayISO && st.selectedDate !== todayISO);

  const query = st.searchQuery.trim();
  const qLower = query.toLowerCase();

  // Compute category counts across full catalog (hide empty categories like Core 0 from chips)
  const catCounts: Record<string, number> = { all: allCatalog.length };
  for (const it of allCatalog) {
    const ck = categoryForMuscle(it.primary_muscle);
    catCounts[ck] = (catCounts[ck] || 0) + 1;
  }

  const visibleFilterCats = EXERCISE_CATEGORIES.filter(
    (c) => c.key === 'all' || (catCounts[c.key] || 0) > 0 || st.selectedCategory === c.key
  );

  // Build search matches (typing ALWAYS searches across full catalog)
  let searchMatches: EnrichedLiftItemDTO[] = [];
  if (qLower) {
    searchMatches = allCatalog.filter((it) => {
      const catLbl = categoryLabelForMuscle(it.primary_muscle).toLowerCase();
      return (
        it.name.toLowerCase().includes(qLower) ||
        it.primary_muscle.toLowerCase().includes(qLower) ||
        catLbl.includes(qLower) ||
        it.equipment.toLowerCase().includes(qLower)
      );
    });
  }
  const hasExactMatch = qLower ? allCatalog.some((it) => it.name.toLowerCase() === qLower) : true;

  const restSec = remainingRestSeconds(st);
  const restFmt = `${Math.floor(restSec / 60)}:${String(restSec % 60).padStart(2, '0')}`;

  const calcItems = searchMatches.length > 0 ? searchMatches : allCatalog;
  const calcTarget = calcItems.find((i) => i.slug === st.calcTargetSlug) || calcItems[0];
  const calcRes = computeCalcWeights(st.calcEquipKey, st.calcPlatesPerSide);
  const defaultNewCat = st.selectedCategory !== 'all' ? st.selectedCategory : (activeDay ? categoriesForDay(activeDay)[0] || 'chest' : 'chest');

  // Weekly accountability badge styles
  const weekBadgeStyle =
    weekly?.status === 'hit'
      ? 'background: var(--m3-teal-tint); color: var(--m3-on-teal);'
      : weekly?.status === 'behind'
        ? 'background: hsla(12, 82%, 56%, 0.16); color: var(--m3-coral);'
        : 'background: var(--m3-surface-dim); color: var(--m3-ink-2);';

  return `
    <div id="view-lift" style="display: flex; flex-direction: column; gap: 12px;">
      <!-- 1. Flexible Week + Honest Weekly Lift Floor Strip -->
      ${
        weekly
          ? `
          <section class="m3-card" style="padding: 13px 15px; display: flex; flex-direction: column; gap: 9px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span class="tabular" style="font-size: 12px; font-weight: 800; padding: 3px 10px; border-radius: 999px; ${weekBadgeStyle}">
                  ${esc(weekly.status_text)}
                </span>
                ${
                  progOv && progOv.days_since_last >= 21
                    ? `<span style="font-size: 11.5px; color: var(--m3-ink-2);">Back after ${progOv.days_since_last}d</span>`
                    : ''
                }
              </div>

              <div style="display: flex; align-items: center; gap: 6px;">
                <label
                  style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; cursor: pointer; background: ${isBackfill ? 'var(--m3-amber-tint)' : 'var(--m3-surface-dim)'}; color: ${isBackfill ? 'var(--m3-on-amber)' : 'var(--m3-ink)'};"
                  title="Pick date to log or backfill"
                >
                  <span>${isBackfill ? `Backfill: ${formatShortDate(st.selectedDate)}` : `Today · ${formatShortDate(st.selectedDate)}`}</span>
                  <input
                    id="input-lift-date"
                    type="date"
                    value="${esc(st.selectedDate)}"
                    max="${esc(todayISO)}"
                    style="position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none;"
                  />
                  <span style="opacity: 0.7; display: inline-flex;">${icon('chevron_down', 13)}</span>
                </label>
                ${
                  isBackfill
                    ? `<button type="button" id="btn-reset-lift-today" class="m3-pill" style="padding: 4px 9px; font-size: 11px;">Today</button>`
                    : ''
                }
              </div>
            </div>

            <div class="week-rhythm-grid">
              ${weekly.days
                .map((d) => {
                  const isSel = d.date === st.selectedDate;
                  const softDot =
                    d.lifted
                      ? `<span style="display: inline-flex;">${icon('check', 11, 2.6)}</span>`
                      : d.rhythm_tag === 'lift'
                        ? '<span title="Usual lift day" style="width: 5px; height: 5px; border-radius: 999px; background: var(--m3-teal); opacity: 0.65;"></span>'
                        : d.rhythm_tag === 'active'
                          ? '<span title="Usual active/sports day" style="width: 5px; height: 5px; border-radius: 999px; background: var(--m3-amber); opacity: 0.7;"></span>'
                          : '<span style="width: 5px; height: 5px;"></span>';
                  return `
                    <button
                      type="button"
                      class="week-day-pill"
                      data-pick-lift-date="${d.date}"
                      data-selected="${isSel ? 'true' : 'false'}"
                      data-lifted="${d.lifted ? 'true' : 'false'}"
                      ${d.is_future ? 'disabled style="opacity: 0.45; cursor: default;"' : ''}
                      title="${esc(d.lifted ? `${d.date}: ${d.workout_title || 'Lifted'}` : d.date)}"
                    >
                      <span style="font-size: 10px; font-weight: 700; opacity: 0.75;">${d.short_label}</span>
                      <span class="tabular" style="font-size: 12.5px; font-weight: 800;">${d.day_num}</span>
                      ${softDot}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </section>
        `
          : ''
      }

      <!-- 2. Command Card: Mode Switch + Search + Schedule Strip / Muscle Filter -->
      <section class="m3-seam">
        <div class="m3-seam-top" style="padding: 13px 15px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
            <div class="m3-seg" role="group" aria-label="Browse Mode">
              <button type="button" data-lift-mode="schedule" data-on="${st.browseMode === 'schedule' ? 'true' : 'false'}">
                Schedule
              </button>
              <button type="button" data-lift-mode="muscle" data-on="${st.browseMode === 'muscle' ? 'true' : 'false'}">
                By Muscle
              </button>
            </div>

            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <div class="m3-seg" role="group" aria-label="Rest Timer">
                <button type="button" data-rest-sec="60" data-on="false">60s</button>
                <button type="button" data-rest-sec="90" data-on="false">90s</button>
                <button type="button" data-rest-sec="120" data-on="false">120s</button>
              </div>
              <button
                type="button"
                id="btn-toggle-plate-calc"
                class="m3-pill"
                style="padding: 5px 10px; background: ${st.calcOpen ? 'var(--m3-teal-tint)' : 'var(--m3-surface-dim)'}; color: ${st.calcOpen ? 'var(--m3-on-teal)' : 'var(--m3-ink)'};"
              >${icon('scale', 14)} Plates</button>
            </div>
          </div>

          <!-- Global Search Across All Exercises + Add New -->
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <div style="position: relative; flex: 1; min-width: 190px;">
              <input
                id="input-lift-search"
                type="search"
                value="${esc(st.searchQuery)}"
                placeholder="Search all ${allCatalog.length} exercises…"
                class="m3-input"
                style="padding: 9px 34px 9px 13px; font-size: 13.5px;"
                aria-label="Search all exercises"
              />
              ${
                query
                  ? `<button
                       type="button"
                       id="btn-clear-lift-search"
                       aria-label="Clear search"
                       style="position: absolute; right: 8px; top: 50%; transform: translateY(-50%); width: 22px; height: 22px; border-radius: 999px; background: var(--m3-surface-hi); color: var(--m3-ink-2); display: flex; align-items: center; justify-content: center;"
                     >${icon('close', 12, 2.2)}</button>`
                  : ''
              }
            </div>
            <button
              type="button"
              id="btn-toggle-create-ex"
              class="${st.createFormOpen ? 'm3-pill' : 'm3-btn-tonal'}"
              style="padding: 9px 12px;"
            >${st.createFormOpen ? 'Cancel' : `${icon('plus', 14, 2.3)} New`}</button>
          </div>

          <!-- Context Strip: Search info OR Rotating Schedule OR Muscle Chips -->
          ${
            qLower
              ? `
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--m3-ink-2);">
                <span><strong style="color: var(--m3-ink);">${searchMatches.length}</strong> match${searchMatches.length === 1 ? '' : 'es'} for “${esc(query)}”</span>
                ${
                  !hasExactMatch
                    ? `<button type="button" data-quick-create-ex="${esc(query)}" class="m3-btn-tonal" style="padding: 4px 10px; font-size: 11.5px;">+ Create “${esc(query)}”</button>`
                    : ''
                }
              </div>
            `
              : st.browseMode === 'schedule' && program
                ? `
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                    <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                      <strong style="font-size: 13px;">${esc(program.name)}</strong>
                      ${
                        progOv?.next_up_day_name
                          ? `<span style="font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: var(--m3-teal-tint); color: var(--m3-on-teal);">Next Up: ${esc(progOv.next_up_day_name)}</span>`
                          : ''
                      }
                      ${
                        progOv?.next_up_reason
                          ? `<span style="font-size: 11.5px; color: var(--m3-ink-2);">${esc(progOv.next_up_reason)}</span>`
                          : ''
                      }
                    </div>
                    <button type="button" id="btn-toggle-schedule-editor" class="m3-pill" style="padding: 4px 10px; font-size: 11.5px;">
                      ${st.scheduleEditorOpen ? `Close ${icon('chevron_up', 13)}` : `Edit Schedule ${icon('chevron_down', 13)}`}
                    </button>
                  </div>

                  <div class="m3-carousel" style="gap: 6px;">
                    ${days
                      .map((d) => {
                        const isSel = activeDay?.id === d.id;
                        const isNext = progOv?.next_up_day_id === d.id;
                        return `
                          <button
                            type="button"
                            class="m3-chip m3-carousel-item"
                            data-select-program-day="${esc(d.id)}"
                            data-sel="${isSel ? 'true' : 'false'}"
                            style="display: inline-flex; align-items: center; gap: 6px;"
                          >${esc(d.name)}${isNext ? '<span style="width: 6px; height: 6px; border-radius: 999px; background: currentColor; opacity: 0.75;"></span>' : ''}</button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
              `
                : `
                <div class="m3-carousel" style="gap: 6px;">
                  ${visibleFilterCats
                    .map(
                      (cat) => `
                      <button
                        type="button"
                        class="m3-chip m3-carousel-item"
                        data-lift-cat="${cat.key}"
                        data-sel="${st.selectedCategory === cat.key ? 'true' : 'false'}"
                      >${cat.label} <span class="tabular" style="opacity: 0.7; font-weight: 600;">${catCounts[cat.key] || 0}</span></button>
                    `
                    )
                    .join('')}
                </div>
              `
          }
        </div>

        <!-- Collapsible Schedule & Split Editor Drawer -->
        ${st.scheduleEditorOpen && progOv ? renderScheduleEditorHTML(progOv, st) : ''}

        <!-- Collapsible Add New Exercise Drawer -->
        ${
          st.createFormOpen
            ? `
            <form id="form-create-exercise" class="m3-seam-mid" style="padding: 14px 15px; display: flex; flex-direction: column; gap: 10px;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                <strong style="font-size: 13.5px;">Add New Exercise</strong>
                <span style="font-size: 11px; color: var(--m3-ink-2);">Added to your catalog &amp; muscle group</span>
              </div>

              <div class="new-ex-grid">
                <label class="span-full">
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Exercise Name</span>
                  <input
                    id="in-new-ex-name"
                    type="text"
                    required
                    value="${esc(st.createDraftName || query)}"
                    placeholder="e.g. Bulgarian Split Squat, Cable Fly…"
                    class="m3-input"
                  />
                </label>

                <label>
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Muscle Group</span>
                  <select id="in-new-ex-cat" class="m3-input">
                    ${EXERCISE_CATEGORIES.filter((c) => c.key !== 'all')
                      .map(
                        (c) =>
                          `<option value="${c.defaultMuscle}" ${c.key === defaultNewCat ? 'selected' : ''}>${c.label}</option>`
                      )
                      .join('')}
                  </select>
                </label>

                <label>
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Equipment</span>
                  <select id="in-new-ex-equip" class="m3-input">
                    ${NEW_EXERCISE_EQUIP_OPTIONS.map((eq) => `<option value="${eq.value}">${eq.label}</option>`).join('')}
                  </select>
                </label>

                <label>
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Default Sets</span>
                  <input id="in-new-ex-sets" type="number" min="1" max="12" value="4" class="m3-input tabular" />
                </label>

                <label>
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Default Reps</span>
                  <input id="in-new-ex-reps" type="number" min="1" max="50" value="10" class="m3-input tabular" />
                </label>
              </div>

              <div style="display: flex; justify-content: flex-end;">
                <button type="submit" id="btn-submit-create-ex" class="m3-btn-fill" style="padding: 8px 16px;">Create Exercise</button>
              </div>
            </form>
          `
            : ''
        }

        <!-- Collapsible Bar & Plate Calculator -->
        ${
          st.calcOpen
            ? `
            <div class="m3-seam-bot" style="padding: 13px 15px; display: flex; flex-direction: column; gap: 9px;">
              <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <strong style="font-size: 12px;">Plate Calc:</strong>
                  <select id="select-calc-target" class="m3-input" style="width: auto; padding: 5px 10px; font-size: 12px;">
                    ${calcItems
                      .map((it) => `<option value="${esc(it.slug)}" ${it.slug === calcTarget?.slug ? 'selected' : ''}>${esc(it.name)}</option>`)
                      .join('')}
                  </select>
                </div>

                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="tabular" style="font-size: 13px; font-weight: 800; color: var(--m3-teal);">
                    ${calcRes.formula} → ${calcRes.totalLb.toFixed(1)} lb
                  </span>
                  <button type="button" id="btn-apply-calc" class="m3-btn-tonal" style="padding: 5px 11px;">Apply</button>
                </div>
              </div>

              <div class="m3-carousel" style="gap: 5px;">
                ${Object.entries(TARE_PRESETS)
                  .map(
                    ([k, p]) => `
                    <button type="button" class="m3-chip m3-carousel-item" data-calc-equip="${k}" data-sel="${st.calcEquipKey === k ? 'true' : 'false'}">${esc(p.label)}</button>
                  `
                  )
                  .join('')}
              </div>

              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px;">
                <span style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Per side/hand:</span>
                ${[45, 35, 25, 10, 5, 2.5]
                  .map((pl) => `<button type="button" class="m3-pill tabular" data-add-plate="${pl}" style="padding: 5px 10px;">+${pl}</button>`)
                  .join('')}
                <button type="button" id="btn-clear-plates" class="m3-pill" style="padding: 5px 10px; color: var(--m3-coral);">
                  Clear (${st.calcPlatesPerSide.length ? st.calcPlatesPerSide.join('+') : '0'})
                </button>
              </div>
            </div>
          `
            : ''
        }
      </section>

      <!-- 3. Main Exercise Results Stage (Separated container for flicker-free search updates!) -->
      <div id="lift-results-stage" style="display: flex; flex-direction: column; gap: 12px;">
        ${renderLiftResultsStageHTML(data, st, allCatalog, activeDay, loggedBySlug, recency, searchMatches, query)}
      </div>

      <!-- 4. Single Unified Bottom Utility Bar (Active Session + Wall-Clock Rest Timer) -->
      ${
        loggedExerciseCount > 0 || restSec > 0 || st.queuedOfflineCount > 0
          ? `
          <div id="lift-utility-bar" class="lift-utility-bar">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px;">
              ${
                loggedExerciseCount > 0
                  ? `<strong class="tabular" style="color: var(--m3-teal);">${isBackfill ? formatShortDate(st.selectedDate) : 'Today'}: ${loggedExerciseCount} lift${loggedExerciseCount === 1 ? '' : 's'} · ${loggedSetCount} sets</strong>
                     <button type="button" id="btn-toggle-session-review" class="m3-pill" style="padding: 4px 9px; font-size: 11px;">
                       ${st.sessionReviewOpen ? 'Hide' : 'Review'}
                     </button>`
                  : ''
              }
              ${
                st.queuedOfflineCount > 0
                  ? `<button type="button" id="btn-flush-offline-bar" class="m3-btn-tonal" style="padding: 4px 9px; font-size: 11px;">Sync ${st.queuedOfflineCount} offline</button>`
                  : ''
              }
            </div>

            ${
              restSec > 0
                ? `
                <div id="rest-timer-live" style="display: flex; align-items: center; gap: 5px;">
                  <span id="rest-timer-clock" class="tabular" style="font-size: 13px; font-weight: 800; color: var(--m3-teal); min-width: 56px; display: inline-flex; align-items: center; gap: 4px;">${icon('timer', 14)} ${restFmt}</span>
                  <button type="button" data-rest-delta="-15" class="m3-pill tabular" style="padding: 3px 8px; font-size: 11px;">-15s</button>
                  <button type="button" data-rest-delta="30" class="m3-pill tabular" style="padding: 3px 8px; font-size: 11px;">+30s</button>
                  <button type="button" id="btn-rest-cancel" class="m3-pill" style="padding: 4px 7px; color: var(--m3-ink-2);" aria-label="Cancel timer">${icon('close', 13)}</button>
                </div>
              `
                : ''
            }

            ${
              st.sessionReviewOpen && activeWk
                ? renderSessionReviewInlineHTML(activeWk)
                : ''
            }
          </div>
        `
          : ''
      }
    </div>
  `;
}

export function renderLiftResultsStageHTML(
  _data: BootstrapPayload,
  st: LiftLoggerState,
  allCatalog: EnrichedLiftItemDTO[],
  activeDay: ProgramDayDTO | undefined,
  loggedBySlug: Map<string, WorkoutSetInput[]>,
  recency: Record<string, { days_ago: number; sets_7d: number }>,
  searchMatches: EnrichedLiftItemDTO[],
  query: string
): string {
  const qLower = query.toLowerCase();

  // Case A: Searching -> flat recency-sorted matches across all exercises
  if (qLower) {
    if (searchMatches.length === 0) {
      return `
        <div class="m3-card" style="padding: 22px 16px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px;">
          <div style="font-size: 14px; font-weight: 700;">No exercises found matching “${esc(query)}”</div>
          <div style="font-size: 12px; color: var(--m3-ink-2);">Add it to your catalog under any muscle group to start logging immediately.</div>
          <button type="button" data-quick-create-ex="${esc(query)}" class="m3-btn-fill" style="padding: 8px 16px;">+ Add “${esc(query)}”</button>
        </div>
      `;
    }
    return `<div style="display: flex; flex-direction: column; gap: 8px;">${searchMatches
      .map((it) => renderExerciseCardHTML(it, st, loggedBySlug.get(it.slug)))
      .join('')}</div>`;
  }

  // Case B: Rotating Schedule Mode -> Muscle-Anchored Day View (1–2 recency-weighted go-to lifts per muscle + inline expander!)
  if (st.browseMode === 'schedule' && activeDay) {
    const dayCats = categoriesForDay(activeDay);
    if (dayCats.length === 0) {
      return `
        <div class="m3-card" style="padding: 18px; font-size: 13px; color: var(--m3-ink-2);">
          No muscle groups assigned to <strong>${esc(activeDay.name)}</strong> yet. Click <strong>Edit Schedule</strong> to pick target muscles.
        </div>
      `;
    }

    // Track any extra logged exercises from today that aren't in this day's muscles so they still show cleanly
    const dayCatSet = new Set(dayCats);
    const extraLogged: EnrichedLiftItemDTO[] = [];
    for (const it of allCatalog) {
      if (loggedBySlug.has(it.slug) && !dayCatSet.has(categoryForMuscle(it.primary_muscle))) {
        extraLogged.push(it);
      }
    }

    const sectionsHTML = dayCats
      .map((ck) => {
        const pool = allCatalog.filter((it) => categoryForMuscle(it.primary_muscle) === ck);
        const rec = recency[ck];
        const recTxt = rec
          ? rec.days_ago === 0
            ? 'Trained today'
            : rec.days_ago > 0
              ? `${rec.days_ago}d ago`
              : 'No logs yet'
          : '';
        const trainedInSession = pool.some((it) => loggedBySlug.has(it.slug));

        const poolKey = `${activeDay.id}:${ck}`;
        const isExpanded = !!st.expandedMusclePools[poolKey];

        // Always show exercises already logged today + top 2 recency-weighted go-to lifts
        const loggedItems = pool.filter((it) => loggedBySlug.has(it.slug));
        const unloggedItems = pool.filter((it) => !loggedBySlug.has(it.slug));
        const defaultCount = Math.max(2, loggedItems.length);
        const shown = isExpanded
          ? [...loggedItems, ...unloggedItems]
          : [...loggedItems, ...unloggedItems.slice(0, Math.max(0, defaultCount - loggedItems.length))];
        const hiddenCount = Math.max(0, pool.length - shown.length);

        return `
          <section style="display: flex; flex-direction: column; gap: 7px;">
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px;">
              <div style="display: flex; align-items: center; gap: 7px;">
                <span style="font-size: 11.5px; font-weight: 800; letter-spacing: 0.04em; color: ${trainedInSession ? 'var(--m3-teal)' : 'var(--m3-ink-2)'}; display: inline-flex; align-items: center; gap: 4px;">
                  ${categoryLabelForKey(ck).toUpperCase()}${trainedInSession ? icon('check', 13, 2.5) : ''}
                </span>
                ${recTxt ? `<span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">· ${esc(recTxt)}</span>` : ''}
              </div>
              <span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">${pool.length} lifts</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${shown.map((it) => renderExerciseCardHTML(it, st, loggedBySlug.get(it.slug))).join('')}
            </div>

            ${
              hiddenCount > 0 || isExpanded
                ? `
                <button
                  type="button"
                  class="m3-pill"
                  data-toggle-muscle-pool="${esc(poolKey)}"
                  style="align-self: flex-start; padding: 5px 11px; font-size: 11.5px; color: var(--m3-ink-2);"
                >
                  ${isExpanded ? `Show fewer ${categoryLabelForKey(ck)} lifts ${icon('chevron_up', 13)}` : `+ ${hiddenCount} more ${categoryLabelForKey(ck)} lifts ${icon('chevron_down', 13)}`}
                </button>
              `
                : ''
            }
          </section>
        `;
      })
      .join('');

    const extraHTML =
      extraLogged.length > 0
        ? `
        <section style="display: flex; flex-direction: column; gap: 7px;">
          <div style="font-size: 11.5px; font-weight: 800; letter-spacing: 0.04em; color: var(--m3-teal); padding: 0 4px;">
            ALSO LOGGED IN THIS SESSION (${extraLogged.length})
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${extraLogged.map((it) => renderExerciseCardHTML(it, st, loggedBySlug.get(it.slug))).join('')}
          </div>
        </section>
      `
        : '';

    return sectionsHTML + extraHTML;
  }

  // Case C: By Muscle Mode
  if (st.selectedCategory !== 'all') {
    const filtered = allCatalog.filter((it) => categoryForMuscle(it.primary_muscle) === st.selectedCategory);
    if (filtered.length === 0) {
      return `
        <div class="m3-card" style="padding: 20px; text-align: center; font-size: 13px; color: var(--m3-ink-2);">
          No exercises in ${esc(categoryLabelForKey(st.selectedCategory))} yet. Click <strong>+ New</strong> to add one.
        </div>
      `;
    }
    return `<div style="display: flex; flex-direction: column; gap: 8px;">${filtered
      .map((it) => renderExerciseCardHTML(it, st, loggedBySlug.get(it.slug)))
      .join('')}</div>`;
  }

  // "All" in By Muscle mode -> grouped cleanly by Muscle Category with recency headers!
  const nonEmptyCats = EXERCISE_CATEGORIES.filter((c) => c.key !== 'all').filter((c) =>
    allCatalog.some((it) => categoryForMuscle(it.primary_muscle) === c.key)
  );
  return nonEmptyCats
    .map((c) => {
      const pool = allCatalog.filter((it) => categoryForMuscle(it.primary_muscle) === c.key);
      const rec = recency[c.key];
      const recTxt = rec
        ? rec.days_ago === 0
          ? 'Trained today'
          : rec.days_ago > 0
            ? `${rec.days_ago}d ago`
            : 'No logs yet'
        : '';
      return `
        <section style="display: flex; flex-direction: column; gap: 7px;">
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px;">
            <div style="display: flex; align-items: center; gap: 7px;">
              <span style="font-size: 11.5px; font-weight: 800; letter-spacing: 0.04em; color: var(--m3-ink-2);">${c.label.toUpperCase()}</span>
              ${recTxt ? `<span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">· ${esc(recTxt)}</span>` : ''}
            </div>
            <span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">${pool.length} lifts</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${pool.map((it) => renderExerciseCardHTML(it, st, loggedBySlug.get(it.slug))).join('')}
          </div>
        </section>
      `;
    })
    .join('');
}

function renderExerciseCardHTML(
  item: EnrichedLiftItemDTO,
  st: LiftLoggerState,
  loggedSets: WorkoutSetInput[] | undefined
): string {
  const eqInfo = activeEquipInfoForItem(item, st);
  const defaultWeight = eqInfo.hist?.last_display_lb ?? item.last_display_lb;
  const dispVal = st.weightOverrides[item.slug] ?? defaultWeight;
  const setsVal = st.setsOverrides[item.slug] ?? (loggedSets?.length || eqInfo.hist?.last_sets || item.target_sets);
  const repsVal = st.repsOverrides[item.slug] ?? (loggedSets?.[0]?.reps || eqInfo.hist?.last_reps || item.target_reps);
  const isPerHand = eqInfo.loadMode === 'per_hand' || eqInfo.equipment === 'dumbbell_pair';
  const unitLbl = isPerHand ? 'lb/h' : 'lb';

  const isDone = Boolean(loggedSets && loggedSets.length > 0);
  const isExpanded = st.expandedSlug === item.slug;

  // Determine if user changed overrides since logging so button clearly offers "Update"
  const loggedWeight = isDone
    ? (loggedSets![0].load_mode === 'per_hand' || loggedSets![0].equipment === 'dumbbell_pair'
        ? loggedSets![0].per_side_or_hand_lb || loggedSets![0].total_weight_lb / 2
        : loggedSets![0].total_weight_lb)
    : 0;
  const isDirty =
    isDone &&
    (Math.abs(dispVal - loggedWeight) > 0.05 ||
      setsVal !== loggedSets!.length ||
      repsVal !== loggedSets![0].reps ||
      eqInfo.equipment !== loggedSets![0].equipment);

  // Build equipment options list (historical + standard presets)
  const equipChoices = new Map<string, string>();
  if (item.equipment_history) {
    Object.values(item.equipment_history).forEach((eh) => {
      equipChoices.set(eh.equip_key, eh.sessions > 0 ? `${eh.label} (${eh.last_display_lb} ${eh.load_mode === 'per_hand' ? 'lb/h' : 'lb'})` : eh.label);
    });
  }
  EQUIP_CHOICE_PRESETS.forEach((p) => {
    if (!equipChoices.has(p.equipKey)) {
      equipChoices.set(p.equipKey, p.label);
    }
  });

  const subText = isDone
    ? `Logged ${loggedSets!.length}×${loggedSets![0].reps} @ ${loggedWeight} ${loggedSets![0].load_mode === 'per_hand' ? 'lb/hand' : 'lb'} · ${formatEquipBaseLabel(loggedSets![0].equipment, loggedSets![0].tare_lb)}`
    : item.subtitle;

  return `
    <article
      class="m3-card"
      style="padding: 13px 15px; border: 1.5px solid ${isDone ? 'var(--m3-teal)' : 'transparent'}; display: flex; flex-direction: column; gap: 10px;"
    >
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
        <div style="min-width: 0; flex: 1;">
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <strong style="font-size: 14.5px;">${esc(item.name)}</strong>
            <span class="tabular" style="font-size: 11px; padding: 2px 7px; border-radius: 999px; background: var(--m3-surface-dim); font-weight: 700;">
              ${setsVal} × ${repsVal}
            </span>
            <button
              type="button"
              class="m3-pill"
              data-open-metric="lift:${esc(item.slug)}"
              style="padding: 2px 7px; font-size: 11px; color: var(--m3-teal);"
              title="View history for ${esc(item.name)}"
            >Trend ${icon('chevron_right', 12)}</button>
          </div>
          <div class="tabular" style="font-size: 11.5px; color: ${isDone ? 'var(--m3-teal)' : 'var(--m3-ink-2)'}; margin-top: 2px;">
            ${esc(subText)}
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 7px;">
          ${buildSparklineSVG(item.sparkline || [], 'var(--m3-teal)', 50, 20)}

          <button
            type="button"
            class="m3-pill tabular"
            data-expand-slug="${esc(item.slug)}"
            style="min-height: 38px; padding: 6px 11px; font-size: 13px; font-weight: 800;"
            title="Edit weight, sets, reps, or equipment"
          >
            ${dispVal.toFixed(dispVal % 1 === 0 ? 0 : 1)} ${unitLbl} ${icon('edit', 13)}
          </button>

          <button
            type="button"
            id="btn-log-${esc(item.slug)}"
            data-log-lift="${esc(item.slug)}"
            class="${isDone && !isDirty ? 'm3-btn-tonal' : 'm3-btn-fill'}"
            style="min-height: 38px; min-width: 88px;"
          >
            ${isDone ? (isDirty ? 'Update' : `${icon('check', 14, 2.4)} Logged`) : `Log ${setsVal}×${repsVal}`}
          </button>

          ${
            isDone
              ? `<button
                   type="button"
                   data-remove-logged-slug="${esc(item.slug)}"
                   class="m3-pill"
                   style="min-height: 38px; padding: 0 9px; color: var(--m3-ink-2);"
                   title="Remove from today's workout"
                   aria-label="Remove ${esc(item.name)} from session"
                 >${icon('close', 14)}</button>`
              : ''
          }
        </div>
      </div>

      ${
        isExpanded
          ? `
          <div style="padding-top: 10px; border-top: 1px solid var(--m3-hairline); display: flex; flex-direction: column; gap: 9px;">
            <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
              <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap;">
                <button type="button" class="lift-stepper-btn tabular" data-step-weight="${esc(item.slug)}:-5">-5</button>
                <button type="button" class="lift-stepper-btn tabular" data-step-weight="${esc(item.slug)}:-2.5">-2.5</button>
                <input
                  type="number"
                  step="0.5"
                  value="${dispVal}"
                  data-input-weight="${esc(item.slug)}"
                  class="m3-input tabular"
                  style="width: 78px; min-height: 38px; text-align: center; padding: 6px;"
                />
                <button type="button" class="lift-stepper-btn tabular" data-step-weight="${esc(item.slug)}:2.5">+2.5</button>
                <button type="button" class="lift-stepper-btn tabular" data-step-weight="${esc(item.slug)}:5">+5</button>
              </div>

              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <label style="display: inline-flex; align-items: center; gap: 4px;">
                  <span style="font-size: 12px; font-weight: 700;">Sets</span>
                  <input type="number" min="1" max="12" step="1" value="${setsVal}" data-input-sets="${esc(item.slug)}" class="m3-input tabular" style="width: 54px; min-height: 38px; text-align: center; padding: 6px;" />
                </label>
                <label style="display: inline-flex; align-items: center; gap: 4px;">
                  <span style="font-size: 12px; font-weight: 700;">Reps</span>
                  <input type="number" min="1" max="50" step="1" value="${repsVal}" data-input-reps="${esc(item.slug)}" class="m3-input tabular" style="width: 56px; min-height: 38px; text-align: center; padding: 6px;" />
                </label>
              </div>
            </div>

            <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px;">
                <span style="font-weight: 700; color: var(--m3-ink-2);">Equipment:</span>
                <select data-select-equip="${esc(item.slug)}" class="m3-input" style="width: auto; padding: 6px 10px; font-size: 12px;">
                  ${Array.from(equipChoices.entries())
                    .map(([k, lbl]) => `<option value="${esc(k)}" ${k === eqInfo.equipKey ? 'selected' : ''}>${esc(lbl)}</option>`)
                    .join('')}
                </select>
              </label>

              <button type="button" class="m3-pill" data-open-calc-slug="${esc(item.slug)}" style="padding: 6px 11px; font-size: 11.5px;">
                ${icon('scale', 14)} Plate Calc
              </button>
            </div>
          </div>
        `
          : ''
      }
    </article>
  `;
}

function renderScheduleEditorHTML(progOv: NonNullable<BootstrapPayload['program_overview']>, st: LiftLoggerState): string {
  const presets = progOv.presets || [];
  const activeKey = progOv.program.preset_key;
  const weekdayDefs = [
    { k: 'mon', l: 'Mon' }, { k: 'tue', l: 'Tue' }, { k: 'wed', l: 'Wed' },
    { k: 'thu', l: 'Thu' }, { k: 'fri', l: 'Fri' }, { k: 'sat', l: 'Sat' }, { k: 'sun', l: 'Sun' },
  ];
  const muscleCats = EXERCISE_CATEGORIES.filter((c) => c.key !== 'all');

  return `
    <div id="schedule-editor-drawer" class="m3-seam-mid" style="padding: 14px 15px; display: flex; flex-direction: column; gap: 13px;">
      <!-- 1. 1-Tap Split Presets -->
      <div style="display: flex; flex-direction: column; gap: 6px;">
        <div style="font-size: 11.5px; font-weight: 800;">Quick Split Presets (1-Tap Switch)</div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          ${presets
            .map(
              (pr) => `
              <button
                type="button"
                class="m3-chip"
                data-apply-preset="${esc(pr.preset_key)}"
                data-sel="${pr.preset_key === activeKey ? 'true' : 'false'}"
              >${esc(pr.name)}</button>
            `
            )
            .join('')}
        </div>
      </div>

      <!-- 2. Weekly Lift Floor + Optional Soft Weekday Rhythm -->
      <div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; padding-top: 8px; border-top: 1px solid var(--m3-hairline);">
        <label style="display: flex; flex-direction: column; gap: 4px;">
          <span style="font-size: 11.5px; font-weight: 800;">Weekly Lift Floor</span>
          <div style="display: flex; align-items: center; gap: 6px;">
            <input id="in-prog-weekly-target" type="number" min="1" max="7" value="${st.scheduleDraftTarget}" class="m3-input tabular" style="width: 64px; text-align: center; padding: 6px;" />
            <span style="font-size: 12px; color: var(--m3-ink-2);">lifts / week</span>
          </div>
        </label>

        <div style="display: flex; flex-direction: column; gap: 5px; flex: 1; min-width: 240px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
            <span style="font-size: 11.5px; font-weight: 800;">Usual Weekday Rhythm (Optional Soft Cues)</span>
            <span style="font-size: 10.5px; color: var(--m3-ink-2);">Tap to cycle: — / Lift / Active</span>
          </div>
          <div class="week-rhythm-grid">
            ${weekdayDefs
              .map((wd) => {
                const tag = st.scheduleDraftRhythm[wd.k] || '';
                const tagLabel = tag === 'lift' ? 'Lift' : tag === 'active' ? 'Active' : '—';
                const bg =
                  tag === 'lift'
                    ? 'var(--m3-teal-tint)'
                    : tag === 'active'
                      ? 'var(--m3-amber-tint)'
                      : 'var(--m3-surface-dim)';
                const fg =
                  tag === 'lift'
                    ? 'var(--m3-on-teal)'
                    : tag === 'active'
                      ? 'var(--m3-on-amber)'
                      : 'var(--m3-ink-2)';
                return `
                  <button
                    type="button"
                    data-cycle-rhythm="${wd.k}"
                    style="border-radius: 12px; padding: 6px 2px; background: ${bg}; color: ${fg}; display: flex; flex-direction: column; align-items: center; gap: 1px; font-size: 10.5px; font-weight: 700;"
                  >
                    <span>${wd.l}</span>
                    <span style="font-size: 9.5px; opacity: 0.9;">${tagLabel}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>

      <!-- 3. Custom Rotation Days & Target Muscle Groups -->
      <div style="display: flex; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid var(--m3-hairline);">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <span style="font-size: 11.5px; font-weight: 800;">Rotation Days (Muscle-Anchored)</span>
          <button type="button" id="btn-add-draft-day" class="m3-pill" style="padding: 4px 10px; font-size: 11px;">+ Add Day</button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${st.scheduleDraftDays
            .map(
              (day, idx) => `
              <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 10px 12px; display: flex; flex-direction: column; gap: 7px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="tabular" style="font-size: 11px; font-weight: 800; color: var(--m3-ink-2);">Day ${idx + 1}</span>
                  <input
                    type="text"
                    value="${esc(day.name)}"
                    data-draft-day-name="${idx}"
                    class="m3-input"
                    style="flex: 1; padding: 5px 10px; font-size: 12.5px; background: var(--m3-surface);"
                  />
                  ${
                    st.scheduleDraftDays.length > 1
                      ? `<button type="button" data-remove-draft-day="${idx}" class="m3-pill" style="padding: 4px 8px; color: var(--m3-coral);" aria-label="Remove day">${icon('close', 13)}</button>`
                      : ''
                  }
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                  ${muscleCats
                    .map((mc) => {
                      const on = day.categories.includes(mc.key);
                      return `
                        <button
                          type="button"
                          class="m3-chip"
                          data-toggle-day-cat="${idx}:${mc.key}"
                          data-sel="${on ? 'true' : 'false'}"
                          style="padding: 3px 9px; font-size: 11px; display: inline-flex; align-items: center; gap: 4px;"
                        >${on ? icon('check', 12, 2.4) : ''}${mc.label}</button>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `
            )
            .join('')}
        </div>

        <div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px;">
          <button type="button" id="btn-save-schedule-draft" class="m3-btn-fill" style="padding: 8px 16px;">Save Schedule</button>
        </div>
      </div>
    </div>
  `;
}

function renderSessionReviewInlineHTML(wk: WorkoutDTO): string {
  const byEx = groupActiveWorkoutByExercise(wk);
  const rows = Array.from(byEx.entries())
    .map(([slug, sets]) => {
      const first = sets[0];
      const dispW =
        first.load_mode === 'per_hand' || first.equipment === 'dumbbell_pair'
          ? first.per_side_or_hand_lb || first.total_weight_lb / 2
          : first.total_weight_lb;
      const unit = first.load_mode === 'per_hand' || first.equipment === 'dumbbell_pair' ? 'lb/h' : 'lb';
      return `
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; padding: 4px 0;">
          <span><strong>${esc(first.exercise_name || slug)}</strong> · <span class="tabular" style="color: var(--m3-ink-2);">${sets.length}×${first.reps} @ ${dispW} ${unit}</span></span>
          <button type="button" data-remove-logged-slug="${esc(slug)}" class="m3-pill" style="padding: 2px 8px; font-size: 11px; color: var(--m3-coral);">Remove</button>
        </div>
      `;
    })
    .join('');

  return `
    <div style="width: 100%; border-top: 1px solid var(--m3-hairline); padding-top: 8px; margin-top: 4px; display: flex; flex-direction: column; gap: 4px;">
      ${rows}
      <div style="display: flex; justify-content: flex-end; padding-top: 4px;">
        <button type="button" id="btn-delete-active-workout" class="m3-pill" style="padding: 4px 10px; font-size: 11px; color: var(--m3-coral);">
          Delete Session
        </button>
      </div>
    </div>
  `;
}

function formatEquipBaseLabel(equip: string, baseLb: number): string {
  switch (equip) {
    case 'olympic_bar':
      return baseLb > 0 ? `${baseLb} lb barbell` : 'Fixed / EZ bar';
    case 'smith':
      return baseLb > 0 ? `${baseLb} lb Smith` : 'Smith machine';
    case 'sled':
      return baseLb > 0 ? `${baseLb} lb sled` : 'Leg press sled';
    case 'dumbbell_pair':
      return 'Dumbbells';
    case 'dumbbell_single':
      return 'Single Dumbbell';
    case 'cable':
    case 'cable_stack':
      return 'Cable';
    case 'bodyweight':
      return 'Bodyweight';
    default:
      return baseLb > 0 ? `${equip} (${baseLb} lb)` : equip;
  }
}

function formatShortDate(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-').map((n) => parseInt(n, 10));
  if (parts.length !== 3) return iso;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function esc(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
