"use client";

import { useReveal } from "@/components/narrative/useReveal";
import styles from "./page.module.css";

export default function StackReveal({ stack }: { stack: Record<string, readonly string[]> }) {
  const ref = useReveal();

  return (
    <div className={styles.stack} ref={ref as React.RefObject<HTMLDivElement>}>
      <div className="reveal">
        <p className={styles.stackTitle}>Tech stack</p>
      </div>
      <div className={styles.stackGrid}>
        {Object.entries(stack).map(([category, items]) => (
          <div key={category} className="reveal">
            <p className={styles.stackCat}>{category}</p>
            <ul className={styles.stackList}>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
