create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_en text,
  issuer text,
  issuer_en text,
  description text,
  description_en text,
  obtained_on date,
  expires_on date,
  verification_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint certifications_name_not_blank check (length(btrim(name)) > 0),
  constraint certifications_dates_valid
    check (expires_on is null or obtained_on is null or expires_on >= obtained_on),
  constraint certifications_verification_url_https
    check (verification_url is null or verification_url ~ '^https://[^[:space:]]+$'),
  constraint certifications_sort_order_nonnegative check (sort_order >= 0)
);

create table public.certification_private (
  certification_id uuid primary key
    references public.certifications(id) on delete cascade,
  credential_id text,
  document_path text,
  document_name text,
  document_size_bytes bigint,
  document_mime_type text,
  document_is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint certification_private_document_pair
    check (
      (document_path is null) = (document_mime_type is null)
      and (document_path is null) = (document_name is null)
      and (document_path is null) = (document_size_bytes is null)
    ),
  constraint certification_private_document_size
    check (document_size_bytes is null or document_size_bytes between 1 and 10485760),
  constraint certification_private_document_type
    check (
      document_mime_type is null
      or document_mime_type in (
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/webp'
      )
    ),
  constraint certification_private_document_path
    check (
      document_path is null
      or document_path ~ (
        '^certifications/' || certification_id::text
        || '/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(pdf|jpg|jpeg|png|webp)$'
      )
    ),
  constraint certification_private_public_document
    check (not document_is_public or document_path is not null)
);

create index certifications_published_order
  on public.certifications (published, sort_order, obtained_on desc);

alter table public.certifications enable row level security;
alter table public.certification_private enable row level security;

create policy certifications_public_read
  on public.certifications
  for select
  to anon, authenticated
  using (published = true or (select public.is_admin()));

create policy certifications_admin_manage
  on public.certifications
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

revoke all on public.certification_private from anon, authenticated;
grant select, insert, update, delete on public.certification_private to authenticated;

create policy certification_private_admin_manage
  on public.certification_private
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.certifications to anon, authenticated;
grant insert, update, delete on public.certifications to authenticated;

drop trigger if exists certifications_updated_at on public.certifications;
create trigger certifications_updated_at
  before update on public.certifications
  for each row execute function public.set_updated_at();

drop trigger if exists certification_private_updated_at on public.certification_private;
create trigger certification_private_updated_at
  before update on public.certification_private
  for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'coco-certification-documents',
  'coco-certification-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']::text[]
);

create policy certification_documents_admin_manage
  on storage.objects
  for all
  to authenticated
  using (
    bucket_id = 'coco-certification-documents'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'coco-certification-documents'
    and (select public.is_admin())
  );
