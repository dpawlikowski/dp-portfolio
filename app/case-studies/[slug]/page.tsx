import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageLayout from "@/components/ui/PageLayout";
import Eyebrow from "@/components/ui/Eyebrow";
import Carousel from "@/components/ui/Carousel";
import { CASE_STUDIES, getCaseStudy } from "@/lib/caseStudies";
import styles from "./page.module.css";

export function generateStaticParams() {
  return CASE_STUDIES.map((cs) => ({ slug: cs.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) return {};
  return {
    title: `${cs.project} — Dominik Pawlikowski`,
    description: cs.description,
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();

  return (
    <PageLayout trail={[{ label: "Case Studies", href: "/case-studies" }, { label: cs.project }]}>
      <Eyebrow index="03" label={cs.domain} />

      {/* spec sec 8 — lead with the provocative question, company comes after */}
      <div className={`${styles.header} reveal`}>
        <h1 className={styles.headline}>{cs.question}</h1>
        <p className={styles.company}>{cs.project} — {cs.company}</p>
      </div>

      {cs.screenshots && cs.screenshots.length > 0 && (
        <Carousel slides={cs.screenshots} />
      )}

      {cs.url && (
        <div className={`${styles.projectLink} reveal`}>
          <a href={cs.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
            View live product →
          </a>
        </div>
      )}

      <div className={styles.narrative}>
        <section className={`${styles.section} reveal`} data-delay="0">
          <h2 className={styles.sectionTitle}>01 — Problem</h2>
          <p className={styles.sectionText}>{cs.challenge}</p>
        </section>

        <section className={`${styles.section} reveal`} data-delay="0">
          <h2 className={styles.sectionTitle}>02 — Constraints</h2>
          <ul className={styles.roleList}>
            {cs.constraints.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>

        <section className={`${styles.section} reveal`} data-delay="0">
          <h2 className={styles.sectionTitle}>03 — Architecture</h2>
          <p className={styles.sectionText}>{cs.architecture}</p>
          <div className={styles.techGrid}>
            {cs.technologies.map((t) => (
              <span key={t} className={styles.tech}>{t}</span>
            ))}
          </div>
        </section>

        <section className={`${styles.section} reveal`} data-delay="0">
          <h2 className={styles.sectionTitle}>04 — Solution</h2>
          <p className={styles.sectionText}>{cs.solution}</p>
          <ul className={styles.roleList}>
            {cs.role.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>

        <section className={`${styles.section} reveal`} data-delay="0">
          <h2 className={styles.sectionTitle}>05 — Outcome</h2>
          <div className={styles.results}>
            {cs.results.map((r) => (
              <div key={r.label} className={styles.result}>
                <span className={styles.resultValue}>{r.value}</span>
                <span className={styles.resultLabel}>{r.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
