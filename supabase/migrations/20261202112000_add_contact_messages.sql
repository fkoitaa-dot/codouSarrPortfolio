create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  sender_ip_hash text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  constraint contact_messages_name_length
    check (char_length(btrim(name)) between 1 and 120),
  constraint contact_messages_email_format
    check (char_length(email) between 3 and 320 and email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  constraint contact_messages_subject_length
    check (char_length(btrim(subject)) between 1 and 180),
  constraint contact_messages_message_length
    check (char_length(btrim(message)) between 1 and 5000),
  constraint contact_messages_sender_ip_hash_format
    check (sender_ip_hash ~ '^[0-9a-f]{64}$')
);

create index contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

create index contact_messages_sender_rate_limit_idx
  on public.contact_messages (sender_ip_hash, created_at desc);

create index contact_messages_unread_created_at_idx
  on public.contact_messages (created_at desc)
  where is_read = false;

alter table public.contact_messages enable row level security;

revoke all on table public.contact_messages from public, anon, authenticated, service_role;
grant insert (name, email, subject, message, sender_ip_hash)
  on table public.contact_messages to service_role;
grant select (sender_ip_hash, created_at)
  on table public.contact_messages to service_role;
grant select (id, name, email, subject, message, is_read, created_at)
  on table public.contact_messages to authenticated;
grant delete on table public.contact_messages to authenticated;
grant update (is_read) on table public.contact_messages to authenticated;

create policy "contact_messages_admin_read"
  on public.contact_messages
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "contact_messages_admin_update_read_status"
  on public.contact_messages
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "contact_messages_admin_delete"
  on public.contact_messages
  for delete
  to authenticated
  using ((select public.is_admin()));
