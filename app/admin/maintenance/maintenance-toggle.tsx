"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import styles from "../admin.module.css";
import { setMaintenanceAction } from "./actions";

export function MaintenanceToggle({ initialEnabled }: { initialEnabled: boolean }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  function toggle() {
    const nextEnabled = !enabled;
    const confirmed =
      !nextEnabled ||
      window.confirm(
        "Activer la maintenance ? Les visiteurs ne pourront plus accéder au portfolio jusqu’à sa désactivation.",
      );
    if (nextEnabled && !confirmed) return;

    setMessage("");
    startTransition(async () => {
      try {
        const result = await setMaintenanceAction(nextEnabled, confirmed);
        setMessage(result.message);
        setFailed(result.status === "error");
        if (result.status === "success") {
          setEnabled(nextEnabled);
          router.refresh();
        }
      } catch (error) {
        console.error("Unexpected error changing maintenance mode.", error);
        setFailed(true);
        setMessage("Le mode maintenance n’a pas pu être modifié. Réessayez.");
      }
    });
  }

  return (
    <section className={styles["panel"]}>
      <div className={styles["maintenanceControl"]}>
        <div>
          <h2 className={styles["formTitle"]}>Mode maintenance</h2>
          <p className={styles["managementDescription"]}>
            {enabled
              ? "Le site public renvoie une page dédiée avec le statut HTTP 503."
              : "Le portfolio public est accessible aux visiteurs."}
          </p>
        </div>
        <button
          className={`${styles["maintenanceSwitch"]}${enabled ? ` ${styles["maintenanceSwitchOn"]}` : ""}`}
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Mode maintenance"
          onClick={toggle}
          disabled={pending}
        >
          <span className={styles["maintenanceSwitchThumb"]} />
          <span>{pending ? "Enregistrement..." : enabled ? "Activée" : "Désactivée"}</span>
        </button>
      </div>
      {message ? (
        <p
          className={failed ? styles["notice"] : styles["formSuccess"]}
          role={failed ? "alert" : "status"}
        >
          {message}
        </p>
      ) : null}
    </section>
  );
}
