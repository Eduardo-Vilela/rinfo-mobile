import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSesion } from '../auth/sesion';
import { authConfigurado } from '../auth/supabase';
import { cerrarSugerencia, leerSugerenciaCerrada } from '../storage';
import { color, espacio, radio } from '../theme';
import { BotonIcono } from './ui';

/** Ícono de persona del encabezado: sin cuenta abre el registro, con cuenta abre "Tu cuenta". */
export function BotonCuenta() {
  const { sesion } = useSesion();
  if (!authConfigurado) return null;
  return sesion
    ? <BotonIcono icono="person-circle" etiqueta="Tu cuenta" onPress={() => router.push('/cuenta')} />
    : <BotonIcono icono="person-circle-outline" etiqueta="Crear cuenta o entrar" onPress={() => router.push('/login')} />;
}

const VOLVER_A_MOSTRAR = 7 * 24 * 60 * 60 * 1000;

/**
 * Tarjeta que sugiere crear cuenta, solo a quien ya usó la app (`avance` ≥ `desde`).
 * Si la cierra, vuelve a aparecer una semana después.
 */
export function SugerenciaCuenta({ avance, desde = 2 }: { avance: number; desde?: number }) {
  const { sesion, cargando } = useSesion();
  // null mientras se lee; true si la cerró hace menos de una semana.
  const [oculta, setOculta] = useState<boolean | null>(null);
  useEffect(() => {
    leerSugerenciaCerrada().then((t) => setOculta(t > 0 && Date.now() - t < VOLVER_A_MOSTRAR));
  }, []);

  if (!authConfigurado || cargando || sesion || oculta !== false || avance < desde) return null;

  return (
    <View style={st.tarjeta}>
      <View style={st.icono}><Ionicons name="cloud-upload-outline" size={22} color={color.acentoTexto} /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={st.titulo}>Guardá tu progreso</Text>
        <Text style={st.texto}>Llevás {avance} {avance === 1 ? 'actividad hecha' : 'actividades hechas'}. Creá una cuenta gratis para no perderlas si cambiás de celular.</Text>
        <Pressable onPress={() => router.push('/login')} hitSlop={6} accessibilityRole="button" style={st.accion}>
          <Text style={st.accionTexto}>Crear cuenta</Text>
          <Ionicons name="arrow-forward" size={16} color={color.acentoTexto} />
        </Pressable>
      </View>
      <Pressable
        onPress={() => { cerrarSugerencia(); setOculta(true); }}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Cerrar sugerencia"
      >
        <Ionicons name="close" size={20} color={color.suave} />
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row', alignItems: 'flex-start', gap: espacio(3), padding: espacio(4),
    borderRadius: radio.lg, backgroundColor: color.acentoSuave, borderWidth: 1, borderColor: '#DCDFFB',
  },
  icono: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.tarjeta, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 15, fontWeight: '800', color: color.texto },
  texto: { fontSize: 13, lineHeight: 19, color: color.suave },
  accion: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: espacio(2), alignSelf: 'flex-start' },
  accionTexto: { fontSize: 14, fontWeight: '800', color: color.acentoTexto },
});
