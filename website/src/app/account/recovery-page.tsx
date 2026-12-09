import type { ReactNode } from "react";
import styles from "./recovery.module.css";

export function RecoveryPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className={styles.screen}>
      <div className={styles.content}>
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}
