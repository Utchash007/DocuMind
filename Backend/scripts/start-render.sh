#!/usr/bin/env bash
# Render free-plan entry point for the DocuMind backend.
#
# Render's free plan includes web services only -- background workers and cron
# jobs require a paid instance. This script therefore runs the FastAPI API and
# the durable PDF worker inside the same free web service. PostgreSQL is still
# the queue, so a restart or free-tier spin-down only delays processing; jobs
# are reclaimed through lease expiry and reconciliation.
#
# Render Web Service settings:
#   Root Directory:  Backend
#   Build Command:   pip install -r requirements.txt
#   Start Command:   bash scripts/start-render.sh
#   Health Check:    /health
#
# Set DOCUMIND_RUN_MIGRATIONS_ON_START=1 to apply `alembic upgrade head` on
# boot. Free instances have no pre-deploy command or shell, so this is the
# one-step alternative to running Alembic from your machine. It is safe for a
# single instance; disable it if several instances start at the same time.
#
# The worker exits the whole service when it crashes so Render restarts both
# processes together instead of leaving uploads queued behind a dead worker.

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

: "${PORT:=8000}"
export PORT
export PYTHONUNBUFFERED="${PYTHONUNBUFFERED:-1}"

# Free instances have roughly 512 MB and less than one CPU. One in-flight PDF
# at a time keeps Chroma, PDF parsing, and the API inside that budget.
export DOCUMIND_WORKER_CONCURRENCY="${DOCUMIND_WORKER_CONCURRENCY:-1}"
export DOCUMIND_WORKER_POLL_INTERVAL_SECONDS="${DOCUMIND_WORKER_POLL_INTERVAL_SECONDS:-2}"

if [[ "${DOCUMIND_RUN_MIGRATIONS_ON_START:-0}" == "1" ]]; then
  echo "start-render: applying database migrations" >&2
  python -m alembic upgrade head
fi

api_pid=""
worker_pid=""

shutdown() {
  # Do not recurse when the EXIT trap fires after a handled signal.
  trap - TERM INT EXIT
  if [[ -n "$worker_pid" ]]; then
    kill -TERM "$worker_pid" 2>/dev/null || true
  fi
  if [[ -n "$api_pid" ]]; then
    kill -TERM "$api_pid" 2>/dev/null || true
  fi
  wait 2>/dev/null || true
}
trap shutdown TERM INT EXIT

echo "start-render: starting PDF worker and API on port ${PORT}" >&2
python -m app.workers.pdf_worker &
worker_pid=$!

python -m uvicorn app.main:app --host 0.0.0.0 --port "${PORT}" &
api_pid=$!

# Wait for whichever process exits first. set -e would otherwise abort before
# the status is captured.
set +e
wait -n "$api_pid" "$worker_pid"
status=$?
set -e

echo "start-render: a process exited (status ${status}); stopping the service" >&2
exit "$status"
