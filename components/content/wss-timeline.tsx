import type { ReactNode } from "react";

import styles from "./wss-timeline.module.css";

export function WssTimeline({ children }: { children: ReactNode }) {
  return (
    <ol className={styles.timeline} role="list">
      {children}
    </ol>
  );
}

interface WssTimelineEditionProps {
  date: string;
  status?: "مجازی" | "پیش رو";
  children: ReactNode;
}

export function WssTimelineEdition({
  date,
  status,
  children,
}: WssTimelineEditionProps) {
  return (
    <li
      className={styles.edition}
      data-upcoming={status === "پیش رو" || undefined}
    >
      <div className={styles.date}>
        <span>{date}</span>
        {status ? <span className={styles.status}>{status}</span> : null}
      </div>
      <div className={styles.card}>{children}</div>
    </li>
  );
}

export function WssTimelineCredits({
  chair,
  coChairs = [],
}: {
  chair: string;
  coChairs?: readonly string[];
}) {
  return (
    <dl className={styles.chairs}>
      <div>
        <dt>دبیر</dt>
        <dd>{chair}</dd>
      </div>
      {coChairs.length > 0 ? (
        <div>
          <dt>{coChairs.length === 1 ? "نایب دبیر" : "نایب دبیران"}</dt>
          <dd>{coChairs.join("، ")}</dd>
        </div>
      ) : null}
    </dl>
  );
}
