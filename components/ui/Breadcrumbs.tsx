import TransitionLink from "./TransitionLink";
import styles from "./Breadcrumbs.module.css";

export interface Crumb {
  label: string;
  href?: string;
}

/* Mono-uppercase trail matching the chapter eyebrow style. One shared
   component so every static page (about/cv/case-studies/...) gets the
   same trail instead of each page hand-rolling its own "← Back" link. */
export default function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const items: Crumb[] = [{ label: "DP", href: "/" }, ...trail];

  return (
    <nav className={styles.trail} aria-label="Breadcrumb">
      <ol className={styles.list}>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className={styles.item}>
              {item.href && !isLast ? (
                <TransitionLink href={item.href} className={styles.crumb}>
                  {item.label}
                </TransitionLink>
              ) : (
                <span className={`${styles.crumb} ${isLast ? styles.current : ""}`} aria-current={isLast ? "page" : undefined}>
                  {item.label}
                </span>
              )}
              {!isLast && <span className={styles.sep} aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
