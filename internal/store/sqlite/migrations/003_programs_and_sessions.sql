-- Autofit v0.3 Additive Schema Migration:
-- Customizable Workout Programs (Rotating Split Queue with Muscle-Anchored Days),
-- Weekly Lift Floor & Optional Soft Weekday Rhythm Tags, and Unified Workout Sessions.

CREATE TABLE IF NOT EXISTS workout_programs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    preset_key TEXT NOT NULL DEFAULT 'custom',
    weekly_lift_target INTEGER NOT NULL DEFAULT 3,
    weekday_rhythm_json TEXT NOT NULL DEFAULT '{}',
    next_day_override_id TEXT NOT NULL DEFAULT '',
    override_set_at TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_workout_programs_user ON workout_programs(user_id, is_active, updated_at DESC);

CREATE TABLE IF NOT EXISTS program_days (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    program_id TEXT NOT NULL REFERENCES workout_programs(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    name TEXT NOT NULL,
    target_muscles_json TEXT NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS idx_program_days_prog ON program_days(program_id, position ASC);

CREATE TABLE IF NOT EXISTS program_day_items (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    day_id TEXT NOT NULL REFERENCES program_days(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    target_sets INTEGER NOT NULL DEFAULT 4,
    target_reps INTEGER NOT NULL DEFAULT 10
);
CREATE INDEX IF NOT EXISTS idx_program_day_items_day ON program_day_items(day_id, position ASC);

ALTER TABLE workouts ADD COLUMN program_day_id TEXT NOT NULL DEFAULT '';
ALTER TABLE workouts ADD COLUMN status TEXT NOT NULL DEFAULT 'completed';
ALTER TABLE workouts ADD COLUMN ended_at TEXT NOT NULL DEFAULT '';
