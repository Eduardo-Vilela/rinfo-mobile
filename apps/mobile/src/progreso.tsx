import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { sincronizar, subir } from './auth/nube';
import { useSesion } from './auth/sesion';
import { leerLecciones, leerResueltos } from './storage';

type Progreso = { listo: boolean; resueltos: Set<string>; lecciones: Set<string>; recargar: () => Promise<void> };

const Contexto = createContext<Progreso>({ listo: false, resueltos: new Set(), lecciones: new Set(), recargar: async () => {} });

const firma = (r: Set<string>, l: Set<string>) => `${[...r].sort().join(',')}|${[...l].sort().join(',')}`;

/**
 * Progreso guardado en el teléfono, leído al abrir la app y releído cuando hace falta.
 * Con cuenta, además se une con la nube al entrar y se sube cada vez que cambia.
 */
export function ProgresoProvider({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  const usuario = sesion?.user.id;
  const [estado, setEstado] = useState({ listo: false, resueltos: new Set<string>(), lecciones: new Set<string>() });
  const subido = useRef('');

  const recargar = useCallback(async () => {
    const [resueltos, lecciones] = await Promise.all([leerResueltos(), leerLecciones()]);
    setEstado({ listo: true, resueltos, lecciones });
    const f = firma(resueltos, lecciones);
    if (usuario && f !== subido.current) {
      subido.current = f;
      subir(usuario, resueltos, lecciones).catch(() => { subido.current = ''; });
    }
  }, [usuario]);

  useEffect(() => {
    let vivo = true;
    Promise.all([leerResueltos(), leerLecciones()]).then(([resueltos, lecciones]) => {
      if (vivo) setEstado({ listo: true, resueltos, lecciones });
    });
    return () => { vivo = false; };
  }, []);

  // Al iniciar sesión (o abrir la app con sesión): unir teléfono + nube.
  useEffect(() => {
    if (!usuario) return;
    let vivo = true;
    sincronizar(usuario)
      .then(() => Promise.all([leerResueltos(), leerLecciones()]))
      .then(([resueltos, lecciones]) => {
        subido.current = firma(resueltos, lecciones);
        if (vivo) setEstado({ listo: true, resueltos, lecciones });
      })
      .catch(() => {});
    return () => { vivo = false; };
  }, [usuario]);

  return <Contexto.Provider value={{ ...estado, recargar }}>{children}</Contexto.Provider>;
}

export const useProgreso = () => useContext(Contexto);
