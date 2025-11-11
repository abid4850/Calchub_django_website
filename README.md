<!--
	CalcHub - README
	Complete developer-focused README with setup, testing and deployment notes.
-->

# CalcHub

CalcHub is a small Django-based web project that provides multiple calculator tools (age, BMI, loan/EMI, percentage, scientific calculator, unit converter) and a simple history feature.

This README covers local setup (Windows / PowerShell), development notes, static files, SEO assets (favicon / sitemap / robots), and quick deployment guidance.

## Quick start (Windows / PowerShell)

1. Create and activate a virtual environment (recommended):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
``` 

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. Apply database migrations:

```powershell
python manage.py migrate
```

4. Create a superuser (optional, for admin access):

```powershell
python manage.py createsuperuser
```

5. Run the development server:

```powershell
python manage.py runserver
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser.

## Project structure (high level)

- `calchub/` — Django project settings and URL routing
- `calculators/` — main app: views, templates, static assets
- `db.sqlite3` — default SQLite database (used for development)
- `requirements.txt` — Python dependencies

## Static assets & SEO files

- Development: static files are served by Django's staticfiles app. Place images, CSS, JS under `calculators/static/` and templates under `calculators/templates/`.
- Favicons: place your production favicons in `calculators/static/calculators/images/` and update links in `base.html` if needed.
- robots.txt and sitemap.xml: the project includes template routes that serve these at `/robots.txt` and `/sitemap.xml`. For production, you can either keep template-based routes or serve the static files directly from your web server.

Example recommended production layout (served by your webserver):

- `/static/` -> static files (collected via `collectstatic`)
- `/robots.txt` -> static robots file containing `Sitemap: https://yourdomain.com/sitemap.xml`
- `/sitemap.xml` -> either generated dynamically (Django sitemap framework) or a static sitemap file

To prepare static files for production:

```powershell
python manage.py collectstatic
```

Then configure your webserver (Nginx/Apache) to serve files from the `STATIC_ROOT` location.

## Development notes

- Navigation and footer styling were enhanced (animated underline and gradient hover on nav links; social icons with gradient circles in footer).
- Session-based history for calculator operations is stored in `request.session['calculations']`.
- The base template includes SEO meta tags (Open Graph, Twitter), JSON-LD WebSite schema, and canonical tags.

## Running tests

If you add tests, run them with:

```powershell
python manage.py test
```

## Recommended dependencies (see `requirements.txt`)

The repository ships a `requirements.txt` with pinned versions. The file was generated to match a modern, supported Django release and common utilities.

## Deployment checklist

1. Set `DEBUG = False` in `calchub/settings.py`.
2. Add your domain(s) to `ALLOWED_HOSTS`.
3. Configure a production database (Postgres/MySQL) and update `DATABASES`.
4. Set up static file hosting: configure `STATIC_ROOT` and run `collectstatic`.
5. Configure HTTPS (TLS) via your web host or a reverse proxy (e.g., Nginx + Certbot).
6. Ensure environment variables (SECRET_KEY, DB credentials) are set securely.

## Troubleshooting

- If templates fail to load, verify `TEMPLATES['DIRS']` in `calchub/settings.py` includes `BASE_DIR / 'calculators/templates'`.
- If static files 404 in dev, confirm `STATICFILES_DIRS` includes `calculators/static` and that `DEBUG` is `True` during development.

## Contributing

Feel free to open issues or pull requests. Keep changes small and provide tests where feasible.

---
Maintainer: you (project owner)
Generated: 2025-10-12



