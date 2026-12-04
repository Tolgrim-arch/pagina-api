import catalog from '../data/recetas.json';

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

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function getAllMeals(): Promise<ApiResult<Meal[]>> {
  const meals = [...catalog.meals].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return { data: meals, error: null };
}

export async function getMealById(id: string): Promise<ApiResult<Meal | null>> {
  const found = catalog.meals.find((m) => m.id === id) ?? null;
  return { data: found, error: found ? null : 'Receta no encontrada.' };
}

export async function getCategories(): Promise<ApiResult<Category[]>> {
  return { data: catalog.categories, error: null };
}

export async function getAreas(): Promise<ApiResult<Area[]>> {
  const seen = new Set<string>();
  const areas: Area[] = [];
  for (const meal of catalog.meals) {
    const name = meal.area.trim();
    const slug = slugify(name);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    areas.push({ name, slug });
  }
  areas.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return { data: areas, error: null };
}

export async function getRelatedMeals(meal: Meal, limit = 3): Promise<Meal[]> {
  const sameCategory = catalog.meals.filter((m) => m.id !== meal.id && m.category === meal.category);
  const sameArea = catalog.meals.filter(
    (m) => m.id !== meal.id && m.area === meal.area && m.category !== meal.category,
  );
  return [...sameCategory, ...sameArea].slice(0, limit);
}
