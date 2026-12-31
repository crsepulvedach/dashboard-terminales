# Dashboard Terminales (Jira)

Dashboard estático para visualizar métricas operativas/ágiles a partir de un snapshot de Jira.

> **Clasificación: interno/confidencial.** Este repositorio puede contener información operativa interna. No publicar datos reales de Jira, PII ni secretos.

## Contenido

- `index.html`, `styles.css`, `scripts.js`: dashboard (frontend estático).
- `scripts/fetch-jira.js`: extracción desde Jira API y generación de `data.json` **sanitizado**.
- `.github/workflows/main.yml`: sincroniza y commitea el snapshot sanitizado (programado/manual).
- `.github/workflows/*sharepoint*.yml`: publicación manual/push de archivos a SharePoint vía Power Automate.

## Seguridad y propiedad intelectual (importante)

- **Repo recomendado: PRIVADO** (opción A). Si se hace público, solo debe publicar métricas agregadas/anonimizadas y sin dominio interno.
- No commitear secretos (`.env`, tokens, webhooks). Usar GitHub Actions Secrets.
- `data.json` no debe incluir PII (nombres, correos, `accountId`, avatares, URLs `self`) ni payload crudo de Jira.
- Workflows de debug que exponían datos fueron eliminados (`sincronizador.yml`, `test_basico.yml`).

## Configuración (GitHub Actions Secrets)

Configurar en el repositorio (Settings → Secrets and variables → Actions):

- `JIRA_DOMAIN`: dominio Atlassian (ej. `tu-dominio` o `tu-dominio.atlassian.net`)
- `JIRA_EMAIL`: correo de la cuenta de API
- `JIRA_TOKEN`: API token de Jira (mínimos permisos, solo lectura necesaria)
- `JIRA_PROJECT_KEY` (opcional): proyecto a consultar (default `BURC`)
- `POWER_AUTOMATE_WEBHOOK_URL` (si usas SharePoint)
- `WEBHOOK_SECRET_TOKEN` (si usas SharePoint)

> No escribir valores reales en el repo, issues o PRs.

## Ejecución local (solo para mantenimiento)

```powershell
$env:JIRA_DOMAIN="tu-dominio"
$env:JIRA_EMAIL="tu-correo@empresa.com"
$env:JIRA_TOKEN="***"
$env:JIRA_PROJECT_KEY="BURC"
node scripts/fetch-jira.js
```

El script valida variables requeridas y genera `data.json` con campos mínimos (sin PII por defecto).

## Recomendaciones de hardening en GitHub

- Activar **Secret scanning** y **Push protection**.
- Activar **Dependabot alerts**.
- Proteger `main` (PR requerido, revisión, sin force-push salvo administración controlada).
- Rotar `JIRA_TOKEN` y webhook tokens si hubo exposición previa.

## Propiedad

Ver `LICENSE` (propietario / All rights reserved) y `SECURITY.md`.
