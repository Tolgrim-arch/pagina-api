# Miga & Brasa — Atlas Gastronómico

[![Ver Demo en Vivo](https://img.shields.io/badge/VER_WEB_EN_VIVO-GitHub_Pages-c2410c?style=for-the-badge&logo=githubpages&logoColor=white)](https://tolgrim-arch.github.io/pagina-api/)

Aplicación web editorial construida con **Astro** y **Tailwind CSS v4** que consume la API pública [TheMealDB](https://www.themealdb.com/) para explorar recetas internacionales interconectadas por categoría, región e ingredientes.

## Características principales

- **Arquitectura modular en Astro:** Layout reutilizable (`BaseLayout`), componentes desacoplados (`Header`, `Footer`, `MealCard`, `EmptyState`) y generación estática/dinámica de rutas.
- **Vistas dinámicas interconectadas:**
  - `/` — Portada editorial con receta destacada, métricas en vivo, categorías y cocinas del mundo.
  - `/recetas` — Catálogo completo con buscador y filtros combinados por categoría y región en tiempo real.
  - `/recetas/[id]` — Ficha de detalle dinámico con ingredientes, preparación paso a paso, enlaces cruzados y recetas relacionadas.
  - `/categorias` y `/categorias/[slug]` — Explorador y filtrado dinámico por categoría culinaria.
  - `/regiones` y `/regiones/[slug]` — Explorador y filtrado dinámico por cocina regional.
  - `/acerca` — Documentación técnica del proyecto.
- **Tailwind CSS v4 nativo:** Configurado con `@tailwindcss/vite`, `@import "tailwindcss";` y tokens de diseño en `@theme`.
- **Diseño Mobile-First:** Responsive para móvil (`360px`), tablet (`768px`) y escritorio (`1440px+`), con menú móvil accesible y manejo de estados vacíos y errores de API.

## Requisitos previos

- Node.js 20 o superior
- npm 10 o superior

## Instalación y ejecución local

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd pagina-api

# 2. Instalar dependencias
npm install

# 3. Levantar servidor de desarrollo
npm run dev
```

La aplicación quedará disponible en `http://localhost:4321`.

## Comandos disponibles

| Comando           | Acción                                          |
| :---------------- | :---------------------------------------------- |
| `npm run dev`     | Inicia el servidor local de desarrollo          |
| `npm run build`   | Compila el sitio para producción en `./dist/`   |
| `npm run preview` | Previsualiza localmente la compilación de `dist`|

## Estructura del proyecto

```text
src/
├── components/
│   ├── EmptyState.astro
│   ├── Footer.astro
│   ├── Header.astro
│   └── MealCard.astro
├── layouts/
│   └── BaseLayout.astro
├── lib/
│   └── mealdb.ts
├── pages/
│   ├── index.astro
│   ├── acerca.astro
│   ├── recetas/
│   │   ├── index.astro
│   │   └── [id].astro
│   ├── categorias/
│   │   ├── index.astro
│   │   └── [slug].astro
│   └── regiones/
│       ├── index.astro
│       └── [slug].astro
└── styles/
    └── global.css
```
