"use client";

import {
  Activity,
  ArrowUpRight,
  Clock3,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type CountRow = {
  casos: number;
};

type CommuneRow = CountRow & {
  comuna: string;
};

type DashboardData = {
  metadata: {
    fuente: string;
    licencia: string;
    fecha_corte_datos: string;
    periodo_analizado_mvp: string;
    total_registros_limpios_mvp: number;
    nota_privacidad: string;
  };
  tendencia_anual: Array<{ anio: number; casos: number }>;
  por_comuna: Array<CommuneRow>;
  por_modalidad: Array<CountRow & { modalidad: string }>;
  por_bien: Array<CountRow & { bien: string }>;
  comuna_y_modalidad: Array<CommuneRow & { modalidad: string }>;
  franja_y_tipo_dia: Array<
    CountRow & { franja_horaria: string; tipo_dia: string }
  >;
  comuna_y_franja: Array<CommuneRow & { franja_horaria: string }>;
};

const numberFormat = new Intl.NumberFormat("es-CO");
const privacyMessage =
  "Menos de 5 casos (suprimido por privacidad - Ley 1581)";

const recommendationsByModality: Record<string, string[]> = {
  ATRACO: [
    "Prefiere rutas iluminadas y concurridas; evita exhibir objetos de valor.",
    "Si te desplazas de noche, planea el trayecto y comparte tu ruta.",
  ],
  DESCUIDO: [
    "Mantén bolso, celular y documentos siempre a la vista, especialmente en filas y transporte.",
    "Guarda tus pertenencias antes de subir o bajar del transporte público.",
  ],
  COSQUILLEO: [
    "Lleva el bolso cerrado y delante de ti en lugares concurridos.",
    "Evita guardar el celular o la billetera en bolsillos externos.",
  ],
  RAPONAZO: [
    "Aléjate del borde de la vía cuando uses el celular.",
    "Guarda objetos visibles antes de caminar por zonas de alto flujo.",
  ],
};

function formatNumber(value: number) {
  return numberFormat.format(value);
}

function shortTimeLabel(value: string) {
  return value.match(/\(([^)]+)\)/)?.[1] ?? value;
}

function timeRangeLabel(value: string) {
  return value.split(" (")[0].replace(" - ", "–");
}

function DashboardLoading() {
  return (
    <main className="dashboard-shell">
      <div className="loading-panel" role="status">
        <span className="loading-indicator" />
        <p>Cargando panorama de seguridad...</p>
      </div>
    </main>
  );
}

function DashboardError({ message }: { message: string }) {
  return (
    <main className="dashboard-shell">
      <div className="error-panel" role="alert">
        <ShieldAlert aria-hidden="true" size={24} />
        <div>
          <h1>No pudimos cargar los datos</h1>
          <p>{message}</p>
          <button
            className="button button-secondary"
            onClick={() => location.reload()}
          >
            Intentar de nuevo
          </button>
        </div>
      </div>
    </main>
  );
}

function KpiCard({
  icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  tone: "amber" | "red" | "green" | "blue";
}) {
  return (
    <article className={`kpi-card kpi-${tone}`}>
      <div className="kpi-topline">
        <span className="kpi-label">{label}</span>
        <span className="kpi-icon">{icon}</span>
      </div>
      <strong className="kpi-value">{value}</strong>
      <span className="kpi-detail">{detail}</span>
    </article>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  number,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  number: string;
}) {
  return (
    <div className="section-heading">
      <div className="section-number">{number}</div>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2 id={id}>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [selectedCommune, setSelectedCommune] = useState("");
  const [selectedBand, setSelectedBand] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      try {
        const response = await fetch("/api/hurtos", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`El servidor respondió con estado ${response.status}.`);
        }
        const result: DashboardData = await response.json();
        setData(result);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") {
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Ocurrió un error inesperado al consultar la API.",
        );
      }
    }

    void loadData();
    return () => controller.abort();
  }, []);

  const timeBands = useMemo(() => {
    if (!data) return [];
    return [...new Set(data.franja_y_tipo_dia.map((row) => row.franja_horaria))];
  }, [data]);

  const commune =
    data?.por_comuna.some((row) => row.comuna === selectedCommune)
      ? selectedCommune
      : (data?.por_comuna[0]?.comuna ?? "");
  const band = timeBands.includes(selectedBand) ? selectedBand : timeBands[0] ?? "";

  const kpis = useMemo(() => {
    if (!data) return null;
    const topThree = data.por_comuna.slice(0, 3);
    const topThreeTotal = topThree.reduce((sum, row) => sum + row.casos, 0);
    const topMode = data.por_modalidad.reduce(
      (highest, row) => (row.casos > highest.casos ? row : highest),
      data.por_modalidad[0],
    );
    const topCommune = data.por_comuna[0];
    return {
      total: data.metadata.total_registros_limpios_mvp,
      topCommune,
      topMode,
      topThreeShare: (topThreeTotal / data.metadata.total_registros_limpios_mvp) * 100,
      communeCount: data.por_comuna.length,
    };
  }, [data]);

  const chartData = useMemo(() => {
    if (!data) return [];
    return timeBands.map((franja_horaria) => ({
      franja_horaria,
      diaHabil:
        data.franja_y_tipo_dia.find(
          (row) =>
            row.franja_horaria === franja_horaria && row.tipo_dia === "Día hábil",
        )?.casos ?? 0,
      finDeSemana:
        data.franja_y_tipo_dia.find(
          (row) =>
            row.franja_horaria === franja_horaria &&
            row.tipo_dia === "Fin de semana",
        )?.casos ?? 0,
    }));
  }, [data, timeBands]);

  const weekendPeak = useMemo(() => {
    if (!data) return undefined;
    return data.franja_y_tipo_dia
      .filter((row) => row.tipo_dia === "Fin de semana")
      .sort((a, b) => b.casos - a.casos)[0];
  }, [data]);

  const communeModalities = useMemo(() => {
    if (!data) return [];
    return data.comuna_y_modalidad
      .filter((row) => row.comuna === commune)
      .sort((a, b) => b.casos - a.casos);
  }, [data, commune]);

  const communeHours = useMemo(() => {
    if (!data) return [];
    return timeBands.map((franja_horaria) => ({
      franja_horaria,
      casos:
        data.comuna_y_franja.find(
          (row) =>
            row.comuna === commune && row.franja_horaria === franja_horaria,
        )?.casos ?? 0,
    }));
  }, [data, commune, timeBands]);

  const vigiaCount = data?.comuna_y_franja.find(
    (row) => row.comuna === commune && row.franja_horaria === band,
  )?.casos;
  const vigiaMode = communeModalities[0];
  const recommendations =
    recommendationsByModality[vigiaMode?.modalidad ?? ""] ??
    [
      "Mantén tus pertenencias seguras y evita exhibir objetos de valor.",
      "Prefiere espacios concurridos e iluminados al desplazarte.",
    ];

  if (error) return <DashboardError message={error} />;
  if (!data || !kpis) return <DashboardLoading />;

  return (
    <main className="dashboard-shell">
      <div className="dashboard-content">
        <header className="hero">
          <div className="hero-copy">
            <div className="brand-mark">
              <span className="brand-icon">
                <ShieldCheck aria-hidden="true" size={20} />
              </span>
              <span>RADAR MEDELLÍN</span>
              <span className="live-dot" />
              <span className="brand-status">Datos abiertos</span>
            </div>
            <h1>
              Seguridad para
              <br />
              <span>decidir mejor.</span>
            </h1>
            <p className="hero-description">
              Una lectura clara de los hurtos a personas en Medellín para
              planear tus recorridos con más contexto.
            </p>
          </div>
          <aside className="source-card" aria-label="Transparencia de los datos">
            <div className="source-heading">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>TRANSPARENCIA</span>
            </div>
            <p>
              Fuente: <strong>MEData / SISC Medellín</strong>
            </p>
            <p>
              Corte: <strong>{data.metadata.fecha_corte_datos}</strong>
            </p>
            <p>
              Licencia: <strong>{data.metadata.licencia}</strong>
            </p>
          </aside>
        </header>

        <section className="kpi-grid" aria-label="Indicadores principales">
          <KpiCard
            icon={<Activity size={18} />}
            label="Casos analizados"
            value={formatNumber(kpis.total)}
            detail="2019 — 2023"
            tone="amber"
          />
          <KpiCard
            icon={<MapPin size={18} />}
            label="Mayor concentración"
            value={formatNumber(kpis.topCommune.casos)}
            detail={kpis.topCommune.comuna.replace(/^\d+\s*-\s*/, "")}
            tone="red"
          />
          <KpiCard
            icon={<ShieldAlert size={18} />}
            label="Modalidad más reportada"
            value={kpis.topMode.modalidad}
            detail={`${formatNumber(kpis.topMode.casos)} casos`}
            tone="amber"
          />
          <KpiCard
            icon={<ArrowUpRight size={18} />}
            label="Concentración en 3 comunas"
            value={`${kpis.topThreeShare.toFixed(1)}%`}
            detail={`${kpis.communeCount} comunas y corregimientos`}
            tone="green"
          />
        </section>

        <section className="panel finding-section" aria-labelledby="finding-title">
          <SectionHeading
            id="finding-title"
            number="01"
            eyebrow="HALLAZGO HORARIO"
            title="El reloj también cambia el riesgo"
            description="Comparativo de casos por franja horaria según tipo de día."
          />
          <div className="finding-layout">
            <div className="chart-card">
              <div className="chart-legend">
                <span>
                  <i className="legend-dot legend-weekday" /> Día hábil
                </span>
                <span>
                  <i className="legend-dot legend-weekend" /> Fin de semana
                </span>
                <span className="chart-unit">Casos reportados</span>
              </div>
              <div className="chart-wrap comparison-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 4, left: -18, bottom: 0 }}
                    barGap={5}
                    barCategoryGap="28%"
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="rgba(148, 163, 184, .12)"
                    />
                    <XAxis
                      dataKey="franja_horaria"
                      tickFormatter={shortTimeLabel}
                      tick={{ fill: "#98a2b3", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                    />
                    <YAxis
                      tick={{ fill: "#778196", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value: number) =>
                        `${Math.round(value / 1000)}k`
                      }
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(255,255,255,.035)" }}
                      contentStyle={{
                        background: "#151a23",
                        border: "1px solid #2a3240",
                        borderRadius: 12,
                        color: "#f4f6fb",
                      }}
                      labelStyle={{ color: "#bdc5d3", marginBottom: 5 }}
                      labelFormatter={(label) => String(label)}
                      formatter={(value) => [
                        `${formatNumber(Number(value))} casos`,
                        "",
                      ]}
                    />
                    <Bar
                      dataKey="diaHabil"
                      name="Día hábil"
                      fill="#e2a72e"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="finDeSemana"
                      name="Fin de semana"
                      fill="#ed6a48"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-caption">
                Distribución agregada de los casos registrados entre 2019 y
                2023.
              </p>
            </div>
            <aside className="insight-card">
              <span className="insight-icon">
                <Clock3 size={19} aria-hidden="true" />
              </span>
              <span className="eyebrow">INVERSIÓN DE PATRÓN</span>
              <h3>
                En fin de semana, la madrugada se vuelve la franja más crítica.
              </h3>
              <p>
                {formatNumber(weekendPeak?.casos ?? 0)} casos entre{" "}
                {timeRangeLabel(weekendPeak?.franja_horaria ?? "")} (
                {shortTimeLabel(weekendPeak?.franja_horaria ?? "")}).
              </p>
              <div className="insight-stat">
                <span>Franja líder del fin de semana</span>
                <strong>
                  {shortTimeLabel(weekendPeak?.franja_horaria ?? "")}
                </strong>
              </div>
              <span className="insight-footnote">
                Frente a los días hábiles, donde lidera la mañana.
              </span>
            </aside>
          </div>
        </section>

        <section
          className="panel explorer-section"
          aria-labelledby="explorer-title"
        >
          <SectionHeading
            id="explorer-title"
            number="02"
            eyebrow="EXPLORADOR POR COMUNA"
            title="Acércate a tu zona"
            description="Selecciona una comuna o corregimiento para explorar su patrón histórico."
          />
          <div className="selector-row">
            <label htmlFor="commune-select">Comuna o corregimiento</label>
            <select
              id="commune-select"
              value={commune}
              onChange={(event) => setSelectedCommune(event.target.value)}
            >
              {data.por_comuna.map((row) => (
                <option key={row.comuna} value={row.comuna}>
                  {row.comuna}
                </option>
              ))}
            </select>
            <span className="selected-total">
              {formatNumber(
                data.por_comuna.find((row) => row.comuna === commune)?.casos ?? 0,
              )}{" "}
              casos en el periodo
            </span>
          </div>
          <div className="explorer-grid">
            <article className="subpanel">
              <div className="subpanel-heading">
                <div>
                  <span className="eyebrow">POR MODALIDAD</span>
                  <h3>Qué ocurre con más frecuencia</h3>
                </div>
                <span className="subpanel-icon amber-icon">
                  <ShieldAlert size={18} />
                </span>
              </div>
              {communeModalities.length ? (
                <ol className="rank-list">
                  {communeModalities.slice(0, 5).map((row, index) => (
                    <li key={row.modalidad}>
                      <span className="rank-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="rank-body">
                        <div className="rank-label">
                          <span>{row.modalidad}</span>
                          <strong>{formatNumber(row.casos)}</strong>
                        </div>
                        <div className="progress-track">
                          <span
                            className="progress-fill progress-amber"
                            style={{
                              width: `${(row.casos / communeModalities[0].casos) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="empty-note">{privacyMessage}</p>
              )}
            </article>

            <article className="subpanel">
              <div className="subpanel-heading">
                <div>
                  <span className="eyebrow">POR FRANJA</span>
                  <h3>Cuándo se concentran</h3>
                </div>
                <span className="subpanel-icon red-icon">
                  <Clock3 size={18} />
                </span>
              </div>
              <div className="chart-wrap hours-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={communeHours}
                    layout="vertical"
                    margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
                    barCategoryGap="30%"
                  >
                    <CartesianGrid
                      horizontal={false}
                      stroke="rgba(148, 163, 184, .12)"
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: "#778196", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value: number) =>
                        `${Math.round(value / 1000)}k`
                      }
                    />
                    <YAxis
                      type="category"
                      dataKey="franja_horaria"
                      width={91}
                      tickFormatter={shortTimeLabel}
                      tick={{ fill: "#aab2c0", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(255,255,255,.035)" }}
                      contentStyle={{
                        background: "#151a23",
                        border: "1px solid #2a3240",
                        borderRadius: 12,
                        color: "#f4f6fb",
                      }}
                      formatter={(value) => [
                        value === 0
                          ? privacyMessage
                          : `${formatNumber(Number(value))} casos`,
                        "",
                      ]}
                      labelFormatter={(label) => String(label)}
                    />
                    <Bar
                      dataKey="casos"
                      name="Casos"
                      fill="#ed6a48"
                      radius={[0, 5, 5, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-caption">
                Los valores menores a 5 no se publican por privacidad.
              </p>
            </article>

            <article className="subpanel goods-panel">
              <div className="subpanel-heading">
                <div>
                  <span className="eyebrow">TOP 5 · MEDELLÍN</span>
                  <h3>Bienes más hurtados</h3>
                </div>
                <span className="subpanel-icon green-icon">
                  <ShieldCheck size={18} />
                </span>
              </div>
              <ol className="goods-list">
                {data.por_bien.slice(0, 5).map((row, index) => (
                  <li key={row.bien}>
                    <span className="goods-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="goods-info">
                      <span>{row.bien}</span>
                      <strong>{formatNumber(row.casos)}</strong>
                    </div>
                    <span className="goods-trend">
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </span>
                  </li>
                ))}
              </ol>
              <p className="chart-caption">
                Ranking general de Medellín; el archivo no desagrega bienes por comuna.
              </p>
            </article>
          </div>
        </section>

        <section className="vigia-section" aria-labelledby="vigia-title">
          <div className="vigia-intro">
            <div className="vigia-brand">
              <span className="vigia-icon">
                <Sparkles size={19} aria-hidden="true" />
              </span>
              <span>VIGÍA MEDELLÍN</span>
            </div>
            <h2 id="vigia-title">Una pausa antes de salir.</h2>
            <p>
              Consulta el contexto histórico de tu recorrido y recibe
              recomendaciones preventivas para esa zona y horario.
            </p>
            <div className="privacy-note">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>
                Solo datos agregados. Los cruces con menos de 5 casos se
                suprimen.
              </span>
            </div>
          </div>
          <div className="vigia-panel">
            <div className="vigia-selectors">
              <div className="field-group">
                <label htmlFor="vigia-commune">Comuna</label>
                <select
                  id="vigia-commune"
                  value={commune}
                  onChange={(event) => setSelectedCommune(event.target.value)}
                >
                  {data.por_comuna.map((row) => (
                    <option key={row.comuna} value={row.comuna}>
                      {row.comuna}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label htmlFor="vigia-band">Franja horaria</label>
                <select
                  id="vigia-band"
                  value={band}
                  onChange={(event) => setSelectedBand(event.target.value)}
                >
                  {timeBands.map((timeBand) => (
                    <option key={timeBand} value={timeBand}>
                      {timeBand}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <article className="diagnosis-card" aria-live="polite">
              <div className="diagnosis-top">
                <span className="diagnosis-label">
                  <span className="diagnosis-dot" />
                  DIAGNÓSTICO HISTÓRICO
                </span>
                <span className="diagnosis-period">2019 — 2023</span>
              </div>
              <h3>{commune.replace(/^\d+\s*-\s*/, "")}</h3>
              <p className="diagnosis-band">{band}</p>
              <div className="diagnosis-count">
                {vigiaCount === undefined ? (
                  <strong className="suppressed-count">{privacyMessage}</strong>
                ) : (
                  <>
                    <strong>{formatNumber(vigiaCount)}</strong>
                    <span>casos históricos en este cruce</span>
                  </>
                )}
              </div>
              {vigiaMode && (
                <div className="diagnosis-mode">
                  <span>Modalidad predominante en la comuna</span>
                  <strong>{vigiaMode.modalidad}</strong>
                  <small>
                    {formatNumber(vigiaMode.casos)} casos; no está desagregada
                    por franja.
                  </small>
                </div>
              )}
              <div className="recommendations">
                <span className="eyebrow">RECOMENDACIONES PREVENTIVAS</span>
                <ul>
                  {recommendations.map((recommendation) => (
                    <li key={recommendation}>{recommendation}</li>
                  ))}
                </ul>
              </div>
            </article>
            <p className="vigia-disclaimer">
              Los registros históricos describen reportes pasados y no predicen
              hechos futuros ni representan una medición oficial de riesgo.
            </p>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>RADAR DE SEGURIDAD CIUDADANA · MEDELLÍN</span>
          <span>
            Datos abiertos · {data.metadata.licencia} · Corte{" "}
            {data.metadata.fecha_corte_datos}
          </span>
        </footer>
      </div>
    </main>
  );
}
