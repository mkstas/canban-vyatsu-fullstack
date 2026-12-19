#!/bin/bash
set -e

printenv | grep -E "^(APP_ENV|APP_KEY)" > /etc/environment
cron &

if [ $# -eq 0 ]; then
    exec docker-php-entrypoint php-fpm
else
    exec docker-php-entrypoint "$@"
fi
