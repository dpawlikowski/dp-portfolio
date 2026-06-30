import type { Metadata } from "next";
import PageLayout from "@/components/ui/PageLayout";
import Eyebrow from "@/components/ui/Eyebrow";
import { CONTACT } from "@/lib/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Contact — Dominik Pawlikowski",
  description: "Senior Frontend & Product Engineer. Based in Poland. Available for new opportunities.",
};

export default function ContactPage() {
  return (
    <PageLayout trail={[{ label: "Contact" }]}>
      <Eyebrow index="06" label="Contact" />

      <div className={`${styles.header} reveal`}>
        <h1 className={styles.headline} style={{ whiteSpace: "pre-line" }}>{CONTACT.name}</h1>
        <p className={styles.title}>{CONTACT.title}</p>
      </div>

      <nav className={`${styles.links} reveal`} data-delay="80" aria-label="Contact links">
        {CONTACT.links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.href.startsWith("http") ? "_blank" : undefined}
            rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
            download={link.download}
            className={styles.link}
          >
            <span className={styles.linkLabel}>{link.label}</span>
            <span className={styles.linkArrow} aria-hidden="true">{link.download ? "↓" : "↗"}</span>
          </a>
        ))}
      </nav>

      <p className={`${styles.availability} reveal`} data-delay="160" style={{ whiteSpace: "pre-line" }}>{CONTACT.availability}</p>
    </PageLayout>
  );
}
