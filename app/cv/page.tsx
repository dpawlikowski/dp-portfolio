import type { Metadata } from "next";
import PageLayout from "@/components/ui/PageLayout";
import Eyebrow from "@/components/ui/Eyebrow";
import { CV } from "@/lib/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "CV — Dominik Pawlikowski",
  description: "Senior Frontend & Product Engineer. 10+ years of experience across Enterprise, Gaming, DeFi and AI.",
};

export default function CVPage() {
  return (
    <PageLayout trail={[{ label: "CV" }]}>
      <Eyebrow index="05" label="CV" />

      <div className={`${styles.header} reveal`}>
        <h1 className={styles.headline}>Dominik Pawlikowski</h1>
        <p className={styles.title}>Senior Frontend & Product Engineer</p>
        <a href="/cv/CV%20Dominik%20Pawlikowski.pdf" download="CV-Dominik-Pawlikowski.pdf" className={styles.download}>
          Download PDF ↓
        </a>
      </div>

      <div className={`${styles.columns} reveal`} data-delay="100">
        {/* Left column — Experience + Education */}
        <div>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Experience</h2>
            <div className={styles.timeline}>
              {CV.experience.map((item) => (
                <div key={item.period} className={styles.timelineItem}>
                  <span className={styles.period}>{item.period}</span>
                  <div>
                    <p className={styles.jobTitle}>{item.title}</p>
                    {item.company && <p className={styles.company}>{item.company}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Education</h2>
            <div className={styles.timeline}>
              {CV.education.map((item) => (
                <div key={item.period} className={styles.timelineItem}>
                  <span className={styles.period}>{item.period}</span>
                  <div>
                    <p className={styles.jobTitle}>{item.title}</p>
                    {item.institution && <p className={styles.company}>{item.institution}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right column — Skills */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Skills</h2>
          <div className={styles.skills}>
            {CV.skills.map((skill) => (
              <div key={skill.name} className={styles.skill}>
                <div className={styles.skillHead}>
                  <span className={styles.skillName}>{skill.name}</span>
                  <span className={styles.skillPct}>{skill.pct}%</span>
                </div>
                <div className={styles.bar} aria-hidden="true">
                  <div className={styles.barFill} style={{ width: `${skill.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
