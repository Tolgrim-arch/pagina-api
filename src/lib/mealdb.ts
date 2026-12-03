const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
const REQUEST_TIMEOUT_MS = 8000;

export interface Meal {
  id: string;
  name: string;
  category: string;
  area: string;
  instructions: string;
  thumb: string;
  tags: string[];
  youtube: string | null;
  source: string | null;
  ingredients: { name: string; measure: string }[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  thumb: string;
  description: string;
}

export interface Area {
  name: string;
  slug: string;
}

export interface ApiResult<T> {
  data: T;
  error: string | null;
}

interface RawMeal {
  idMeal: string;
  strMeal: string;
  strCategory?: string | null;
  strArea?: string | null;
  strInstructions?: string | null;
  strMealThumb: string;
  strTags?: string | null;
  strYoutube?: string | null;
  strSource?: string | null;
  [key: string]: string | null | undefined;
}

interface RawCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseMeal(raw: RawMeal): Meal {
  const ingredients: { name: string; measure: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = raw[`strIngredient${i}`]?.trim();
    const measure = raw[`strMeasure${i}`]?.trim() ?? '';
    if (name) {
      ingredients.push({ name, measure });
    }
  }

  return {
    id: raw.idMeal,
    name: raw.strMeal,
    category: raw.strCategory?.trim() || 'General',
    area: raw.strArea?.trim() || 'Internacional',
    instructions: raw.strInstructions?.trim() || '',
    thumb: raw.strMealThumb,
    tags: raw.strTags
      ? raw.strTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
    youtube: raw.strYoutube?.trim() || null,
    source: raw.strSource?.trim() || null,
    ingredients,
  };
}

async function fetchJson<T>(endpoint: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} al consultar ${endpoint}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

let cachedMeals: Meal[] | null = null;
let cachedCategories: Category[] | null = null;
let cachedAreas: Area[] | null = null;

export async function getAllMeals(): Promise<ApiResult<Meal[]>> {
  if (cachedMeals) {
    return { data: cachedMeals, error: null };
  }

  // Consultamos varias letras representativas en paralelo para construir un catálogo variado
  const letters = ['a', 'b', 'c', 'm', 'p', 's'];
  const results = await Promise.allSettled(
    letters.map((l) => fetchJson<{ meals: RawMeal[] | null }>(`/search.php?f=${l}`)),
  );

  const map = new Map<string, Meal>();
  let failed = 0;

  for (const res of results) {
    if (res.status === 'fulfilled' && res.value.meals) {
      for (const raw of res.value.meals) {
        if (!map.has(raw.idMeal)) {
          map.set(raw.idMeal, parseMeal(raw));
        }
      }
    } else if (res.status === 'rejected') {
      failed++;
    }
  }

  const meals = Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));

  if (meals.length === 0) {
    return {
      data: [],
      error: 'No fue posible conectar con TheMealDB. Intenta recargar en unos momentos.',
    };
  }

  cachedMeals = meals;
  return {
    data: meals,
    error: failed === letters.length ? 'Error parcial al cargar el catálogo.' : null,
  };
}

export async function getMealById(id: string): Promise<ApiResult<Meal | null>> {
  const { data: all } = await getAllMeals();
  const found = all.find((m) => m.id === id);
  if (found) return { data: found, error: null };

  try {
    const res = await fetchJson<{ meals: RawMeal[] | null }>(`/lookup.php?i=${encodeURIComponent(id)}`);
    const raw = res.meals?.[0];
    return { data: raw ? parseMeal(raw) : null, error: null };
  } catch {
    return { data: null, error: 'No se pudo cargar el detalle de la receta.' };
  }
}

export async function getCategories(): Promise<ApiResult<Category[]>> {
  if (cachedCategories) {
    return { data: cachedCategories, error: null };
  }

  try {
    const res = await fetchJson<{ categories: RawCategory[] | null }>('/categories.php');
    const categories = (res.categories ?? []).map((c) => ({
      id: c.idCategory,
      name: c.strCategory,
      slug: slugify(c.strCategory),
      thumb: c.strCategoryThumb,
      description: c.strCategoryDescription.trim(),
    }));
    cachedCategories = categories;
    return { data: categories, error: null };
  } catch {
    return { data: [], error: 'No se pudieron cargar las categorías desde la API.' };
  }
}

export async function getAreas(): Promise<ApiResult<Area[]>> {
  if (cachedAreas) {
    return { data: cachedAreas, error: null };
  }

  try {
    const res = await fetchJson<{ meals: { strArea: string }[] | null }>('/list.php?a=list');
    const seen = new Set<string>();
    const areas: Area[] = [];
    for (const item of res.meals ?? []) {
      const name = item.strArea?.trim();
      if (!name || name === 'Unknown') continue;
      const slug = slugify(name);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      areas.push({ name, slug });
    }
    areas.sort((a, b) => a.name.localeCompare(b.name));
    cachedAreas = areas;
    return { data: areas, error: null };
  } catch {
    return { data: [], error: 'No se pudieron cargar las regiones culinarias.' };
  }
}

export async function getRelatedMeals(meal: Meal, limit = 3): Promise<Meal[]> {
  const { data: all } = await getAllMeals();
  const sameCategory = all.filter((m) => m.id !== meal.id && m.category === meal.category);
  const sameArea = all.filter(
    (m) => m.id !== meal.id && m.area === meal.area && m.category !== meal.category,
  );
  return [...sameCategory, ...sameArea].slice(0, limit);
}
