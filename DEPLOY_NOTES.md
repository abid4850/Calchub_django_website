Production deployment notes - CalcHub

Where to place important site files and how to serve them

1. Favicon
- Recommended path (development): calculators/static/calculators/images/favicon.ico (and/or favicon.svg).
- base template already references: {% static 'calculators/images/favicon.ico' %}
- Production: configure your web server (Nginx/Apache) to serve static files from the collected static directory. Optionally copy /favicon.ico to the web root so browsers can find it at https://example.com/favicon.ico.

2. robots.txt
- Current setup: Django serves robots.txt via a TemplateView using calculators/templates/robots.txt and the URL pattern at /robots.txt.
- Production recommendation: Serve robots.txt directly from the web root (e.g., /var/www/example.com/robots.txt) using your web server for best performance. If you do that, you can remove the TemplateView route from Django or keep it as fallback.

3. sitemap.xml
- Current setup: calculators/templates/sitemap.xml is served at /sitemap.xml via Django TemplateView.
- Production recommendation: If your site is mostly static, serving a static sitemap from the web root is fine and efficient. If content changes frequently or you have many dynamic URLs, integrate Django's sitemap framework to generate it dynamically.

Testing locally
- Run dev server: python manage.py runserver
- Check:
  - http://127.0.0.1:8000/robots.txt
  - http://127.0.0.1:8000/sitemap.xml
  - Check page source to confirm favicon link and request the static file: http://127.0.0.1:8000/static/calculators/images/favicon.ico

Windows one-click (convenience)
- There's a helper PowerShell script `run_dev.ps1` in the project root that will create a virtual environment (`.venv`), install `requirements.txt`, run migrations and start the dev server. Use it when on Windows to avoid typing repeated commands.

Notes
- Avoid hard-coding hostnames inside robots/sitemap files. Use relative paths (Sitemap: /sitemap.xml) so they work across environments.
- Keep template and static copies until you confirm the production webserver is serving the intended files; don't delete until then.
