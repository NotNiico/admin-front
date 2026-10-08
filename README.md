# Optimeet — Admin Front (Panel Web de Administración)

Panel web **exclusivo para Administradores** (y `SuperAdmin`) del ecosistema Optimeet. Los empleados usan la **app mobile** ([`mobile-front`](../mobile-front)); los usuarios externos, la **web pública de coworking** ([`coworking-front`](../coworking-front)).

---

## Descripción del proyecto

Aplicación web (SPA) construida con **React 19 + TypeScript + Vite** que consume la [API de Optimeet](../backend). Desde este panel el administrador gestiona toda la operación de su organización:

| Sección | Ruta | Función |
|---------|------|---------|
| Calendario | `/calendario` | Agenda de la organización en vistas Día, Semana y Mes, con aprobación de pendientes (`/dashboard` redirige acá) |
| Espacios | `/espacios` | CRUD de espacios; habilitar coworking y aprobación requerida |
| Recursos | `/recursos` | CRUD de recursos/equipamiento |
| Usuarios | `/usuarios` | Invitar y gestionar usuarios de la organización |
| Reservas | `/reservas` | Ver y cancelar reservas (las que llegan desde la mobile) |
| Solicitudes | `/solicitudes` | Aprobar o rechazar reservas pendientes (`/aprobaciones` redirige acá) |
| Tarifas | `/tarifas` | Precio por hora y por día de cada espacio coworking, con simulador de cotización |
| Super Admin | `/super-admin` | (solo `SuperAdmin`) Crear y gestionar organizaciones |

**Lo que el admin NO hace acá:** no crea reservas ni explora coworking como usuario. Los empleados reservan desde la mobile; los externos, desde la web pública, que es quien consume los endpoints `/coworking/*`.

Incluye además pantallas de autenticación: login, recuperar/restablecer contraseña, activación de cuenta y cambio de contraseña.

---

## Arquitectura técnica resumida

SPA con enrutamiento del lado del cliente (`react-router-dom`) y estado de sesión vía React Context.

```
src/
├── main.tsx            # Entry point, providers globales
├── App.tsx             # Definición de rutas
├── pages/              # Una página por vista (Calendar, Spaces, Reservations, ...)
├── components/         # UI reutilizable (AdminLayout, Sidebar, PageHeader, Badge)
├── context/            # AuthContext (sesión, token, rol)
├── hooks/              # Hooks de UI (modales, snackbar, formularios)
├── services/           # Capa de acceso a la API (axios)
│   ├── api.ts          # Instancia axios + interceptores (JWT y refresh automático)
│   └── *Endpoints.ts   # Funciones por dominio (authEndpoints, spaceEndpoints, ...)
└── theme/              # Tema de Material UI (ThemeContext, paleta)
```

**Convenciones de archivos:**
- Nombres en inglés (`Users.tsx`, no `Usuarios.tsx`).
- Servicios con sufijo `Endpoints` (`userEndpoints.ts`, no `userService.ts`).

**Autenticación:** el token JWT se guarda en `localStorage`. La instancia de axios en `services/api.ts` inyecta el header `Authorization: Bearer <token>` y, ante un `401`, intenta `POST /auth/refresh` automáticamente antes de forzar logout. El `organizationId` lo resuelve el backend desde el token: nunca se envía en el body.

---

## Librerías principales utilizadas

| Librería | Uso |
|----------|-----|
| **React 19** + **React DOM** | Librería de UI |
| **TypeScript** | Tipado estático |
| **Vite 8** | Dev server y bundler |
| **React Router DOM 7** | Enrutamiento SPA |
| **Material UI (MUI) 9** (`@mui/material`, `@mui/icons-material`) | Sistema de componentes |
| **Emotion** (`@emotion/react`, `@emotion/styled`) | Estilos (peer de MUI) |
| **Axios** | Cliente HTTP con interceptores |
| **@fontsource/inter** | Tipografía Inter |
| **ESLint** + **typescript-eslint** | Linting |

---

## Requisitos previos

- [Node.js](https://nodejs.org/) 18+ (recomendado LTS) y npm.
- El [backend de Optimeet](../backend) corriendo y accesible.

---

## Cómo instalar dependencias

Desde la carpeta `admin-front/`:

```powershell
npm install
```

---

## Variables de entorno necesarias

Vite expone al cliente solo las variables con prefijo `VITE_`. Crear un archivo **`.env`** (o `.env.local`) en `admin-front/`:

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `VITE_API_URL` | URL base de la API del backend (incluyendo `/api` si corresponde) | `http://localhost:5000/api` |

```dotenv
# admin-front/.env
VITE_API_URL=http://localhost:5000/api
```

> El backend tiene CORS habilitado para `http://localhost:5173` (puerto por defecto de Vite). Si cambiás el puerto del dev server, actualizá la política CORS en el backend.

---

## Cómo correr el proyecto en local

```powershell
npm run dev
```

Levanta el dev server de Vite en `http://localhost:5173`.

### Otros scripts

| Script | Acción |
|--------|--------|
| `npm run dev` | Dev server con HMR |
| `npm run build` | Type-check (`tsc -b`) + build de producción a `dist/` |
| `npm run preview` | Sirve localmente el build de producción |
| `npm run lint` | Corre ESLint |
