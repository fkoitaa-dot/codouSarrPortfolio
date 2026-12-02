"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { prepareContact, type ContactValues } from "@/lib/portfolio";
import { messages } from "../_lib/localization";
import { usePreferences } from "./preferences-provider";

type ContactStatusMessage =
  "success" | "emailError" | "sendError" | "networkError" | "rateLimitError" | "serviceError";

export function LocalizedContactForm() {
  const { language } = usePreferences();
  const copy = messages[language].contact;
  const [errors, setErrors] = useState<Partial<Record<keyof ContactValues, true>>>({});
  const [status, setStatus] = useState<{
    type: "success" | "error" | "partial";
    message: ContactStatusMessage;
  } | null>(null);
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
      const nextErrors: Partial<Record<keyof ContactValues, true>> = {};
      for (const issue of result.validation.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email" || key === "subject" || key === "message") {
          nextErrors[key] = true;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    submissionInProgress.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...result.validation.data,
          contact_reference: String(data.get("contact_reference") ?? ""),
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          setStatus({ type: "error", message: "rateLimitError" });
        } else if (response.status === 503) {
          setStatus({ type: "error", message: "serviceError" });
        } else {
          console.error("The contact message endpoint rejected the submission.", {
            status: response.status,
          });
          setStatus({ type: "error", message: "sendError" });
        }
        return;
      }

      let responseBody: unknown;
      try {
        responseBody = await response.json();
      } catch (error) {
        console.error("The contact message endpoint returned an invalid success response.", error);
        setStatus({ type: "error", message: "sendError" });
        return;
      }

      if (
        response.status !== 201 ||
        typeof responseBody !== "object" ||
        responseBody === null ||
        !("stored" in responseBody) ||
        responseBody.stored !== true ||
        !("emailSent" in responseBody) ||
        typeof responseBody.emailSent !== "boolean"
      ) {
        console.error("The contact message endpoint did not confirm message storage.", {
          status: response.status,
        });
        setStatus({ type: "error", message: "sendError" });
        return;
      }

      form.reset();
      setStatus({
        type: responseBody.emailSent ? "success" : "partial",
        message: responseBody.emailSent ? "success" : "emailError",
      });
    } catch (error) {
      console.error("Unable to reach the contact message endpoint.", error);
      setStatus({ type: "error", message: "networkError" });
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  }

  function fieldError(key: keyof ContactValues) {
    return errors[key] ? (
      <p id={`${key}-error`} className="field-error">
        {copy.errors[key]}
      </p>
    ) : null;
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
      <div className="contact-honeypot" aria-hidden="true">
        <label htmlFor="contact-reference">Contact reference</label>
        <Input
          id="contact-reference"
          name="contact_reference"
          tabIndex={-1}
          autoComplete="new-password"
        />
      </div>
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
            maxLength={120}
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
            maxLength={320}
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
          maxLength={180}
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
          maxLength={5000}
          required
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
        />
        {fieldError("message")}
      </div>
      {status && (
        <p className="form-status" role={status.type === "error" ? "alert" : "status"}>
          {copy[status.message]}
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
