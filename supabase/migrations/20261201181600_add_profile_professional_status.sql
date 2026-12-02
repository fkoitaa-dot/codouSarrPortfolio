alter table public.profile
  add column professional_status text null,
  add column show_professional_status boolean not null default true,
  add constraint profile_professional_status_check
    check (
      professional_status is null
      or professional_status in ('employed', 'intern', 'available', 'freelance')
    );
