package api

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"sort"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"

	"github.com/rudyorre/autofit/internal/auth"
	"github.com/rudyorre/autofit/internal/store"
)

type EquipmentHistoryDTO struct {
	EquipKey      string  `json:"equip_key"`
	Label         string  `json:"label"`
	Equipment     string  `json:"equipment"`
	TareLb        float64 `json:"tare_lb"`
	LoadMode      string  `json:"load_mode"`
	LastDate      string  `json:"last_date,omitempty"`
	LastDisplayLb float64 `json:"last_display_lb"`
	LastTotalLb   float64 `json:"last_total_lb"`
	LastSets      int     `json:"last_sets"`
	LastReps      int     `json:"last_reps"`
	Sessions      int     `json:"sessions"`
}

type WeekDayLiftDTO struct {
	Date         string `json:"date"`
	Weekday      string `json:"weekday"`      // mon..sun
	ShortLabel   string `json:"short_label"`  // M T W T F S S
	DayNum       int    `json:"day_num"`
	Lifted       bool   `json:"lifted"`
	WorkoutTitle string `json:"workout_title,omitempty"`
	RhythmTag    string `json:"rhythm_tag,omitempty"` // "" | "lift" | "active"
	IsToday      bool   `json:"is_today"`
	IsFuture     bool   `json:"is_future"`
}

type WeeklyLiftsDTO struct {
	WeekStart string           `json:"week_start"`
	WeekEnd   string           `json:"week_end"`
	Count     int              `json:"count"`
	Target    int              `json:"target"`
	Status    string           `json:"status"` // hit | on_track | behind
	StatusTxt string           `json:"status_text"`
	Days      []WeekDayLiftDTO `json:"days"`
}

type MuscleRecencyDTO struct {
	Category string `json:"category"`
	Label    string `json:"label"`
	DaysAgo  int    `json:"days_ago"` // -1 if never logged
	LastDate string `json:"last_date,omitempty"`
	Sets7d   int    `json:"sets_7d"`
}

type ProgramOverviewDTO struct {
	Program          *store.WorkoutProgram       `json:"program"`
	Presets          []store.WorkoutProgram      `json:"presets"`
	NextUpDayID      string                      `json:"next_up_day_id"`
	NextUpDayName    string                      `json:"next_up_day_name"`
	NextUpReason     string                      `json:"next_up_reason"`
	DaysSinceLast    int                         `json:"days_since_last"` // -1 if no workouts
	WeeklyLifts      WeeklyLiftsDTO              `json:"weekly_lifts"`
	MuscleRecency    map[string]MuscleRecencyDTO `json:"muscle_recency"`
}

func canonicalEquipKey(equip string, tareLb float64) string {
	eq := strings.ToLower(strings.TrimSpace(equip))
	if eq == "" {
		eq = "machine"
	}
	if eq == "cable_stack" {
		eq = "cable"
	}
	switch eq {
	case "olympic_bar", "smith", "sled":
		t := int(math.Round(tareLb))
		return fmt.Sprintf("%s:%d", eq, t)
	default:
		return eq + ":0"
	}
}

func equipKeyLabel(equip string, tareLb float64) string {
	eq := strings.ToLower(strings.TrimSpace(equip))
	t := int(math.Round(tareLb))
	switch eq {
	case "olympic_bar":
		if t > 0 {
			return fmt.Sprintf("%d lb Barbell", t)
		}
		return "Fixed / EZ Bar"
	case "smith":
		if t > 0 {
			return fmt.Sprintf("%d lb Smith", t)
		}
		return "Smith Machine"
	case "sled":
		if t > 0 {
			return fmt.Sprintf("%d lb Sled", t)
		}
		return "Leg Press Sled"
	case "dumbbell_pair":
		return "Dumbbells (per hand)"
	case "dumbbell_single":
		return "Single Dumbbell"
	case "cable", "cable_stack":
		return "Cable Stack"
	case "bodyweight":
		return "Bodyweight"
	case "machine":
		return "Machine"
	default:
		return eq
	}
}

func canonicalCategoryForMuscle(m string) (string, string) {
	switch strings.ToLower(strings.TrimSpace(m)) {
	case "chest":
		return "chest", "Chest"
	case "lats", "middle_back", "lower_back", "back", "traps":
		return "back", "Back"
	case "shoulders", "delts":
		return "shoulders", "Shoulders"
	case "quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors", "legs":
		return "legs", "Legs"
	case "biceps", "forearms":
		return "biceps", "Biceps"
	case "triceps":
		return "triceps", "Triceps"
	case "core", "abs", "obliques":
		return "core", "Core"
	default:
		return "other", "Other"
	}
}

func buildEquipmentHistory(ex store.Exercise, hist []store.WorkoutSetWithDate) (map[string]EquipmentHistoryDTO, string) {
	buckets := map[string]*EquipmentHistoryDTO{}
	datesSeen := map[string]map[string]bool{}
	daySetCounts := map[string]int{} // equipKey|localDate -> set count

	for _, st := range hist {
		key := canonicalEquipKey(st.Equipment, st.TareLb)
		mode := st.LoadMode
		if mode == "" {
			if st.Equipment == "dumbbell_pair" {
				mode = "per_hand"
			} else if st.TareLb > 0 {
				mode = "plates_per_side"
			} else {
				mode = "stack_total"
			}
		}
		disp := displayLbForSet(ex, st.WorkoutSet)
		dk := key + "|" + st.LocalDate
		daySetCounts[dk]++

		if datesSeen[key] == nil {
			datesSeen[key] = map[string]bool{}
		}
		datesSeen[key][st.LocalDate] = true

		b, ok := buckets[key]
		if !ok {
			b = &EquipmentHistoryDTO{
				EquipKey:  key,
				Label:     equipKeyLabel(st.Equipment, st.TareLb),
				Equipment: st.Equipment,
				TareLb:    st.TareLb,
				LoadMode:  mode,
			}
			buckets[key] = b
		}
		// hist is sorted ascending by date, so updating on >= LastDate always keeps the latest session's best working weight
		if st.LocalDate > b.LastDate {
			b.LastDate = st.LocalDate
			b.LastDisplayLb = disp
			b.LastTotalLb = st.TotalWeightLb
			b.LastReps = st.Reps
		} else if st.LocalDate == b.LastDate && disp >= b.LastDisplayLb {
			b.LastDisplayLb = disp
			b.LastTotalLb = st.TotalWeightLb
			if st.Reps > 0 {
				b.LastReps = st.Reps
			}
		}
	}

	out := make(map[string]EquipmentHistoryDTO, len(buckets)+1)
	for k, b := range buckets {
		b.Sessions = len(datesSeen[k])
		b.LastSets = daySetCounts[k+"|"+b.LastDate]
		if b.LastSets <= 0 {
			b.LastSets = ex.DefaultSets
		}
		if b.LastReps <= 0 {
			b.LastReps = ex.DefaultReps
		}
		out[k] = *b
	}

	// Ensure catalog default equipment always has an entry so cards default cleanly to the canonical exercise equipment
	defKey := canonicalEquipKey(ex.DefaultEquipment, ex.DefaultTareLb)
	if _, ok := out[defKey]; !ok {
		defW := defaultDisplayWeight(ex)
		defTot := defW
		if ex.LoadMode == "per_hand" || ex.DefaultEquipment == "dumbbell_pair" {
			defTot = defW * 2
		}
		out[defKey] = EquipmentHistoryDTO{
			EquipKey:      defKey,
			Label:         equipKeyLabel(ex.DefaultEquipment, ex.DefaultTareLb),
			Equipment:     ex.DefaultEquipment,
			TareLb:        ex.DefaultTareLb,
			LoadMode:      ex.LoadMode,
			LastDisplayLb: defW,
			LastTotalLb:   defTot,
			LastSets:      ex.DefaultSets,
			LastReps:      ex.DefaultReps,
			Sessions:      0,
		}
	}

	// Pick initial active equip_key: prefer catalog default if it has logs, otherwise latest logged equipment
	activeKey := defKey
	if out[defKey].Sessions == 0 && len(hist) > 0 {
		last := hist[len(hist)-1]
		activeKey = canonicalEquipKey(last.Equipment, last.TareLb)
	}
	return out, activeKey
}

func computeRecencyScore(hist []store.WorkoutSetWithDate, ref time.Time) float64 {
	if len(hist) == 0 {
		return 0
	}
	// Unique workout dates weighted by exp(-days_ago / 180) so recent 2025-2026 lifts outrank retired 2023 lifts
	seen := map[string]bool{}
	score := 0.0
	for _, st := range hist {
		if seen[st.LocalDate] {
			continue
		}
		seen[st.LocalDate] = true
		dt, err := time.Parse("2006-01-02", st.LocalDate)
		if err != nil {
			continue
		}
		daysAgo := ref.Sub(dt).Hours() / 24.0
		if daysAgo < 0 {
			daysAgo = 0
		}
		score += math.Exp(-daysAgo / 180.0)
	}
	return math.Round(score*1000) / 1000
}

func (s *Server) buildProgramOverview(
	ctx context.Context,
	userID string,
	exByID map[string]store.Exercise,
	allSets []store.WorkoutSetWithDate,
	todayDT time.Time,
) *ProgramOverviewDTO {
	prog, err := s.repo.GetActiveWorkoutProgram(ctx, userID)
	if err != nil || prog == nil {
		prog = store.DefaultWorkoutProgram(userID)
	}
	if len(prog.Days) == 0 {
		prog.Days = store.DefaultWorkoutProgram(userID).Days
	}
	if prog.WeeklyLiftTarget < 1 {
		prog.WeeklyLiftTarget = 3
	}
	if prog.WeekdayRhythm == nil {
		prog.WeekdayRhythm = map[string]string{}
	}

	todayStr := todayDT.Format("2006-01-02")
	recentWks, _ := s.repo.ListWorkouts(ctx, userID, 60)

	// 1. Weekly lifts (Mon..Sun containing todayDT) — honest accountability against weekly floor (default 3)
	wd := int(todayDT.Weekday())
	// Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
	monOffset := (wd + 6) % 7
	weekStart := time.Date(todayDT.Year(), todayDT.Month(), todayDT.Day()-monOffset, 0, 0, 0, 0, time.UTC)
	weekEnd := weekStart.AddDate(0, 0, 6)

	wkByDate := map[string]store.Workout{}
	for _, wk := range recentWks {
		if len(wk.Sets) == 0 {
			continue
		}
		if _, exists := wkByDate[wk.LocalDate]; !exists {
			wkByDate[wk.LocalDate] = wk
		}
	}

	weekdayKeys := []string{"mon", "tue", "wed", "thu", "fri", "sat", "sun"}
	shortLetters := []string{"M", "T", "W", "T", "F", "S", "S"}
	days := make([]WeekDayLiftDTO, 0, 7)
	liftedCnt := 0
	for i := 0; i < 7; i++ {
		d := weekStart.AddDate(0, 0, i)
		ds := d.Format("2006-01-02")
		wk, lifted := wkByDate[ds]
		if lifted {
			liftedCnt++
		}
		days = append(days, WeekDayLiftDTO{
			Date:         ds,
			Weekday:      weekdayKeys[i],
			ShortLabel:   shortLetters[i],
			DayNum:       d.Day(),
			Lifted:       lifted,
			WorkoutTitle: wk.Title,
			RhythmTag:    prog.WeekdayRhythm[weekdayKeys[i]],
			IsToday:      ds == todayStr,
			IsFuture:     ds > todayStr,
		})
	}

	// Remaining liftable days in week (including today if not yet lifted today)
	daysLeftInclToday := 7 - monOffset
	if _, liftedToday := wkByDate[todayStr]; liftedToday {
		daysLeftInclToday--
	}
	needed := prog.WeeklyLiftTarget - liftedCnt
	weekStatus := "on_track"
	statusTxt := fmt.Sprintf("%d of %d lifts this week", liftedCnt, prog.WeeklyLiftTarget)
	if liftedCnt >= prog.WeeklyLiftTarget {
		weekStatus = "hit"
		statusTxt = fmt.Sprintf("%d / %d weekly floor hit", liftedCnt, prog.WeeklyLiftTarget)
	} else if needed > daysLeftInclToday {
		weekStatus = "behind"
		statusTxt = fmt.Sprintf("%d / %d — behind weekly floor", liftedCnt, prog.WeeklyLiftTarget)
	} else if needed == daysLeftInclToday && daysLeftInclToday <= 2 {
		weekStatus = "behind"
		statusTxt = fmt.Sprintf("%d / %d — %d needed in %dd left", liftedCnt, prog.WeeklyLiftTarget, needed, daysLeftInclToday)
	}

	// 2. Muscle recency & 7-day working set volume (computed strictly on demand)
	catLastDate := map[string]string{}
	catSets7d := map[string]int{}
	sevenDaysAgo := todayDT.AddDate(0, 0, -6).Format("2006-01-02")
	for _, st := range allSets {
		if st.IsWarmup {
			continue
		}
		ex, ok := exByID[st.ExerciseID]
		if !ok {
			continue
		}
		catKey, _ := canonicalCategoryForMuscle(ex.PrimaryMuscle)
		if st.LocalDate > catLastDate[catKey] && st.LocalDate <= todayStr {
			catLastDate[catKey] = st.LocalDate
		}
		if st.LocalDate >= sevenDaysAgo && st.LocalDate <= todayStr {
			catSets7d[catKey]++
		}
	}

	allCats := []struct{ key, label string }{
		{"chest", "Chest"}, {"back", "Back"}, {"shoulders", "Shoulders"},
		{"legs", "Legs"}, {"biceps", "Biceps"}, {"triceps", "Triceps"}, {"core", "Core"},
	}
	recencyMap := make(map[string]MuscleRecencyDTO, len(allCats))
	for _, c := range allCats {
		lastDs := catLastDate[c.key]
		daysAgo := -1
		if lastDs != "" {
			if dt, err := time.Parse("2006-01-02", lastDs); err == nil {
				daysAgo = int(math.Round(todayDT.Sub(dt).Hours() / 24.0))
				if daysAgo < 0 {
					daysAgo = 0
				}
			}
		}
		recencyMap[c.key] = MuscleRecencyDTO{
			Category: c.key,
			Label:    c.label,
			DaysAgo:  daysAgo,
			LastDate: lastDs,
			Sets7d:   catSets7d[c.key],
		}
	}

	// 3. On-demand Next Up calculation (zero fragile drift)
	nextDay := prog.Days[0]
	nextReason := "Start of rotation"
	daysSinceLast := -1

	// Find latest completed workout strictly before today (or any completed workout if none before today)
	var latestPrev *store.Workout
	for i := range recentWks {
		wk := &recentWks[i]
		if len(wk.Sets) == 0 {
			continue
		}
		if wk.LocalDate < todayStr || wk.Status == "completed" {
			if wk.LocalDate < todayStr {
				latestPrev = wk
				break
			}
		}
	}
	if latestPrev != nil {
		if dt, err := time.Parse("2006-01-02", latestPrev.LocalDate); err == nil {
			daysSinceLast = int(math.Round(todayDT.Sub(dt).Hours() / 24.0))
			if daysSinceLast < 0 {
				daysSinceLast = 0
			}
		}
		matchedIdx := -1
		// First check explicit program_day_id match
		if latestPrev.ProgramDayID != "" {
			for idx, d := range prog.Days {
				if d.ID == latestPrev.ProgramDayID {
					matchedIdx = idx
					break
				}
			}
		}
		// Fallback: >=50% muscle-overlap inference (handles Day-1 Google Sheet history + ad-hoc By-Muscle sessions!)
		if matchedIdx < 0 {
			bestOverlap := 0.0
			for idx, d := range prog.Days {
				targetSet := map[string]bool{}
				for _, m := range d.TargetMuscles {
					targetSet[strings.ToLower(m)] = true
				}
				matchedSets, totalSets := 0, 0
				for _, st := range latestPrev.Sets {
					if st.IsWarmup {
						continue
					}
					totalSets++
					if ex, ok := exByID[st.ExerciseID]; ok && targetSet[strings.ToLower(ex.PrimaryMuscle)] {
						matchedSets++
					}
				}
				if totalSets > 0 {
					ratio := float64(matchedSets) / float64(totalSets)
					if ratio >= 0.50 && ratio > bestOverlap {
						bestOverlap = ratio
						matchedIdx = idx
					}
				}
			}
		}

		if matchedIdx >= 0 {
			prevDay := prog.Days[matchedIdx]
			nextDay = prog.Days[(matchedIdx+1)%len(prog.Days)]
			if daysSinceLast >= 21 {
				nextReason = fmt.Sprintf("Last lifted %dd ago (%s) — resume with %s or pick any day", daysSinceLast, prevDay.Name, nextDay.Name)
			} else if daysSinceLast == 0 {
				nextReason = fmt.Sprintf("After %s", prevDay.Name)
			} else {
				nextReason = fmt.Sprintf("Last: %s (%dd ago)", prevDay.Name, daysSinceLast)
			}
		} else if daysSinceLast >= 0 {
			nextReason = fmt.Sprintf("Last session %dd ago", daysSinceLast)
		}
	}

	// Honor explicit user Next-Up override if set more recently than latest workout
	if prog.NextDayOverrideID != "" {
		overrideValid := true
		if latestPrev != nil && prog.OverrideSetAt != "" {
			if ovTS, err := time.Parse(time.RFC3339, prog.OverrideSetAt); err == nil && !ovTS.After(latestPrev.StartedAt) {
				overrideValid = false
			}
		}
		if overrideValid {
			for _, d := range prog.Days {
				if d.ID == prog.NextDayOverrideID {
					nextDay = d
					nextReason = "Selected as Next Up"
					break
				}
			}
		}
	}

	return &ProgramOverviewDTO{
		Program:       prog,
		Presets:       store.BuiltInProgramPresets(userID),
		NextUpDayID:   nextDay.ID,
		NextUpDayName: nextDay.Name,
		NextUpReason:  nextReason,
		DaysSinceLast: daysSinceLast,
		WeeklyLifts: WeeklyLiftsDTO{
			WeekStart: weekStart.Format("2006-01-02"),
			WeekEnd:   weekEnd.Format("2006-01-02"),
			Count:     liftedCnt,
			Target:    prog.WeeklyLiftTarget,
			Status:    weekStatus,
			StatusTxt: statusTxt,
			Days:      days,
		},
		MuscleRecency: recencyMap,
	}
}

func (s *Server) handleSaveProgram(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID := auth.UserIDFromContext(ctx)

	var req struct {
		PresetKey         string             `json:"preset_key"`
		Name              string             `json:"name"`
		WeeklyLiftTarget  int                `json:"weekly_lift_target"`
		WeekdayRhythm     map[string]string  `json:"weekday_rhythm"`
		NextDayOverrideID string             `json:"next_day_override_id"`
		Days              []store.ProgramDay `json:"days"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": "invalid json: " + err.Error()})
		return
	}

	cur, _ := s.repo.GetActiveWorkoutProgram(ctx, userID)
	if cur == nil {
		cur = store.DefaultWorkoutProgram(userID)
	}

	var prog store.WorkoutProgram
	// If switching to a built-in preset and custom Days aren't explicitly provided, instantiate preset
	if req.PresetKey != "" && req.PresetKey != "custom" && len(req.Days) == 0 {
		found := false
		for _, pr := range store.BuiltInProgramPresets(userID) {
			if pr.PresetKey == req.PresetKey {
				prog = pr
				found = true
				break
			}
		}
		if !found {
			prog = *cur
		}
		// Preserve user's existing weekly lift target & rhythm unless overridden in request
		prog.WeeklyLiftTarget = cur.WeeklyLiftTarget
		prog.WeekdayRhythm = cur.WeekdayRhythm
	} else {
		prog = *cur
		if strings.TrimSpace(req.Name) != "" {
			prog.Name = strings.TrimSpace(req.Name)
		}
		if strings.TrimSpace(req.PresetKey) != "" {
			prog.PresetKey = strings.TrimSpace(req.PresetKey)
		}
		if len(req.Days) > 0 {
			prog.Days = req.Days
			if prog.PresetKey == "" {
				prog.PresetKey = "custom"
			}
		}
	}

	if req.WeeklyLiftTarget >= 1 && req.WeeklyLiftTarget <= 7 {
		prog.WeeklyLiftTarget = req.WeeklyLiftTarget
	}
	if req.WeekdayRhythm != nil {
		cleanRhythm := map[string]string{}
		for k, v := range req.WeekdayRhythm {
			kl := strings.ToLower(strings.TrimSpace(k))
			vl := strings.ToLower(strings.TrimSpace(v))
			if vl == "lift" || vl == "active" {
				cleanRhythm[kl] = vl
			}
		}
		prog.WeekdayRhythm = cleanRhythm
	}
	if req.NextDayOverrideID != "" {
		prog.NextDayOverrideID = req.NextDayOverrideID
		prog.OverrideSetAt = time.Now().UTC().Format(time.RFC3339)
	}
	prog.UserID = userID
	prog.IsActive = true

	if err := s.repo.SaveWorkoutProgram(ctx, &prog); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"error": err.Error()})
		return
	}

	// Ensure days are sorted cleanly
	sort.Slice(prog.Days, func(i, j int) bool { return prog.Days[i].Position < prog.Days[j].Position })
	writeJSON(w, http.StatusOK, map[string]any{"program": prog})
}

func (s *Server) handleDeleteWorkout(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID := auth.UserIDFromContext(ctx)
	id := strings.TrimSpace(chi.URLParam(r, "id"))
	if id == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": "workout id required"})
		return
	}
	if err := s.repo.DeleteWorkout(ctx, userID, id); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"deleted": id})
}
