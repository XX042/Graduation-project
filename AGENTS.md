# Repository Guidelines

## Project Structure & Module Organization
`CTFd/` is the main Flask application package and contains auth, challenges, models, utils, themes, and bundled plugins. Keep core backend changes inside `CTFd/`, theme assets and templates under `CTFd/themes/`, and custom challenge/runtime integrations under `CTFd/plugins/`. Database migrations live in `migrations/`. Deployment and operations files sit at the repo root, including `Dockerfile`, `single.yml`, `docker-entrypoint.sh`, and `frp/`. Documentation source lives in `docs/docs/`; avoid editing `docs/node_modules/` or generated upload/log directories.

## Build, Test, and Development Commands
`pip install -r development.txt` installs runtime, test, and lint dependencies. `make serve` starts the Flask development server on `127.0.0.1:4000`. `python manage.py db upgrade` applies Alembic migrations before local verification. `make lint` runs `flake8`, `black --check`, and `prettier --check`. `make test` runs `pytest --cov=CTFd --disable-warnings -n auto` and `bandit`. For a full local stack, use `docker compose -f single.yml up --build` to start the app, MariaDB, Redis, and FRP services. For docs work, run `npm --prefix docs run docs:dev`.

## Coding Style & Naming Conventions
Use Black-compatible Python with 4-space indentation. Prefer `snake_case` for modules, functions, and variables, `PascalCase` for classes, and `UPPER_SNAKE_CASE` for constants. Follow the existing Flask app-factory and plugin registration patterns instead of adding one-off entry points. Theme and template edits should stay within the selected theme directory and remain Prettier-clean.

## Testing Guidelines
Add regression coverage for changes to auth, scoring, models, migrations, and plugin control flows. Place new tests under a top-level `tests/` package using `test_*.py` names so they are collected by `pytest`. Use focused fixtures and database-backed tests when behavior depends on ORM state or migrations. Run `make test` before opening a PR; manual admin UI checks are not enough.

## Commit & Pull Request Guidelines
The visible local history is too sparse to infer a strict commit convention; the only subject present is `first commit`. Use short imperative messages, optionally scoped, such as `plugins: fix frp port allocation`, and keep each commit single-purpose. PRs should summarize behavior changes, list schema or config updates, link related issues, and include screenshots for theme or admin UI changes. Call out edits to `single.yml`, `frp/*.ini`, or secret handling explicitly.

## Security & Configuration Tips
Do not commit `.ctfd_secret_key`, database credentials, FRP credentials, uploads, logs, or `.data/` runtime state. Prefer environment variables such as `DATABASE_URL`, `REDIS_URL`, and `SECRET_KEY` for local overrides. Review `docker-entrypoint.sh` carefully when changing startup, worker, or migration behavior.
