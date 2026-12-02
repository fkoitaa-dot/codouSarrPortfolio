import { z } from "zod";

export const contactMessagesChangedEvent = "coco-contact-messages-changed";

export const contactMessageSubmissionSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(320),
    subject: z.string().trim().min(1).max(180),
    message: z.string().trim().min(1).max(5000),
    contact_reference: z.string().max(200).default(""),
  })
  .strict();

export const contactMessageRecordSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  subject: z.string(),
  message: z.string(),
  is_read: z.boolean(),
  created_at: z.string().refine((value) => Number.isFinite(Date.parse(value))),
});

export type ContactMessageRecord = z.infer<typeof contactMessageRecordSchema>;
