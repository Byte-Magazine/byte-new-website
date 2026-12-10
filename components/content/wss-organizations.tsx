import Image from "next/image";
import type { ReactNode } from "react";

import { resolveMdxSrc } from "@/components/content/mdx-image";

import styles from "./wss-organizations.module.css";

export function WssOrganizationGrid({
  children,
  featured,
}: {
  children: ReactNode;
  featured?: boolean;
}) {
  return (
    <ul
      role="list"
      className={styles.grid}
      data-featured={featured || undefined}
    >
      {children}
    </ul>
  );
}

export function WssOrganization({
  children,
  mark,
  rank,
  baseUrl,
}: {
  children: ReactNode;
  mark: string;
  rank?: string;
  baseUrl?: string;
}) {
  return (
    <li className={styles.organization}>
      <Image
        src={resolveMdxSrc(mark, baseUrl)}
        alt=""
        width={144}
        height={104}
        className={styles.mark}
        unoptimized
      />
      <span dir="ltr" lang="en" className={styles.name}>
        {children}
      </span>
      {rank ? (
        <span className={styles.rank}>
          <span className="sr-only">رتبۀ QS </span>
          {rank}
        </span>
      ) : null}
    </li>
  );
}
