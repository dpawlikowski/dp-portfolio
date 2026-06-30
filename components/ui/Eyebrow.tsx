import styles from "./Eyebrow.module.css";

interface EyebrowProps {
  index?: string;
  label: string;
}

export default function Eyebrow({ index, label }: EyebrowProps) {
  return (
    <p className={`${styles.eyebrow} reveal`}>
      {index && <span className={styles.idx}>{index}</span>}
      {label}
    </p>
  );
}
