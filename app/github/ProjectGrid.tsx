"use client";

import { useState, useEffect, useCallback } from "react";
import styles from "./page.module.css";

export interface Project {
  name: string;
  problem: string;
  description: string;
  impact: string;
  tags: readonly string[];
  href: string;
  demo?: string;
}

export default function ProjectGrid({ projects }: { projects: readonly Project[] }) {
  const [preview, setPreview] = useState<Project | null>(null);

  const close = useCallback(() => setPreview(null), []);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [preview, close]);

  return (
    <>
      <div className={styles.grid}>
        {projects.map((p, i) => (
          <div key={p.name} className={`${styles.card} reveal`} data-delay={String(i * 100)}>
            <p className={styles.problem}>{p.problem}</p>
            <div className={styles.cardTop}>
              <span className={styles.name}>{p.name}</span>
            </div>
            <p className={styles.desc}>{p.description}</p>
            <div className={styles.tags}>
              {p.tags.map((t) => (
                <span key={t} className={styles.tag}>{t}</span>
              ))}
            </div>
            <span className={styles.impactLine}>{p.impact}</span>
            <div className={styles.actions}>
              <a href={p.href} target="_blank" rel="noopener noreferrer" className={styles.cta}>
                View on GitHub ↗
              </a>
              {p.demo && (
                <button className={styles.ctaPreview} onClick={() => setPreview(p)}>
                  Live Preview ↗
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {preview && (
        <div className={styles.overlay} onClick={close} role="dialog" aria-modal="true" aria-label={`Live preview of ${preview.name}`}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <span className={styles.modalTitle}>{preview.name}</span>
              <div className={styles.modalActions}>
                <a href={preview.demo} target="_blank" rel="noopener noreferrer" className={styles.modalExternal}>
                  Open in new tab ↗
                </a>
                <button className={styles.modalClose} onClick={close} aria-label="Close preview">
                  ✕
                </button>
              </div>
            </div>
            <iframe
              src={preview.demo}
              className={styles.iframe}
              title={`Live demo — ${preview.name}`}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-forms"
            />
          </div>
        </div>
      )}
    </>
  );
}
