create table public.personal_learning_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  resource_type text not null,
  external_url text,
  module_name text,
  topic text,
  skill text,
  added_on date not null default current_date,
  personal_notes text,
  file_path text,
  file_name text,
  file_size_bytes bigint,
  file_mime_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint personal_learning_resources_title_not_blank
    check (length(btrim(title)) > 0),
  constraint personal_learning_resources_type_valid
    check (
      resource_type in (
        'file',
        'youtube',
        'article',
        'tutorial',
        'training_platform',
        'website',
        'other'
      )
    ),
  constraint personal_learning_resources_url_https
    check (external_url is null or external_url ~ '^https://[^[:space:]]+$'),
  constraint personal_learning_resources_file_size
    check (file_size_bytes is null or file_size_bytes between 1 and 10485760),
  constraint personal_learning_resources_file_type
    check (
      file_mime_type is null
      or file_mime_type in (
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'image/jpeg',
        'image/png'
      )
    ),
  constraint personal_learning_resources_file_pair
    check (
      (file_path is null) = (file_name is null)
      and (file_path is null) = (file_size_bytes is null)
      and (file_path is null) = (file_mime_type is null)
    ),
  constraint personal_learning_resources_file_path
    check (
      file_path is null
      or file_path ~ (
        '^resources/' || id::text
        || '/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(pdf|doc|docx|ppt|pptx|xls|xlsx|jpg|jpeg|png)$'
      )
    ),
  constraint personal_learning_resources_source_valid
    check (
      (
        resource_type = 'file'
        and external_url is null
        and file_path is not null
        and file_name is not null
        and file_size_bytes is not null
        and file_mime_type is not null
      )
      or (
        resource_type <> 'file'
        and external_url is not null
        and file_path is null
        and file_name is null
        and file_size_bytes is null
        and file_mime_type is null
      )
    )
);

create index personal_learning_resources_added_on
  on public.personal_learning_resources (added_on desc);

create index personal_learning_resources_module_topic
  on public.personal_learning_resources (module_name, topic);

alter table public.personal_learning_resources enable row level security;

revoke all on public.personal_learning_resources from anon, authenticated;
grant select, insert, update, delete on public.personal_learning_resources to authenticated;

create policy personal_learning_resources_admin_manage
  on public.personal_learning_resources
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create trigger personal_learning_resources_updated_at
  before update on public.personal_learning_resources
  for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'coco-learning-resources',
  'coco-learning-resources',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png'
  ]::text[]
);

create policy coco_learning_resources_admin_manage
  on storage.objects
  for all
  to authenticated
  using (
    bucket_id = 'coco-learning-resources'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'coco-learning-resources'
    and (select public.is_admin())
  );
