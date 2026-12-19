ifneq (,$(wildcard .env))
include .env
export
endif

.PHONY: init ps logs psql sh composer app-build app-up app-down app-clean \
	mon-up mon-up mon-down mon-ps mon-check mon-reload \
	pg-monitoring logs-up logs-down

COMPOSE     = docker compose
COMPOSE_MON = docker compose -f compose.yaml -f compose.monitoring.yaml
COMPOSE_LOG = $(COMPOSE_MON) -f compose.logging.yaml
COMPOSE_ALL = $(COMPOSE_LOG) --profile '*'

MAILPIT_URL    = http://127.0.0.1:$(or $(MAILPIT_PORT),8025)
GRAFANA_URL    = http://127.0.0.1:$(or $(GRAFANA_PORT),3000)
PROMETHEUS_URL = http://127.0.0.1:$(or $(PROMETHEUS_PORT),9090)

init:
	@if [ -f .env ]; then \
		echo ".env already exists, skip..."; \
	else \
		cp .env.example .env; \
		CURRENT_UID=$$(id -u); \
		CURRENT_GID=$$(id -g); \
		sed -i.bak "s/^UID=.*/UID=$$CURRENT_UID/" .env; \
		sed -i.bak "s/^GID=.*/GID=$$CURRENT_GID/" .env; \
		rm -f .env.bak; \
		echo ".env created (UID=$$CURRENT_UID, GID=$$CURRENT_GID)"; \
	fi

ps:
	@docker compose ps

logs:
	@docker compose logs -f

psql:
	@docker compose exec postgres psql -U $(POSTGRES_USER) -d $(POSTGRES_DB)

sh:
	@docker compose exec php sh

composer:
	@docker compose exec -u www-data php composer install

migrate:
	@docker compose exec -u www-data php php bin/migrate.php

key-generate:
	@docker compose exec php php bin/config.php key:generate

encrypt:
	@docker compose exec php php bin/config.php encrypt "$(VALUE)"

decrypt:
	@docker compose exec php php bin/config.php decrypt "$(VALUE)"

app-build:
	@docker compose build

app-up:
	@docker compose up -d

app-down:
	@docker compose down

app-clean:
	@docker compose down -v

mon-up:
	$(COMPOSE_MON) up -d

mon-down:
	$(COMPOSE_ALL) rm -sf $$($(COMPOSE_ALL) config --services | grep -vxF "$$($(COMPOSE) config --services)")
	$(COMPOSE) up -d

mon-ps:
	$(COMPOSE_MON) --profile '*' ps

mon-check:
	$(COMPOSE_MON) run --rm --no-deps --entrypoint promtool prometheus check config /etc/prometheus/prometheus.yml
	$(COMPOSE_MON) run --rm --no-deps --entrypoint promtool prometheus check rules /etc/prometheus/rules/alerts.yml
	$(COMPOSE_MON) run --rm --no-deps blackbox-exporter --config.file=/etc/blackbox_exporter/blackbox.yml --config.check
	$(COMPOSE_MON) run --rm --no-deps --entrypoint amtool alertmanager check-config /etc/alertmanager/alertmanager.yml

mon-reload:
	curl -fsS -X POST http://127.0.0.1:$(or $(PROMETHEUS_PORT),9090)/-/reload && echo "Prometheus: конфиг и правила перечитаны"
	curl -fsS -X POST http://127.0.0.1:$(or $(ALERTMANAGER_PORT),9093)/-/reload && echo "Alertmanager: конфиг перечитан"

pg-monitoring:
	$(COMPOSE) restart postgres
	$(COMPOSE) up -d --wait postgres
	$(COMPOSE) exec postgres sh /docker-entrypoint-initdb.d/monitoring.sh
	@echo "Готово: пользователь экспортера и pg_stat_statements на месте"

logs-up:
	$(COMPOSE_LOG) up -d --wait --wait-timeout 300 $$($(COMPOSE_LOG) config --services | grep -vx graylog-init)
	$(COMPOSE_LOG) up graylog-init --exit-code-from graylog-init 2>&1 | grep 'graylog-init-1' || true
	@echo "Graylog: http://127.0.0.1:$(or $(GRAYLOG_PORT),9000)/ (admin / пароль из .env)"

logs-down:
	$(COMPOSE_LOG) rm -sf $$($(COMPOSE_LOG) config --services | grep -vxF "$$($(COMPOSE_MON) config --services)")
	$(COMPOSE_MON) up -d
