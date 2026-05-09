# MarcasPop

Plataforma de compras mayoristas para marcas locales.

## Estructura

```
MarcasPop/
├── marcaspop_backend/   API Express.js + SQLite        → :3001
├── marcaspop_web/       Página web pública (React+Vite) → :5174
└── marcaspop_panel/     Panel de gestión (React+Vite)   → :5175
```

## Iniciar el sistema

**Terminal 1 — Backend:**
```bash
cd marcaspop_backend
npm run dev
```

**Terminal 2 — Web pública:**
```bash
cd marcaspop_web
npm run dev
```

**Terminal 3 — Panel de gestión:**
```bash
cd marcaspop_panel
npm run dev
```

## Usuarios de prueba

| Rol            | Email                       | Contraseña   |
|----------------|-----------------------------|--------------|
| Admin          | admin@marcaspop.com         | admin123     |
| Los Alpes      | gerente@losalpes.com        | marca123     |
| Textil Córdoba | gerente@textilcordoba.com   | marca123     |
| Bebidas Norte  | gerente@bebidasnorte.com    | marca123     |
| Limpieza Total | gerente@limpiezatotal.com   | marca123     |
| Mayorista      | compras@elsol.com           | mayorista123 |

## URLs

- **Página pública:** http://localhost:5174
- **Panel de gestión:** http://localhost:5175
- **API:** http://localhost:3001/api

## Resetear base de datos

```bash
cd marcaspop_backend
del data\marcaspop.db
node src/database/seed.js
```

## Stack técnico

- **Backend:** Express.js 5 + SQLite (better-sqlite3) + FTS5 + sqlite-vec
- **Web:** React 18 + Vite + React Router
- **Panel:** React 18 + Vite + Lucide React
- **Auth:** JWT — panel users / mayoristas separados
- **Búsqueda:** SQLite FTS5 full-text + vectores para búsqueda semántica

## Migración a PostgreSQL (producción)

Para pasar a RDS PostgreSQL:
1. Cambiar `better-sqlite3` por `pg` en el backend
2. Reemplazar el driver en `src/database/db.js`
3. Adaptar las queries SQLite-específicas (datetime, json_group_array)
