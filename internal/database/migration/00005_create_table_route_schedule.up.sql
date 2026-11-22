CREATE TABLE IF NOT EXISTS green_route.route_schedule (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    route_id   uuid NOT NULL REFERENCES green_route.route (id),
    weekday_id uuid NOT NULL REFERENCES green_route.weekday (id),
    start_at   varchar(5) NOT NULL,
    end_at     varchar(5) NOT NULL,
    CONSTRAINT route_schedule_start_at_format_check CHECK (start_at ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
    CONSTRAINT route_schedule_end_at_format_check CHECK (end_at ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
);

CREATE INDEX IF NOT EXISTS idx_route_schedule_route_id ON green_route.route_schedule (route_id);
CREATE INDEX IF NOT EXISTS idx_route_schedule_weekday_id ON green_route.route_schedule (weekday_id);