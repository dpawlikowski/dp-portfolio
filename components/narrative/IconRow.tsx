import type { ReactNode } from "react";
import styles from "./IconRow.module.css";

export type IconRowItem = { label: string; icon: ReactNode };

export default function IconRow({ items, baseDelay = 160, step = 140 }: {
  items: IconRowItem[];
  baseDelay?: number;
  step?: number;
}) {
  return (
    <div className={styles.flow}>
      {items.map((item, i) => (
        <div
          key={item.label}
          className={`${styles.flowStep} reveal reveal-scale`}
          data-delay={String(baseDelay + i * step)}
        >
          <div className={styles.flowCard}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" width={28} height={28}>
              {item.icon}
            </svg>
          </div>
          <span className={styles.flowLabel}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
