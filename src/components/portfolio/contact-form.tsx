import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { messages } from "@/lib/localization";
import { prepareContact, type ContactValues } from "@/lib/portfolio";
import { usePreferences } from "./preferences-context";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mppdgwgd";

export function ContactForm() {
  const { language } = usePreferences();
  const copy = messages[language].contact;
  const [errors, setErrors] = useState<Partial<Record<keyof ContactValues, string>>>({});
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInProgress.current) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      subject: String(data.get("subject") ?? ""),
      message: String(data.get("message") ?? ""),
    };
    const result = prepareContact(values);
    setStatus(null);
    if (!result.validation.success) {
      const nextErrors: Partial<Record<keyof ContactValues, string>> = {};
      for (const issue of result.validation.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email" || key === "subject" || key === "message") {
          nextErrors[key] =
            issue.message === messages.fr.contact.errors[key] ? copy.errors[key] : issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    submissionInProgress.current = true;
    setIsSubmitting(true);
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(result.validation.data),
      });

      if (!response.ok) {
        console.error("Formspree rejected the contact form submission.", {
          status: response.status,
        });
        setStatus({ type: "error", message: copy.sendError });
        return;
      }

      form.reset();
      setStatus({ type: "success", message: copy.success });
    } catch (error) {
      console.error("Unable to reach Formspree while submitting the contact form.", error);
      setStatus({ type: "error", message: copy.networkError });
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  }
  function fieldError(key: keyof ContactValues) {
    return errors[key] ? (
      <p id={`${key}-error`} className="field-error">
        {errors[key]}
      </p>
    ) : null;
  }
  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="name">
            {copy.name} <span aria-hidden="true">*</span>
          </label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder={copy.namePlaceholder}
            required
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {fieldError("name")}
        </div>
        <div className="form-field">
          <label htmlFor="email">
            {copy.email} <span aria-hidden="true">*</span>
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={copy.emailPlaceholder}
            required
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {fieldError("email")}
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="subject">
          {copy.subject} <span aria-hidden="true">*</span>
        </label>
        <Input
          id="subject"
          name="subject"
          placeholder={copy.subjectPlaceholder}
          required
          aria-invalid={!!errors.subject}
          aria-describedby={errors.subject ? "subject-error" : undefined}
        />
        {fieldError("subject")}
      </div>
      <div className="form-field">
        <label htmlFor="message">
          {copy.message} <span aria-hidden="true">*</span>
        </label>
        <Textarea
          id="message"
          name="message"
          placeholder={copy.messagePlaceholder}
          required
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
        />
        {fieldError("message")}
      </div>
      {status && (
        <p className="form-status" role={status.type === "error" ? "alert" : "status"}>
          {status.message}
        </p>
      )}
      <div className="form-bottom">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              {copy.sending} <LoaderCircle className="motion-safe:animate-spin" />
            </>
          ) : (
            <>
              {copy.send} <ArrowUpRight />
            </>
          )}
        </Button>
        <p>{copy.delivery}</p>
      </div>
    </form>
  );
}
