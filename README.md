# AI Futures Atlas (MVP estático)

Aplicación web estática para explorar escenarios de futuros de IA.

> **Estado del MVP**
> - Este MVP **NO usa OpenAI API**.
> - El contenido actual está **hardcoded** y/o cargado desde **JSON local** (carpeta `data/`).
> - No requiere backend para funcionar en GitHub Pages.

---

## Estructura publicada en Pages

Este deploy publica el **root del repositorio** tal cual, incluyendo:
- `index.html`
- `app.js`
- `styles.css`
- `data/`

Sin proceso de build complejo.

---

## Deploy en GitHub Pages (paso a paso exacto)

### 1) Subir cambios a `main`
Asegúrate de tener en el repo:
- `.github/workflows/pages.yml`
- archivos estáticos en root (`index.html`, `app.js`, `styles.css`, `data/`)

Luego push a `main`.

### 2) Activar GitHub Pages en el repo
1. Ve a **GitHub → tu repositorio → Settings**.
2. En menú lateral, entra a **Pages**.
3. En **Build and deployment**, selecciona:
   - **Source:** `GitHub Actions`
4. Guarda (si aplica).

### 3) Verificar ejecución del workflow
1. Ve a la pestaña **Actions**.
2. Abre el workflow **“Deploy static site to GitHub Pages”**.
3. Confirma que el job `deploy` termine en verde (`✅`).

### 4) Obtener URL publicada
- Al finalizar, GitHub muestra la URL en:
  - **Actions → workflow run → job deploy → environment `github-pages`**, o
  - **Settings → Pages**.
- URL típica: `https://<usuario>.github.io/<repo>/`

### 5) Validar el deploy
Checklist mínimo:
- [ ] Carga `index.html` sin 404
- [ ] Se aplican estilos (`styles.css`)
- [ ] Carga lógica JS (`app.js`)
- [ ] Cargan datos locales de `data/`
- [ ] Navegación/flujo principal del MVP funciona

---

## Troubleshooting

### 1) 404 por base path (muy común en Pages)
**Síntoma:** abre la URL del sitio pero recursos (`app.js`, `styles.css`, `data/...`) dan 404.

**Causa típica:** rutas absolutas (`/app.js`, `/data/file.json`) en lugar de relativas para un sitio servido en `/<repo>/`.

**Qué revisar:**
- Preferir rutas relativas en el HTML/JS, por ejemplo:
  - `./app.js`
  - `./styles.css`
  - `./data/...`
- Evitar asumir root `/` cuando el repo no está en dominio raíz.

### 2) Caché del navegador
**Síntoma:** el deploy ya terminó en verde pero ves versión vieja.

**Solución:**
- Hard refresh (`Ctrl/Cmd + Shift + R`)
- Abrir en ventana incógnito
- Esperar 1–2 minutos y volver a cargar

### 3) Branch/config de Pages incorrecta
**Síntoma:** no publica, o GitHub muestra configuración antigua de branch.

**Solución:**
- En **Settings → Pages**, confirmar **Source = GitHub Actions**
- Verificar que los cambios estén en la branch que dispara el workflow (`main`)
- Confirmar que el workflow existe en `.github/workflows/pages.yml`

### 4) Workflow falla en Actions
**Qué revisar rápido:**
- Permisos del workflow (`pages: write`, `id-token: write`)
- Que exista `index.html` en el root
- Que no haya errores de sintaxis YAML en `pages.yml`

---

## Nota técnica
Este proyecto está configurado como **sitio estático MVP** para despliegue simple en GitHub Pages. Si más adelante se agrega backend o generación dinámica, habrá que ajustar arquitectura y pipeline.
