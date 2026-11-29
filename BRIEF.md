# BRIEF.md — Radar de Seguridad Ciudadana Medellín (2019–2023)

## 1. Problema y Propósito
Los ciudadanos, estudiantes y líderes comunitarios en Medellín carecen de herramientas accesibles y visuales para consultar cómo varía el riesgo de hurto a personas según su comuna y la franja horaria. Este MVP transforma datos abiertos oficiales en inteligencia preventiva accionable.

## 2. Fuente de Datos y Alcance
- **Fuente oficial:** Portal de Datos Abiertos de Medellín (MEData) / Sistema de Información para la Seguridad y la Convivencia (SISC) — Dataset *Hurto a persona*.
- **Periodo analizado:** 2019–2023 (corte oficial: 30 de noviembre de 2023).
- **Volumen procesado:** 170,370 registros válidos filtrados desde 326,489 filas originales.
- **Licencia:** Creative Commons Atribución-CompartirIgual 4.0 Internacional (CC BY-SA 4.0).

## 3. Hallazgos Principales
1. **Concentración Territorial:** El 52.5% de los hurtos históricos ocurren en solo tres comunas: **La Candelaria (Centro)**, **Laureles-Estadio** y **El Poblado**.
2. **Inversión Horaria en Fin de Semana:** Mientras en días hábiles los hurtos se concentran en la mañana y tarde, los sábados y domingos la **madrugada (00:00–05:59)** pasa a ser la franja más crítica del día.

## 4. Funcionalidades del MVP (Alcance Cerrado)
1. **KPIs y Contraste Horario:** Tarjetas resumen con métricas reales y gráfico comparativo entre día hábil y fin de semana.
2. **Explorador Territorial por Comuna:** Selector dinámico de las 16 comunas y 5 corregimientos que actualiza modalidades predominantes, distribución horaria y Top 5 de bienes hurtados.
3. **Consultor Preventivo "Vigía Medellín":** Diagnóstico determinista al cruzar Comuna + Franja Horaria, entregando nivel de incidencia histórica y recomendaciones de autocuidado.