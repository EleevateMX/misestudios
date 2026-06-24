# 📚 Mis Estudios · Guías de estudio

Plataforma web **privada** (acceso por login) para organizar apuntes y guías de
estudio por curso. Pensada para repaso personal, con una identidad visual propia
en **azul**. El primer curso cargado es **Psicología de la Adultez**.

- **Frontend:** Vite + React + TypeScript + Tailwind CSS
- **Backend:** Supabase (autenticación + base de datos PostgreSQL con RLS)
- **Despliegue:** Vercel (estático)

## ✨ Funcionalidades

- Registro e inicio de sesión (Supabase Auth). El contenido sólo es visible tras
  iniciar sesión.
- Cursos con ícono y color, y guías de estudio escritas en **Markdown**
  (tablas, listas, citas, etc.).
- Editor con **vista previa** en vivo para crear o editar tus propias guías.
- **Flashcards** y **quiz interactivo** por guía para memorizar mejor.
- Inicio de sesión con **Google, Apple o correo** (Supabase Auth).
- Seguridad por filas (**RLS**): cualquier usuario autenticado puede **leer** el
  material; sólo el **propietario** puede editar o borrar su contenido.

## 🚀 Puesta en marcha (local)

```bash
npm install
cp .env.example .env   # rellena con tu URL y anon key de Supabase
npm run dev
```

La app corre en `http://localhost:5173`.

## 🗄️ Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com) (plan Free).
2. En **SQL Editor**, ejecuta `supabase/schema.sql` (crea las tablas y políticas RLS).
3. (Opcional) Ejecuta `supabase/seed.sql` para cargar el curso de
   *Psicología de la Adultez* con sus guías.
4. En **Settings → API**, copia la `Project URL` y la `anon public key` a tu
   `.env` (o a las variables de entorno de Vercel).

> La `anon key` es **pública** por diseño: viaja en el cliente y está protegida
> por las políticas RLS de la base de datos.

## ☁️ Desplegar en Vercel

1. Sube este repo a GitHub (ya está).
2. En [vercel.com](https://vercel.com) → **Add New → Project** → importa el repo.
3. Framework preset: **Vite**. Build command `npm run build`, output `dist`
   (Vercel lo detecta solo).
4. En **Environment Variables** agrega `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY`.
5. **Deploy**. El archivo `vercel.json` ya configura el enrutado SPA.

## 📁 Estructura

```
src/
  components/   Navbar, Layout, MarkdownView, ConfirmDialog, AuthShell, …
  context/      AuthContext (sesión de Supabase)
  lib/          supabase, api (CRUD), types, config
  pages/        Login, Register, Dashboard, CoursePage, GuidePage, editores
supabase/
  schema.sql    Tablas + RLS
  seed.sql      Curso y guías de Psicología de la Adultez
```

---

Hecho para repaso personal. El contenido de estudio se basa en *Desarrollo humano*
(Papalia, Wendkos Olds & Duskin Feldman) y en las teorías de Erikson, Levinson,
Neugarten, Peck, Vaillant y Baltes.
