-- Phase 5: physical drone fleet and mission operations.

CREATE TABLE drone_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id TEXT NOT NULL REFERENCES drones(id),
  serial_number TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'offline'
    CHECK (status IN ('available', 'charging', 'in_mission', 'maintenance', 'offline')),
  battery_pct DOUBLE PRECISION NOT NULL DEFAULT 0
    CHECK (battery_pct >= 0 AND battery_pct <= 100),
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  last_seen_at TIMESTAMPTZ,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX drone_units_status_idx ON drone_units(status);
CREATE INDEX drone_units_assigned_to_idx ON drone_units(assigned_to);

-- Extend missions with operational tracking.
ALTER TABLE missions
  ADD COLUMN status TEXT NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'queued', 'active', 'completed', 'aborted', 'failed'));

ALTER TABLE missions
  ADD COLUMN progress_pct DOUBLE PRECISION NOT NULL DEFAULT 0
    CHECK (progress_pct >= 0 AND progress_pct <= 100);

ALTER TABLE missions
  ADD COLUMN drone_unit_id UUID REFERENCES drone_units(id) ON DELETE SET NULL;

ALTER TABLE missions
  ADD COLUMN started_at TIMESTAMPTZ;

ALTER TABLE missions
  ADD COLUMN completed_at TIMESTAMPTZ;

CREATE INDEX missions_status_idx ON missions(status);
CREATE INDEX missions_drone_unit_id_idx ON missions(drone_unit_id);

ALTER TABLE drone_units ENABLE ROW LEVEL SECURITY;
