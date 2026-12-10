import type { ReactNode } from "react";
import Image from "next/image";

import { resolveMdxSrc } from "./mdx-image";
import styles from "./wss-speaker.module.css";

interface WssSpeakerProps {
  name: string;
  role: string;
  institution: string;
  institutionLogo: string;
  portrait: string;
  seminar: string;
  topics: string[];
  careerLabel: string;
  career: string[];
  baseUrl?: string;
  children: ReactNode;
}

export function WssSpeaker({
  name,
  role,
  institution,
  institutionLogo,
  portrait,
  seminar,
  topics,
  careerLabel,
  career,
  baseUrl,
  children,
}: WssSpeakerProps) {
  return (
    <section className={styles.card} lang="en" dir="ltr" aria-label={name}>
      <div className={styles.header}>
        <Image
          src={resolveMdxSrc(portrait, baseUrl)}
          alt={`Portrait of ${name}`}
          width={96}
          height={96}
          className={styles.portrait}
        />
        <div className={styles.identity}>
          {children}
          <p className={styles.role}>{role}</p>
          <div className={styles.institution}>
            <Image
              src={resolveMdxSrc(institutionLogo, baseUrl)}
              alt=""
              width={22}
              height={22}
              className={styles.logo}
            />
            <span>{institution}</span>
          </div>
        </div>
      </div>

      <p className={styles.seminar}>{seminar}</p>
      <ul className={styles.topics} aria-label="Seminar topics">
        {topics.map((topic) => (
          <li key={topic}>{topic}</li>
        ))}
      </ul>

      <details className={styles.career}>
        <summary>{careerLabel}</summary>
        <ol>
          {career.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </details>
    </section>
  );
}
