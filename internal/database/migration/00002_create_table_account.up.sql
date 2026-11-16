CREATE TABLE IF NOT EXISTS green_route.account (
    id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name                    text NOT NULL,
    email                   text NOT NULL UNIQUE,
    password_hash           text NOT NULL,
    password_reset_key_hash text NULL,
    created_at              TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT (timezone('UTC', now())),
    updated_at              TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT (timezone('UTC', now())),
    deleted_at              TIMESTAMP WITHOUT TIME ZONE NULL,
    password_reset_at       TIMESTAMP WITHOUT TIME ZONE NULL
);