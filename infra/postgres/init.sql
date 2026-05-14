CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- კლიენტები
CREATE TABLE clients (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(255) NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  status      VARCHAR(50)  NOT NULL DEFAULT 'active',
  total_spent NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- სეგმენტები
CREATE TABLE segments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  type        VARCHAR(20)  NOT NULL DEFAULT 'dynamic', -- dynamic | static
  is_frozen   BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- სეგმენტის ფილტრის წესები (JSON სახით ვინახავთ მოქნილობისთვის)
-- rule_type: transaction_days | min_spent | no_activity_days | in_segment
-- operator: gt | lt | gte | lte | eq
-- value: number | segment_id
CREATE TABLE segment_rules (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  segment_id  UUID         NOT NULL REFERENCES segments(id) ON DELETE CASCADE,
  rule_type   VARCHAR(50)  NOT NULL,
  operator    VARCHAR(10),
  value       JSONB        NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- სეგმენტის წევრობის snapshot (ბოლო გათვლილი მდგომარეობა)
CREATE TABLE segment_snapshots (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  segment_id  UUID         NOT NULL REFERENCES segments(id) ON DELETE CASCADE,
  client_id   UUID         NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  added_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE(segment_id, client_id)
);

-- delta ლოგი — ვინ დაემატა / გამოაკლდა და როდის
CREATE TABLE delta_log (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  segment_id  UUID         NOT NULL REFERENCES segments(id) ON DELETE CASCADE,
  client_id   UUID         NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  change_type VARCHAR(10)  NOT NULL, -- added | removed
  occurred_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  metadata    JSONB
);

-- ტრანზაქციები (სიმულაციისთვის)
CREATE TABLE transactions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id   UUID         NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  amount      NUMERIC(12,2) NOT NULL,
  occurred_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ინდექსები
CREATE INDEX idx_segment_snapshots_segment ON segment_snapshots(segment_id);
CREATE INDEX idx_segment_snapshots_client  ON segment_snapshots(client_id);
CREATE INDEX idx_delta_log_segment         ON delta_log(segment_id, occurred_at DESC);
CREATE INDEX idx_delta_log_client          ON delta_log(client_id);
CREATE INDEX idx_transactions_client_date  ON transactions(client_id, occurred_at DESC);
CREATE INDEX idx_segment_rules_segment     ON segment_rules(segment_id);
