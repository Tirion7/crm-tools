-- NeighborLink schema — paste into Supabase SQL editor and run

-- ───────────────────────────────────────────
-- Core tables
-- ───────────────────────────────────────────

CREATE TABLE buildings (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  name       TEXT        NOT NULL,
  address    TEXT        NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE users (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  telegram_id BIGINT      UNIQUE NOT NULL,
  full_name   TEXT        NOT NULL,
  building_id UUID        REFERENCES buildings(id),
  trust_score INTEGER     DEFAULT 100,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE trips (
  id               UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_id      UUID        NOT NULL REFERENCES users(id),
  destination_type TEXT        NOT NULL,
  eta_minutes      INTEGER     NOT NULL,
  max_load         NUMERIC(5,2),                          -- kg, optional
  status           TEXT        DEFAULT 'active'
                               CHECK (status IN ('active','completed','cancelled')),
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE orders (
  id            UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  requester_id  UUID        NOT NULL REFERENCES users(id),
  title         TEXT        NOT NULL,
  reward_amount NUMERIC(10,2) DEFAULT 0,
  status        TEXT        DEFAULT 'open'
                            CHECK (status IN ('open','matched','completed','cancelled')),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE matches (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  trip_id    UUID        NOT NULL REFERENCES trips(id),
  order_id   UUID        NOT NULL REFERENCES orders(id),
  status     TEXT        DEFAULT 'pending'
                         CHECK (status IN ('pending','accepted','completed','cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (trip_id, order_id)
);

-- ───────────────────────────────────────────
-- Indexes
-- ───────────────────────────────────────────

CREATE INDEX idx_users_building   ON users(building_id);
CREATE INDEX idx_orders_requester ON orders(requester_id);
CREATE INDEX idx_orders_status    ON orders(status);
CREATE INDEX idx_trips_provider   ON trips(provider_id);
CREATE INDEX idx_matches_trip     ON matches(trip_id);
CREATE INDEX idx_matches_order    ON matches(order_id);

-- ───────────────────────────────────────────
-- Row Level Security (permissive for MVP — tighten before production)
-- ───────────────────────────────────────────

ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users     ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips     ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders    ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches   ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_all" ON buildings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON users     FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON trips     FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON orders    FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON matches   FOR ALL USING (true) WITH CHECK (true);

-- ───────────────────────────────────────────
-- Seed: one demo building (optional)
-- ───────────────────────────────────────────

INSERT INTO buildings (name, address) VALUES
  ('Demo Tower', '1 Main Street, Apt Complex');
