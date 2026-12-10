import type { CSSProperties } from "react";

import styles from "./wss-charts.module.css";

type BarRow = {
  label: string;
  value: number;
  detail?: string;
  color?: string;
};

type BarChartProps = {
  label: string;
  rows: BarRow[];
  maximum: number;
  unit?: "%" | "+";
  fractionDigits?: number;
  ranked?: boolean;
  legend?: { label: string; color: string }[];
};

function formatValue(value: number, fractionDigits = 0) {
  return value.toLocaleString("fa-IR", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
    useGrouping: false,
  });
}

function ChartValue({
  value,
  unit,
  fractionDigits,
}: {
  value: number;
  unit?: BarChartProps["unit"];
  fractionDigits?: number;
}) {
  const number = formatValue(value, fractionDigits);

  // Keep the number LTR inside the RTL percentage so ٪ appears on its left.
  if (unit === "%") {
    return (
      <bdi dir="rtl">
        <bdi dir="ltr">{number}</bdi>٪
      </bdi>
    );
  }

  return (
    <bdi dir="ltr">
      {number}
      {unit}
    </bdi>
  );
}

export function WssBarChart({
  label,
  rows,
  maximum,
  unit,
  fractionDigits = 0,
  ranked = false,
  legend,
}: BarChartProps) {
  const axisUnit = unit === "%" ? unit : undefined;

  return (
    <figure className={styles.chart} dir="rtl" aria-label={label}>
      {legend?.length ? (
        <ul className={styles.legend} role="list">
          {legend.map((item) => (
            <li key={item.label}>
              <span
                aria-hidden="true"
                className={styles.swatch}
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </li>
          ))}
        </ul>
      ) : null}
      <ul className={styles.rows} role="list">
        {rows.map((row, index) => (
          <li className={styles.row} key={row.label}>
            <div className={styles.label}>
              {ranked ? (
                <span className={styles.rank}>{formatValue(index + 1)}</span>
              ) : null}
              <span>
                <bdi>{row.label}</bdi>
                {row.detail ? (
                  <small className={styles.detail}>{row.detail}</small>
                ) : null}
              </span>
            </div>
            <span className={styles.value}>
              <ChartValue
                value={row.value}
                unit={unit}
                fractionDigits={fractionDigits}
              />
            </span>
            <div className={styles.track} aria-hidden="true">
              <span
                className={styles.fill}
                style={{
                  inlineSize: `${(row.value / maximum) * 100}%`,
                  backgroundColor: row.color,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
      <div className={styles.axis} aria-hidden="true">
        <span>
          <ChartValue value={0} unit={axisUnit} />
          <ChartValue value={maximum} unit={axisUnit} />
        </span>
      </div>
    </figure>
  );
}

type Edition = {
  title: string;
  date: string;
  color: string;
  metrics: { label: string; value: string }[];
};

export function WssEditionGrid({ editions }: { editions: Edition[] }) {
  return (
    <ol className={styles.editions} role="list">
      {editions.map(({ title, date, color, metrics }) => (
        <li
          className={styles.edition}
          key={title}
          style={{ "--wss-edition-color": color } as CSSProperties}
        >
          <div className={styles.editionHeader}>
            <h3>{title}</h3>
            <p>{date}</p>
          </div>
          <dl className={styles.metrics}>
            {metrics.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <bdi dir="ltr">{value}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
  );
}
