set -e

EXPORTER_USER="${POSTGRES_EXPORTER_USER:-postgres_exporter}"
EXPORTER_PASSWORD="${POSTGRES_EXPORTER_PASSWORD:-exporter_dev_password}"

psql -v ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" \
    -v exporter_user="$EXPORTER_USER" \
    -v exporter_password="$EXPORTER_PASSWORD" <<'EOSQL'
SET pg_stat_statements.track_utility = off;

SELECT format('CREATE ROLE %I LOGIN', :'exporter_user')
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'exporter_user')
\gexec

ALTER ROLE :"exporter_user" WITH LOGIN PASSWORD :'exporter_password';

GRANT pg_monitor TO :"exporter_user";

CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
EOSQL
