CREATE TABLE IF NOT EXISTS green_route.route (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES green_route.account (id),
    name       text NOT NULL,
    geometry   geometry(LineString, 4326) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT (timezone('UTC', now())),
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT (timezone('UTC', now())),
    deleted_at TIMESTAMP WITHOUT TIME ZONE NULL
    );

CREATE INDEX IF NOT EXISTS idx_route_geometry ON green_route.route USING GIST (geometry);