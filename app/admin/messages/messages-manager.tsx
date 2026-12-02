"use client";

import { useState } from "react";

import {
  contactMessagesChangedEvent,
  type ContactMessageRecord,
} from "../../_lib/contact-messages";
import styles from "../admin.module.css";
import { deleteContactMessage, setContactMessageReadStatus } from "./actions";

function formatReceivedAt(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Dakar",
  }).format(new Date(value));
}

export function ContactMessagesManager({
  messages: initialMessages,
}: {
  messages: ContactMessageRecord[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  async function toggleReadStatus(message: ContactMessageRecord) {
    setPendingId(message.id);
    setFeedback(null);

    try {
      const result = await setContactMessageReadStatus(message.id, !message.is_read);
      setFeedback({ type: result.status, message: result.message });
      if (result.status === "success") {
        setMessages((currentMessages) =>
          currentMessages.map((current) =>
            current.id === message.id ? { ...current, is_read: !message.is_read } : current,
          ),
        );
        window.dispatchEvent(new Event(contactMessagesChangedEvent));
      }
    } catch (error) {
      console.error("Unable to update a contact message read status.", error);
      setFeedback({ type: "error", message: "Le statut du message n’a pas pu être modifié." });
    } finally {
      setPendingId(null);
    }
  }

  async function removeMessage(message: ContactMessageRecord) {
    if (!window.confirm(`Supprimer le message de ${message.name} ?`)) return;

    setPendingId(message.id);
    setFeedback(null);
    try {
      const result = await deleteContactMessage(message.id);
      setFeedback({ type: result.status, message: result.message });
      if (result.status === "success") {
        setMessages((currentMessages) =>
          currentMessages.filter((current) => current.id !== message.id),
        );
        window.dispatchEvent(new Event(contactMessagesChangedEvent));
      }
    } catch (error) {
      console.error("Unable to delete a contact message.", error);
      setFeedback({ type: "error", message: "Le message n’a pas pu être supprimé." });
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section aria-label="Messages reçus">
      {feedback ? (
        <p
          className={feedback.type === "error" ? styles["notice"] : styles["formSuccess"]}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      ) : null}
      {messages.length === 0 ? (
        <p className={`${styles["panel"]} ${styles["emptyState"]}`} role="status">
          Aucun message reçu pour le moment.
        </p>
      ) : (
        <div className={styles["contactMessageList"]}>
          {messages.map((message) => {
            const isPending = pendingId === message.id;
            return (
              <article
                className={`${styles["contactMessageCard"]}${message.is_read ? "" : ` ${styles["contactMessageUnread"]}`}`}
                key={message.id}
              >
                <header className={styles["contactMessageHeader"]}>
                  <div className={styles["contactMessageIdentity"]}>
                    <span
                      className={`${styles["statusBadge"]}${message.is_read ? "" : ` ${styles["statusPublished"]}`}`}
                    >
                      {message.is_read ? "Lu" : "Non lu"}
                    </span>
                    <h2 className={styles["contactMessageSubject"]}>{message.subject}</h2>
                    <p className={styles["contactMessageSender"]}>
                      {message.name} · <a href={`mailto:${message.email}`}>{message.email}</a>
                    </p>
                  </div>
                  <time className={styles["contactMessageDate"]} dateTime={message.created_at}>
                    {formatReceivedAt(message.created_at)}
                  </time>
                </header>
                <p className={styles["contactMessageBody"]}>{message.message}</p>
                <div className={styles["contactMessageActions"]}>
                  <button
                    className={styles["secondaryButton"]}
                    type="button"
                    onClick={() => void toggleReadStatus(message)}
                    disabled={pendingId !== null}
                  >
                    {isPending
                      ? "Enregistrement…"
                      : message.is_read
                        ? "Marquer non lu"
                        : "Marquer lu"}
                  </button>
                  <button
                    className={styles["secondaryButton"]}
                    type="button"
                    onClick={() => void removeMessage(message)}
                    disabled={pendingId !== null}
                  >
                    {isPending ? "Enregistrement…" : "Supprimer"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
