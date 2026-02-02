# WHC – Web + Aplikace (Static SPA)

Statický web (SPA) pro značku WHC s integrovanými aplikacemi:
- Reality Calculator (odhad ceny, srovnání, export/import JSON)
- NZÚ Quick Estimator (scénáře, checklist, export)
- Data Explorer Dashboard (filtrování, vyhledávání, import/export, mini grafy)

## Lokální spuštění
Doporučeno přes jednoduchý server (kvůli ES modulům):

### macOS / Linux
python3 -m http.server 5173

### Windows
py -m http.server 5173

Pak otevři: http://localhost:5173

## Deploy – Netlify
- New site from Git
- Build command: (none)
- Publish directory: `/`

## Deploy – Vercel (uživatel psal „Vertex“)
- Import Project
- Framework preset: Other
- Build command: (none)
- Output: `/`

## Poznámka
Vše je čistě statické (bez backendu). Import/export a historie běží lokálně v prohlížeči.
