lint:
	flake8 --ignore=E402,E501,E712,W503,E203 --exclude=CTF/uploads CTF/ tests/
	black --check --exclude=CTF/uploads CTF/**/*.py tests/**/*.py
	prettier --check 'CTF/themes/**/*'

test:
	pytest --cov=CTF --disable-warnings -n auto
	bandit -r CTF -x CTF/uploads

serve:
	python serve.py

shell:
	python manage.py shell
