# AGENTS.md — Reglas Técnicas, de Datos y Privacidad

## 1. Stack Tecnológico Obligatorio
- **Framework:** Next.js (App Router) con TypeScript estricto (`src/`).
- **Estilos:** Tailwind CSS (diseño responsivo mobile-first desde `375px`, tema oscuro con acentos ámbar/rojo para alertas y esmeralda para indicadores estables).
- **Visualización e Iconos:** `recharts` y `lucide-react`.

## 2. Arquitectura de Datos y Rendimiento
- **Fuente única de verdad:** Leer exclusivamente desde `src/data/hurto_medellin_limpio.json`. Prohibido inventar cifras o usar datos simulados.
- **Backend / API:** Exponer los datos mediante el Route Handler `src/app/api/hurtos/route.ts` con manejo de errores (`try/catch`) y cabeceras HTTP `Cache-Control: s-maxage=600, stale-while-revalidate`.
- **Componentes Cliente:** Todo componente que use hooks (`useState`, `useEffect`) o librerías de gráficos (`recharts`) debe declarar `'use client'` en la primera línea.

## 3. Ética, Privacidad y Atribución (Ley 1581 de 2012)
- **Supresión por Privacidad:** Los registros individuales y los cruces territoriales-horarios con **menos de 5 casos (1 a 4)** fueron eliminados en el preprocesamiento para impedir la reidentificación de víctimas.
- **Regla en Interfaz:** Si el usuario consulta un cruce de Comuna + Franja Horaria inexistente o suprimido en el JSON, la aplicación debe mostrar exactamente el mensaje: `"Menos de 5 casos (suprimido por privacidad - Ley 1581)"`.
- **Atribución visible:** El encabezado o pie de página debe acreditar siempre: *Fuente: MEData / SISC Medellín (Corte: 2023-11-30) — Licencia CC BY-SA 4.0*.