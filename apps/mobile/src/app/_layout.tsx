import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SesionProvider, useSesion } from '../auth/sesion';
import { authConfigurado } from '../auth/supabase';
import { ProgresoProvider, useProgreso } from '../progreso';
import { color } from '../theme';

// La pantalla de inicio queda visible hasta tener la fuente de íconos, el progreso y la sesión.
SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 300, fade: true });

function Navegacion() {
  const { listo } = useProgreso();
  const { cargando, sesion } = useSesion();
  // La cuenta es opcional: se puede usar todo sin ella. Login solo sin sesión; Tu cuenta solo con sesión.
  const conCuenta = authConfigurado && !!sesion;
  const [fuentes, errorFuentes] = useFonts(Ionicons.font);
  const preparado = listo && !cargando && (fuentes || !!errorFuentes);
  useEffect(() => { if (preparado) SplashScreen.hide(); }, [preparado]);
  if (!preparado) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.fondo } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="leccion/[id]" />
      <Stack.Screen name="actividad/[id]" />
      <Stack.Screen name="ejercicio/[id]" />
      <Stack.Screen name="resultado" options={{ animation: 'fade' }} />
      <Stack.Protected guard={conCuenta}>
        <Stack.Screen name="cuenta" />
      </Stack.Protected>
      {/* Al entrar, el guard se apaga y la pantalla se cierra sola. */}
      <Stack.Protected guard={authConfigurado && !sesion}>
        <Stack.Screen name="login" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SesionProvider>
        <ProgresoProvider>
          <Navegacion />
        </ProgresoProvider>
      </SesionProvider>
    </SafeAreaProvider>
  );
}
