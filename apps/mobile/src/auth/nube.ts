import { guardarProgreso, leerLecciones, leerResueltos } from '../storage';
import { supabase } from './supabase';

type Fila = { resueltos: string[]; lecciones: string[] };

/**
 * Une el progreso del teléfono con el de la cuenta (nunca se pierde nada: es la unión)
 * y deja los dos iguales. Se llama al iniciar sesión y al abrir la app con sesión.
 */
export async function sincronizar(usuario: string): Promise<void> {
  const [locales, leccionesLocales, { data, error }] = await Promise.all([
    leerResueltos(),
    leerLecciones(),
    supabase.from('progreso').select('resueltos, lecciones').eq('id', usuario).maybeSingle<Fila>(),
  ]);
  if (error) throw error;
  const resueltos = new Set([...locales, ...(data?.resueltos ?? [])]);
  const lecciones = new Set([...leccionesLocales, ...(data?.lecciones ?? [])]);
  await guardarProgreso(resueltos, lecciones);
  await subir(usuario, resueltos, lecciones);
}

/** Copia el progreso local a la cuenta. */
export async function subir(usuario: string, resueltos: Set<string>, lecciones: Set<string>) {
  const { error } = await supabase.from('progreso').upsert({
    id: usuario,
    resueltos: [...resueltos],
    lecciones: [...lecciones],
    actualizado: new Date().toISOString(),
  });
  if (error) throw error;
}
