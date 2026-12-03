# Radar de Seguridad Ciudadana — Medellín (2019–2023)

MVP web interactivo de analítica cívica que permite a ciudadanos, líderes comunitarios y estudiantes explorar los patrones históricos de hurto a personas por comuna y franja horaria en Medellín, transformando datos abiertos en recomendaciones preventivas.

- **Aplicación en vivo:** [https://radar-seguridad-medellin.vercel.app](https://radar-seguridad-medellin.vercel.app)
- **Repositorio:** [https://github.com/JaimeSN19/radar-seguridad-medellin](https://github.com/JaimeSN19/radar-seguridad-medellin)
- **Asignatura:** Cátedra Industria TI — Universidad Nacional de Colombia, Sede Medellín
- **Equipo:** Leonard David Vivas Dallos, Johan Mauricio Ortega Ipuchima, Jorge Humberto Gaviria Botero, Jaime Andres Saldarriaga Naranjo, Andrés Felipe Rojas Gutiérrez

## Hallazgos Clave del Análisis
A partir del procesamiento de **170,370 registros válidos** (periodo 2019–2023):
1. **Concentración territorial:** El **52.5%** de los hurtos se concentra en solo tres comunas: **La Candelaria (Centro)**, **Laureles-Estadio** y **El Poblado**.
2. **Inversión horaria en fin de semana:** Mientras en días hábiles los hurtos se distribuyen principalmente en la mañana y noche, los sábados y domingos la **madrugada (00:00–05:59)** se convierte en la franja más crítica del día.

## Funcionalidades del MVP
1. **Indicadores y Contraste Horario:** Tarjetas KPI con métricas reales y gráfico comparativo entre día hábil y fin de semana.
2. **Explorador Territorial por Comuna:** Filtro dinámico para las 16 comunas y 5 corregimientos con desglose de modalidades y Top 5 de bienes más afectados.
3. **Consultor Preventivo "Vigía Medellín":** Diagnóstico determinista por cruce de comuna y franja horaria con recomendaciones de autocuidado.

## Fuente de Datos, Licencia y Privacidad
- **Fuente:** Portal de Datos Abiertos de Medellín ([MEData](http://medata.gov.co)) / Sistema de Información para la Seguridad y la Convivencia (SISC) — Dataset *Hurto a persona* (corte: 30 de noviembre de 2023).
- **Licencia:** Creative Commons Atribución-CompartirIgual 4.0 Internacional (**CC BY-SA 4.0**).
- **Ética y Privacidad (Ley 1581 de 2012):** Se eliminaron identificadores individuales, coordenadas exactas y atributos demográficos sensibles antes de publicar los datos agregados. Los cruces territoriales-horarios con **menos de 5 casos históricos (1 a 4)** fueron suprimidos para evitar la reidentificación.

## Arquitectura Técnica
- **Limpieza y perfilamiento:** Python / Pandas en Google Colab (`scripts/`), exportando agregaciones estáticas en `src/data/hurto_medellin_limpio.json`.
- **Frontend y API:** Next.js (App Router), TypeScript, Tailwind CSS y Recharts, con Route Handler en `/api/hurtos` y cabeceras `Cache-Control`.

## Ejecución Local
**Requisitos previos:** Tener instalado [Node.js](https://nodejs.org/) (v18 o superior) y Git.

```bash
git clone [https://github.com/JaimeSN19/radar-seguridad-medellin.git](https://github.com/JaimeSN19/radar-seguridad-medellin.git)
cd radar-seguridad-medellin
npm install
npm run dev
```

Luego abre `http://localhost:3000` en tu navegador.

## Uso de Inteligencia Artificial
Para el desarrollo de este MVP se aplicó un flujo de **ingeniería guiada por contexto** con asistentes de IA:
- **Diseño y arquitectura (Gemini):** Apoyo en la estructuración del problema, definición de hallazgos estadísticos, reglas de privacidad (Ley 1581 de 2012) y redacción de las especificaciones en `BRIEF.md` y `AGENTS.md`.
- **Generación de código (GitHub Copilot en modo Agent):** Implementación asistida de los componentes en Next.js, TypeScript, Tailwind CSS y Recharts, así como del *Route Handler* en `/api/hurtos`.
- **Auditoría humana:** El equipo ejecutó manualmente la limpieza en Python/Colab, verificó que cada métrica mostrada en la interfaz coincidiera con el dataset oficial sin datos inventados y validó el bloqueo de celdas menores a 5 casos.
