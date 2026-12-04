import AsyncStorage from '@react-native-async-storage/async-storage';

const BORRADOR = 'borrador:';
const RESUELTOS = 'resueltos';

export async function leerBorrador(id: string): Promise<string | null> {
  try { return await AsyncStorage.getItem(BORRADOR + id); } catch { return null; }
}
export async function guardarBorrador(id: string, codigo: string) {
  try { await AsyncStorage.setItem(BORRADOR + id, codigo); } catch {}
}
export async function leerResueltos(): Promise<Set<string>> {
  try { return new Set(JSON.parse((await AsyncStorage.getItem(RESUELTOS)) ?? '[]')); } catch { return new Set(); }
}
export async function marcarResuelto(id: string) {
  const s = await leerResueltos();
  s.add(id);
  try { await AsyncStorage.setItem(RESUELTOS, JSON.stringify([...s])); } catch {}
}

const LECCIONES = 'lecciones';
export async function leerLecciones(): Promise<Set<string>> {
  try { return new Set(JSON.parse((await AsyncStorage.getItem(LECCIONES)) ?? '[]')); } catch { return new Set(); }
}
export async function marcarLeccion(id: string) {
  const s = await leerLecciones();
  s.add(id);
  try { await AsyncStorage.setItem(LECCIONES, JSON.stringify([...s])); } catch {}
}

/** Borra todo lo guardado en el teléfono (al eliminar la cuenta). No toca la sesión de Supabase. */
export async function borrarProgreso() {
  try {
    const claves = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(claves.filter((k) => k === RESUELTOS || k === LECCIONES || k.startsWith(BORRADOR)));
  } catch {}
}

/** Reemplaza el progreso local (después de unirlo con el de la nube). */
export async function guardarProgreso(resueltos: Set<string>, lecciones: Set<string>) {
  try {
    await AsyncStorage.multiSet([[RESUELTOS, JSON.stringify([...resueltos])], [LECCIONES, JSON.stringify([...lecciones])]]);
  } catch {}
}

const SUGERENCIA = 'sugerencia-cuenta';
/** Momento (ms) en que se cerró la sugerencia de crear cuenta, o 0. */
export async function leerSugerenciaCerrada(): Promise<number> {
  try { return Number((await AsyncStorage.getItem(SUGERENCIA)) ?? 0) || 0; } catch { return 0; }
}
export async function cerrarSugerencia() {
  try { await AsyncStorage.setItem(SUGERENCIA, String(Date.now())); } catch {}
}
