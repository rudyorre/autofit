package sqlite

import (
	"context"
	"path/filepath"
	"testing"

	"github.com/rudyorre/autofit/internal/store"
)

func TestSchemaMigrationsAndOnlineVacuumBackup(t *testing.T) {
	ctx := context.Background()
	tmpDir := t.TempDir()
	dbFile := filepath.Join(tmpDir, "autofit.db")

	st, err := Open(dbFile)
	if err != nil {
		t.Fatalf("open sqlite: %v", err)
	}
	defer st.Close()

	if err := st.EnsureSeedCatalog(ctx, store.DefaultUserID); err != nil {
		t.Fatalf("seed catalog: %v", err)
	}

	var migCnt int
	if err := st.db.QueryRow(`SELECT COUNT(1) FROM schema_migrations WHERE version IN ('001_init.sql', '002_phases_pillars_flags.sql', '003_programs_and_sessions.sql')`).Scan(&migCnt); err != nil || migCnt != 3 {
		t.Fatalf("expected 001, 002, 003 recorded in schema_migrations, got cnt=%d err=%v", migCnt, err)
	}

	// Verify online VACUUM INTO creates an independent valid SQLite snapshot
	snapFile := filepath.Join(tmpDir, "snapshot.db")
	if err := st.BackupVacuumInto(ctx, snapFile); err != nil {
		t.Fatalf("BackupVacuumInto failed: %v", err)
	}

	snapStore, err := Open(snapFile)
	if err != nil {
		t.Fatalf("open snapshot db: %v", err)
	}
	defer snapStore.Close()

	exs, err := snapStore.ListExercises(ctx, store.DefaultUserID)
	if err != nil || len(exs) < 40 {
		t.Fatalf("expected seeded exercises preserved in snapshot, got %d (err=%v)", len(exs), err)
	}
}

func TestCreateExerciseAndOptionalSplit(t *testing.T) {
	ctx := context.Background()
	st, err := Open(":memory:")
	if err != nil {
		t.Fatalf("open sqlite: %v", err)
	}
	defer st.Close()
	if err := st.EnsureSeedCatalog(ctx, store.DefaultUserID); err != nil {
		t.Fatalf("seed catalog: %v", err)
	}

	created, err := st.CreateExercise(ctx, &store.Exercise{
		UserID:           store.DefaultUserID,
		Name:             "Bulgarian Split Squat",
		PrimaryMuscle:    "quadriceps",
		DefaultEquipment: "dumbbell_pair",
		DefaultSets:      3,
		DefaultReps:      10,
	}, "legs-shoulders")
	if err != nil {
		t.Fatalf("CreateExercise failed: %v", err)
	}
	if created.Slug != "bulgarian-split-squat" || created.LoadMode != "per_hand" {
		t.Fatalf("unexpected created exercise: %+v", created)
	}

	fetched, err := st.GetExerciseBySlug(ctx, store.DefaultUserID, "bulgarian-split-squat")
	if err != nil || fetched == nil || fetched.Name != "Bulgarian Split Squat" {
		t.Fatalf("expected newly created exercise in DB, got %+v err=%v", fetched, err)
	}

	splits, err := st.ListSplitTemplates(ctx, store.DefaultUserID)
	if err != nil {
		t.Fatalf("ListSplitTemplates: %v", err)
	}
	foundInSplit := false
	for _, sp := range splits {
		if sp.Slug == "legs-shoulders" {
			for _, it := range sp.Items {
				if it.ExerciseSlug == "bulgarian-split-squat" {
					foundInSplit = true
				}
			}
		}
	}
	if !foundInSplit {
		t.Fatalf("expected newly created exercise attached to legs-shoulders split")
	}
}

func TestWorkoutProgramAndSessionCRUD(t *testing.T) {
	ctx := context.Background()
	st, err := Open(":memory:")
	if err != nil {
		t.Fatalf("open sqlite: %v", err)
	}
	defer st.Close()
	if err := st.EnsureSeedCatalog(ctx, store.DefaultUserID); err != nil {
		t.Fatalf("seed catalog: %v", err)
	}

	// Default program is PPL (Legs & Shoulders) with weekly floor = 3
	defProg, err := st.GetActiveWorkoutProgram(ctx, store.DefaultUserID)
	if err != nil || defProg == nil || defProg.PresetKey != "ppl_legs_shoulders" || defProg.WeeklyLiftTarget != 3 || len(defProg.Days) != 3 {
		t.Fatalf("unexpected default program: %+v err=%v", defProg, err)
	}

	// Save customized program with soft weekday rhythm tags
	defProg.WeeklyLiftTarget = 3
	defProg.WeekdayRhythm = map[string]string{"mon": "active", "tue": "active", "wed": "lift", "fri": "lift", "sun": "lift"}
	if err := st.SaveWorkoutProgram(ctx, defProg); err != nil {
		t.Fatalf("SaveWorkoutProgram: %v", err)
	}
	loaded, err := st.GetActiveWorkoutProgram(ctx, store.DefaultUserID)
	if err != nil || loaded.WeekdayRhythm["wed"] != "lift" || loaded.WeekdayRhythm["mon"] != "active" || len(loaded.Days) != 3 {
		t.Fatalf("unexpected loaded program: %+v err=%v", loaded, err)
	}

	// Implicit daily workout upsert, lookup by date, and delete
	bench, _ := st.GetExerciseBySlug(ctx, store.DefaultUserID, "bench-press")
	wk := &store.Workout{
		ID:           "wk-day-test",
		UserID:       store.DefaultUserID,
		LocalDate:    "2026-11-29",
		ProgramDayID: loaded.Days[0].ID,
		Status:       "in_progress",
		Title:        "Push",
		Sets: []store.WorkoutSet{
			{ExerciseID: bench.ID, SetIndex: 1, Equipment: "olympic_bar", TareLb: 45, LoadMode: "plates_per_side", TotalWeightLb: 145, Reps: 10},
		},
	}
	if err := st.UpsertWorkout(ctx, wk); err != nil {
		t.Fatalf("UpsertWorkout: %v", err)
	}
	found, err := st.GetWorkoutByDate(ctx, store.DefaultUserID, "2026-11-29")
	if err != nil || found == nil || found.ID != "wk-day-test" || found.ProgramDayID != loaded.Days[0].ID || len(found.Sets) != 1 {
		t.Fatalf("unexpected GetWorkoutByDate: %+v err=%v", found, err)
	}
	if err := st.DeleteWorkout(ctx, store.DefaultUserID, "wk-day-test"); err != nil {
		t.Fatalf("DeleteWorkout: %v", err)
	}
	afterDel, _ := st.GetWorkoutByDate(ctx, store.DefaultUserID, "2026-11-29")
	if afterDel != nil {
		t.Fatalf("expected workout deleted, still found %+v", afterDel)
	}
}
