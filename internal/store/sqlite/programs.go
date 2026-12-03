package sqlite

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"github.com/rudyorre/autofit/internal/store"
)

func (s *Store) GetActiveWorkoutProgram(ctx context.Context, userID string) (*store.WorkoutProgram, error) {
	userID = normalizeUser(userID)
	var p store.WorkoutProgram
	var rhythmJSON, createdStr, updatedStr string
	var isAct int
	err := s.db.QueryRowContext(ctx, `
		SELECT id, user_id, name, preset_key, weekly_lift_target, weekday_rhythm_json,
		       next_day_override_id, override_set_at, is_active, created_at, updated_at
		FROM workout_programs
		WHERE user_id = ? AND is_active = 1
		ORDER BY updated_at DESC
		LIMIT 1
	`, userID).Scan(
		&p.ID, &p.UserID, &p.Name, &p.PresetKey, &p.WeeklyLiftTarget, &rhythmJSON,
		&p.NextDayOverrideID, &p.OverrideSetAt, &isAct, &createdStr, &updatedStr,
	)
	if err == sql.ErrNoRows {
		return store.DefaultWorkoutProgram(userID), nil
	}
	if err != nil {
		return nil, err
	}
	p.IsActive = isAct == 1
	p.WeekdayRhythm = map[string]string{}
	if strings.TrimSpace(rhythmJSON) != "" && rhythmJSON != "{}" {
		_ = json.Unmarshal([]byte(rhythmJSON), &p.WeekdayRhythm)
	}
	if p.WeeklyLiftTarget <= 0 {
		p.WeeklyLiftTarget = 3
	}
	p.CreatedAt, _ = time.Parse(time.RFC3339, createdStr)
	p.UpdatedAt, _ = time.Parse(time.RFC3339, updatedStr)

	days, err := s.loadProgramDays(ctx, userID, p.ID)
	if err != nil {
		return nil, err
	}
	p.Days = days
	return &p, nil
}

func (s *Store) ListWorkoutPrograms(ctx context.Context, userID string) ([]store.WorkoutProgram, error) {
	userID = normalizeUser(userID)
	rows, err := s.db.QueryContext(ctx, `
		SELECT id, user_id, name, preset_key, weekly_lift_target, weekday_rhythm_json,
		       next_day_override_id, override_set_at, is_active, created_at, updated_at
		FROM workout_programs
		WHERE user_id = ?
		ORDER BY is_active DESC, updated_at DESC
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var out []store.WorkoutProgram
	for rows.Next() {
		var p store.WorkoutProgram
		var rhythmJSON, createdStr, updatedStr string
		var isAct int
		if err := rows.Scan(
			&p.ID, &p.UserID, &p.Name, &p.PresetKey, &p.WeeklyLiftTarget, &rhythmJSON,
			&p.NextDayOverrideID, &p.OverrideSetAt, &isAct, &createdStr, &updatedStr,
		); err != nil {
			return nil, err
		}
		p.IsActive = isAct == 1
		p.WeekdayRhythm = map[string]string{}
		if strings.TrimSpace(rhythmJSON) != "" && rhythmJSON != "{}" {
			_ = json.Unmarshal([]byte(rhythmJSON), &p.WeekdayRhythm)
		}
		if p.WeeklyLiftTarget <= 0 {
			p.WeeklyLiftTarget = 3
		}
		p.CreatedAt, _ = time.Parse(time.RFC3339, createdStr)
		p.UpdatedAt, _ = time.Parse(time.RFC3339, updatedStr)
		out = append(out, p)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	for i := range out {
		days, err := s.loadProgramDays(ctx, userID, out[i].ID)
		if err != nil {
			return nil, err
		}
		out[i].Days = days
	}
	return out, nil
}

func (s *Store) loadProgramDays(ctx context.Context, userID, programID string) ([]store.ProgramDay, error) {
	exs, _ := s.ListExercises(ctx, userID)
	exByID := make(map[string]store.Exercise, len(exs))
	for _, ex := range exs {
		exByID[ex.ID] = ex
	}

	rows, err := s.db.QueryContext(ctx, `
		SELECT id, program_id, position, name, target_muscles_json
		FROM program_days
		WHERE program_id = ?
		ORDER BY position ASC
	`, programID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var days []store.ProgramDay
	for rows.Next() {
		var d store.ProgramDay
		var muscJSON string
		if err := rows.Scan(&d.ID, &d.ProgramID, &d.Position, &d.Name, &muscJSON); err != nil {
			return nil, err
		}
		d.TargetMuscles = []string{}
		_ = json.Unmarshal([]byte(muscJSON), &d.TargetMuscles)
		days = append(days, d)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	for i := range days {
		iRows, err := s.db.QueryContext(ctx, `
			SELECT id, day_id, position, exercise_id, target_sets, target_reps
			FROM program_day_items
			WHERE day_id = ?
			ORDER BY position ASC
		`, days[i].ID)
		if err != nil {
			return nil, err
		}
		for iRows.Next() {
			var it store.ProgramDayItem
			if err := iRows.Scan(&it.ID, &it.DayID, &it.Position, &it.ExerciseID, &it.TargetSets, &it.TargetReps); err != nil {
				_ = iRows.Close()
				return nil, err
			}
			if ex, ok := exByID[it.ExerciseID]; ok {
				it.ExerciseSlug = ex.Slug
				it.ExerciseName = ex.Name
			}
			days[i].Items = append(days[i].Items, it)
		}
		_ = iRows.Close()
	}
	return days, nil
}

func (s *Store) SaveWorkoutProgram(ctx context.Context, p *store.WorkoutProgram) error {
	p.UserID = normalizeUser(p.UserID)
	if strings.TrimSpace(p.ID) == "" {
		p.ID = "prog-" + NewID()
	}
	if strings.TrimSpace(p.Name) == "" {
		p.Name = "Custom Split"
	}
	if strings.TrimSpace(p.PresetKey) == "" {
		p.PresetKey = "custom"
	}
	if p.WeeklyLiftTarget < 1 || p.WeeklyLiftTarget > 7 {
		p.WeeklyLiftTarget = 3
	}
	if p.WeekdayRhythm == nil {
		p.WeekdayRhythm = map[string]string{}
	}
	now := time.Now().UTC()
	if p.CreatedAt.IsZero() {
		p.CreatedAt = now
	}
	p.UpdatedAt = now

	rhythmBytes, _ := json.Marshal(p.WeekdayRhythm)

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	if p.IsActive {
		if _, err := tx.ExecContext(ctx, `UPDATE workout_programs SET is_active = 0 WHERE user_id = ? AND id != ?`, p.UserID, p.ID); err != nil {
			return err
		}
	}
	isAct := 0
	if p.IsActive {
		isAct = 1
	}

	_, err = tx.ExecContext(ctx, `
		INSERT INTO workout_programs (
			id, user_id, name, preset_key, weekly_lift_target, weekday_rhythm_json,
			next_day_override_id, override_set_at, is_active, created_at, updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(id) DO UPDATE SET
			name = excluded.name,
			preset_key = excluded.preset_key,
			weekly_lift_target = excluded.weekly_lift_target,
			weekday_rhythm_json = excluded.weekday_rhythm_json,
			next_day_override_id = excluded.next_day_override_id,
			override_set_at = excluded.override_set_at,
			is_active = excluded.is_active,
			updated_at = excluded.updated_at
	`, p.ID, p.UserID, p.Name, p.PresetKey, p.WeeklyLiftTarget, string(rhythmBytes),
		p.NextDayOverrideID, p.OverrideSetAt, isAct, p.CreatedAt.Format(time.RFC3339), p.UpdatedAt.Format(time.RFC3339))
	if err != nil {
		return fmt.Errorf("upsert workout_program: %w", err)
	}

	// Replace days & pinned items cleanly inside the transaction
	if _, err := tx.ExecContext(ctx, `DELETE FROM program_days WHERE program_id = ?`, p.ID); err != nil {
		return err
	}
	for i := range p.Days {
		d := &p.Days[i]
		if strings.TrimSpace(d.ID) == "" {
			d.ID = "day-" + NewID()
		}
		d.ProgramID = p.ID
		d.Position = i + 1
		if strings.TrimSpace(d.Name) == "" {
			d.Name = fmt.Sprintf("Day %d", i+1)
		}
		if d.TargetMuscles == nil {
			d.TargetMuscles = []string{}
		}
		muscBytes, _ := json.Marshal(d.TargetMuscles)
		if _, err := tx.ExecContext(ctx, `
			INSERT INTO program_days (id, user_id, program_id, position, name, target_muscles_json)
			VALUES (?, ?, ?, ?, ?, ?)
		`, d.ID, p.UserID, p.ID, d.Position, d.Name, string(muscBytes)); err != nil {
			return fmt.Errorf("insert program_day: %w", err)
		}

		for j := range d.Items {
			it := &d.Items[j]
			if strings.TrimSpace(it.ExerciseID) == "" {
				continue
			}
			if strings.TrimSpace(it.ID) == "" {
				it.ID = "pdi-" + NewID()
			}
			it.DayID = d.ID
			it.Position = j + 1
			if it.TargetSets <= 0 {
				it.TargetSets = 4
			}
			if it.TargetReps <= 0 {
				it.TargetReps = 10
			}
			if _, err := tx.ExecContext(ctx, `
				INSERT INTO program_day_items (id, user_id, day_id, position, exercise_id, target_sets, target_reps)
				VALUES (?, ?, ?, ?, ?, ?, ?)
			`, it.ID, p.UserID, d.ID, it.Position, it.ExerciseID, it.TargetSets, it.TargetReps); err != nil {
				return fmt.Errorf("insert program_day_item: %w", err)
			}
		}
	}

	return tx.Commit()
}

func (s *Store) GetWorkoutByDate(ctx context.Context, userID, localDate string) (*store.Workout, error) {
	userID = normalizeUser(userID)
	var w store.Workout
	var ts string
	err := s.db.QueryRowContext(ctx, `
		SELECT id, user_id, started_at, local_date, split_id, program_day_id, status, ended_at,
		       title, source, external_id, notes, google_health_datapoint_id
		FROM workouts
		WHERE user_id = ? AND local_date = ?
		ORDER BY started_at DESC
		LIMIT 1
	`, userID, localDate).Scan(
		&w.ID, &w.UserID, &ts, &w.LocalDate, &w.SplitID, &w.ProgramDayID, &w.Status, &w.EndedAt,
		&w.Title, &w.Source, &w.ExternalID, &w.Notes, &w.GoogleHealthDatapointID,
	)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	w.StartedAt, _ = time.Parse(time.RFC3339, ts)

	sRows, err := s.db.QueryContext(ctx, `
		SELECT ws.id, ws.user_id, ws.workout_id, ws.exercise_id, e.slug, e.name,
		       ws.set_index, ws.equipment, ws.tare_lb, ws.load_mode,
		       ws.per_side_or_hand_lb, ws.total_weight_lb, ws.reps, ws.rpe, ws.is_warmup, ws.e1rm_lb, ws.raw_formula
		FROM workout_sets ws
		JOIN exercises e ON e.id = ws.exercise_id
		WHERE ws.workout_id = ?
		ORDER BY ws.set_index ASC
	`, w.ID)
	if err != nil {
		return nil, err
	}
	defer sRows.Close()
	for sRows.Next() {
		var st store.WorkoutSet
		var warmupInt int
		if err := sRows.Scan(
			&st.ID, &st.UserID, &st.WorkoutID, &st.ExerciseID, &st.ExerciseSlug, &st.ExerciseName,
			&st.SetIndex, &st.Equipment, &st.TareLb, &st.LoadMode,
			&st.PerSideOrHandLb, &st.TotalWeightLb, &st.Reps, &st.RPE, &warmupInt, &st.E1RMLb, &st.RawFormula,
		); err != nil {
			return nil, err
		}
		st.IsWarmup = warmupInt == 1
		w.Sets = append(w.Sets, st)
	}
	return &w, sRows.Err()
}

func (s *Store) DeleteWorkout(ctx context.Context, userID, workoutID string) error {
	userID = normalizeUser(userID)
	_, err := s.db.ExecContext(ctx, `DELETE FROM workouts WHERE user_id = ? AND id = ?`, userID, workoutID)
	return err
}
