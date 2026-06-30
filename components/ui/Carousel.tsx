"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./Carousel.module.css";

interface Slide {
  src: string;
  caption: string;
}

export default function Carousel({ slides }: { slides: Slide[] }) {
  const [idx, setIdx] = useState(0);

  const prev = () => setIdx((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIdx((i) => (i + 1) % slides.length);

  return (
    <div className={styles.root}>
      <div className={styles.track}>
        <Image
          key={idx}
          src={slides[idx].src}
          alt={slides[idx].caption}
          width={1280}
          height={720}
          className={styles.image}
          unoptimized
        />
      </div>

      <div className={styles.bar}>
        <span className={styles.caption}>{slides[idx].caption}</span>
        <div className={styles.controls}>
          <button className={styles.btn} onClick={prev} aria-label="Previous">←</button>
          <span className={styles.counter}>
            {String(idx + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <button className={styles.btn} onClick={next} aria-label="Next">→</button>
        </div>
      </div>

      <div className={styles.dots}>
        {slides.map((_, i) => (
          <button
            key={i}
            className={`${styles.dot} ${i === idx ? styles.dotActive : ""}`}
            onClick={() => setIdx(i)}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
