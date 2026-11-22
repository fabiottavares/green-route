CREATE TABLE IF NOT EXISTS green_route.weekday (
    id   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE CHECK (code = upper(code)),
    name text NOT NULL UNIQUE
);

INSERT INTO green_route.weekday (code, name) VALUES
('MONDAY',    'Monday'),
('TUESDAY',   'Tuesday'),
('WEDNESDAY', 'Wednesday'),
('THURSDAY',  'Thursday'),
('FRIDAY',    'Friday'),
('SATURDAY',  'Saturday'),
('SUNDAY',    'Sunday')
ON CONFLICT (code) DO NOTHING;