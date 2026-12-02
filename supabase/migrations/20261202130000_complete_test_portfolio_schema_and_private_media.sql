begin;

alter table public.projects
  add column source_details jsonb
    constraint projects_source_details_object
    check (jsonb_typeof(source_details) = 'object')
    not null default '{}'::jsonb;

alter table public.profile
  add column whatsapp text
    constraint profile_whatsapp_valid
    check (
      whatsapp is null
      or (
        char_length(btrim(whatsapp)) between 1 and 40
        and whatsapp ~ '[0-9]'
        and whatsapp ~ '^[+()0-9[:space:]-]+$'
      )
    );

alter table public.skills
  add column description text
    constraint skills_description_length
    check (description is null or char_length(description) <= 2000),
  add column icon text
    constraint skills_icon_valid
    check (
      icon is null
      or icon in ('', 'communication', 'design', 'video', 'ui', 'ux', 'project', 'code')
    );

alter table public.experiences
  add column kind text default null
    constraint experiences_kind_valid
    check (kind is null or kind in ('experience', 'formation'));

alter table public.profile_private
  add constraint profile_private_cv_path_valid
  check (
    cv_url is null
    or cv_url ~ (
      '^cvs/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.pdf$'
    )
  );

grant select (slug, published, cover_image, gallery, source_details)
  on table public.projects to service_role;
grant select (id, is_primary)
  on table public.profile to service_role;
grant select (profile_id, cv_url)
  on table public.profile_private to service_role;

create table public.site_settings (
  singleton boolean primary key default true check (singleton = true),
  site_name_fr text,
  site_name_en text,
  logo_url text,
  favicon_url text,
  general_info_fr text,
  general_info_en text,
  available_languages text[] not null default array['fr', 'en']::text[],
  seo_title_fr text,
  seo_title_en text,
  seo_description_fr text,
  seo_description_en text,
  og_image_url text,
  social_links jsonb,
  default_theme text not null default 'light',
  maintenance_enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint site_settings_available_languages_valid check (
    cardinality(available_languages) between 1 and 2
    and available_languages <@ array['fr', 'en']::text[]
  ),
  constraint site_settings_social_links_object check (
    social_links is null or jsonb_typeof(social_links) = 'object'
  ),
  constraint site_settings_default_theme_valid check (
    default_theme in ('light', 'dark')
  ),
  constraint site_settings_text_lengths check (
    (site_name_fr is null or char_length(site_name_fr) <= 160)
    and (site_name_en is null or char_length(site_name_en) <= 160)
    and (logo_url is null or char_length(logo_url) <= 2048)
    and (favicon_url is null or char_length(favicon_url) <= 2048)
    and (general_info_fr is null or char_length(general_info_fr) <= 3000)
    and (general_info_en is null or char_length(general_info_en) <= 3000)
    and (seo_title_fr is null or char_length(seo_title_fr) <= 180)
    and (seo_title_en is null or char_length(seo_title_en) <= 180)
    and (seo_description_fr is null or char_length(seo_description_fr) <= 500)
    and (seo_description_en is null or char_length(seo_description_en) <= 500)
    and (og_image_url is null or char_length(og_image_url) <= 2048)
  )
);

alter table public.site_settings enable row level security;

revoke all on table public.site_settings
  from public, anon, authenticated, service_role;

grant select, insert, update
  on table public.site_settings to authenticated;
grant select
  on table public.site_settings to service_role;

create policy site_settings_admin_select
  on public.site_settings
  for select to authenticated
  using ((select public.is_admin()));

create policy site_settings_admin_insert
  on public.site_settings
  for insert to authenticated
  with check ((select public.is_admin()));

create policy site_settings_admin_update
  on public.site_settings
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

insert into public.site_settings (singleton)
values (true)
on conflict (singleton) do nothing;

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values
  (
    'coco-project-images-private',
    'coco-project-images-private',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp']::text[]
  ),
  (
    'coco-profile-images',
    'coco-profile-images',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp']::text[]
  ),
  (
    'coco-profile-files-private',
    'coco-profile-files-private',
    false,
    10485760,
    array['application/pdf']::text[]
  );

create policy coco_project_images_private_admin_insert
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'coco-project-images-private'
    and (select public.is_admin())
    and name like 'projects/%'
  );

create policy coco_profile_images_admin_insert
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'coco-profile-images'
    and (select public.is_admin())
    and name like 'profiles/%'
  );

create policy coco_profile_files_admin_insert
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'coco-profile-files-private'
    and (select public.is_admin())
    and name like 'cvs/%'
  );

commit;
