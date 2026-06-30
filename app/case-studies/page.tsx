import type { Metadata } from "next";
import TransitionLink from "@/components/ui/TransitionLink";
import PageLayout from "@/components/ui/PageLayout";
import Eyebrow from "@/components/ui/Eyebrow";
import { CASE_STUDIES } from "@/lib/caseStudies";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Case Studies — Dominik Pawlikowski",
  description: "Real projects. Real impact. Real results.",
};

export default function CaseStudiesPage() {
  return (
    <PageLayout trail={[{ label: "Case Studies" }]}>
      <Eyebrow index="03" label="Case Studies" />

      <div className={`${styles.header} reveal`}>
        <h1 className={styles.headline}>Selected Case Studies</h1>
        <p className={styles.sub}>Real projects. Real impact. Real results.</p>
      </div>

      <div className={styles.list}>
        {CASE_STUDIES.map((cs, i) => (
          <TransitionLink key={cs.slug} href={`/case-studies/${cs.slug}`} className={`${styles.card} reveal`} data-delay={String(i * 100)} data-cursor="view">
            <div className={styles.cardHead}>
              <span className={styles.idx}>{String(i + 1).padStart(2, "0")}</span>
              <span className={styles.domain}>{cs.domain}</span>
            </div>
            <h2 className={styles.project}>{cs.question}</h2>
            <p className={styles.desc}>{cs.project} — {cs.company}</p>
            <div className={styles.cardFoot}>
              <span className={styles.impact}>{cs.impact}</span>
              <span className={styles.cta}>View case study →</span>
            </div>
          </TransitionLink>
        ))}
      </div>
    </PageLayout>
  );
}
