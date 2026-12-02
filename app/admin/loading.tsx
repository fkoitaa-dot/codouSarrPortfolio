import styles from "./admin.module.css";

export default function AdminLoading() {
  return (
    <main className={styles["mainArea"]}>
      <div className={styles["content"]}>
        <p role="status">Chargement de l’espace administrateur…</p>
      </div>
    </main>
  );
}
