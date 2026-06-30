"use client";

import { useReveal } from "./useReveal";
import { CONTACT } from "@/lib/content";
import s from "./chapter.module.css";
import styles from "./ChapterContact.module.css";

export default function ChapterContact() {
  const ref = useReveal();
  return (
    <section className={s.chapter} id="contact" data-name="Contact" ref={ref as React.RefObject<HTMLElement>}>
      <div className={s.scrim} />
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`}>
            {CONTACT.eyebrow} <span className={s.eyebrowSub}>{CONTACT.eyebrowSub}</span>
          </p>
        </div>
        <h2 className={`${s.hLg} reveal`} style={{ whiteSpace: "pre-line" }}>{CONTACT.name}</h2>
        <p className={`${s.lead} reveal reveal-blur`} style={{ marginTop: 14 }}>{CONTACT.title}</p>
        <nav className={`${styles.links} reveal reveal-left`} aria-label="Social links">
          {CONTACT.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
              download={link.download}
              className={styles.link}
            >
              {link.label} <span className={styles.ar} aria-hidden="true">{link.download ? "↓" : "↗"}</span>
            </a>
          ))}
        </nav>
        <p className={`${s.meta} reveal reveal-blur`} style={{ marginTop: 30 }}>{CONTACT.availability}</p>
      </div>
    </section>
  );
}
