import Breadcrumbs, { type Crumb } from "./Breadcrumbs";
import PageReveal from "./PageReveal";
import styles from "./PageLayout.module.css";

interface PageLayoutProps {
  children: React.ReactNode;
  trail?: Crumb[];
}

export default function PageLayout({ children, trail }: PageLayoutProps) {
  return (
    <main id="main-content" className={styles.main}>
      <PageReveal />
      <div className={styles.inner}>
        {trail && <Breadcrumbs trail={trail} />}
        {children}
      </div>
    </main>
  );
}
