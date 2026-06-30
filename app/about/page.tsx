import type { Metadata } from "next";
import TransitionLink from "@/components/ui/TransitionLink";
import PageLayout from "@/components/ui/PageLayout";
import Eyebrow from "@/components/ui/Eyebrow";
import Stat from "@/components/ui/Stat";
import StackReveal from "./StackReveal";
import { ABOUT } from "@/lib/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "About — Dominik Pawlikowski",
  description: ABOUT.bio,
};

export default function AboutPage() {
  return (
    <PageLayout trail={[{ label: "About" }]}>
      <Eyebrow index="02" label="About" />

      <div className={`${styles.header} reveal`}>
        <h1 className={styles.headline}>{ABOUT.headline}</h1>
        <p className={styles.subhead}>{ABOUT.subhead}</p>
      </div>

      <div className={styles.stats}>
        {ABOUT.stats.map((s, i) => (
          <div key={s.label} className="reveal" data-delay={String(i * 80)}>
            <Stat value={s.value} label={s.label} />
          </div>
        ))}
      </div>

      <p className={`${styles.bio} reveal`} data-delay="80">{ABOUT.bio}</p>

      <StackReveal stack={ABOUT.stack} />

      <div className={`${styles.ctas} reveal`} data-delay="120">
        <TransitionLink href={ABOUT.cta.cv.href} className={styles.btn}>
          {ABOUT.cta.cv.label}
        </TransitionLink>
        <a href={ABOUT.cta.pdf.href} className={`${styles.btn} ${styles.btnGhost}`} download="CV-Dominik-Pawlikowski.pdf">
          {ABOUT.cta.pdf.label}
        </a>
      </div>
    </PageLayout>
  );
}
