create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'staff', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role in ('staff', 'admin')
  );
$$;

revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('CT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))),
  owner_id uuid not null references public.profiles (id) on delete restrict,
  status text not null default 'submitted'
    check (status in ('submitted', 'under_review', 'correction_required', 'processing', 'completed', 'cancelled')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  application_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index applications_owner_created_idx on public.applications (owner_id, created_at desc);
create index applications_status_idx on public.applications (status);

create table public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  changed_by uuid references public.profiles (id) on delete set null,
  from_status text,
  to_status text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index application_status_history_application_idx
  on public.application_status_history (application_id, created_at desc);

create or replace function public.record_application_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.application_status_history (application_id, changed_by, to_status, note)
    values (new.id, auth.uid(), new.status, 'Application submitted');
  elsif old.status is distinct from new.status then
    insert into public.application_status_history (application_id, changed_by, from_status, to_status)
    values (new.id, auth.uid(), old.status, new.status);
  end if;

  return new;
end;
$$;

create trigger applications_record_status_change
  after insert or update on public.applications
  for each row execute procedure public.record_application_status_change();

create or replace function public.set_application_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger applications_set_updated_at
  before update on public.applications
  for each row execute procedure public.set_application_updated_at();

create table public.application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  uploaded_by uuid not null references public.profiles (id) on delete restrict,
  object_path text not null unique,
  file_name text not null,
  content_type text not null,
  file_size bigint not null check (file_size > 0),
  status text not null default 'uploaded'
    check (status in ('uploaded', 'under_review', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index application_documents_application_idx on public.application_documents (application_id);

create table public.application_payments (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete restrict,
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null default 'NGN',
  provider text,
  provider_reference text unique,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'refunded')),
  created_at timestamptz not null default now()
);

create index application_payments_application_idx on public.application_payments (application_id);

alter table public.profiles enable row level security;
alter table public.applications enable row level security;
alter table public.application_status_history enable row level security;
alter table public.application_documents enable row level security;
alter table public.application_payments enable row level security;

revoke all on public.profiles, public.applications, public.application_status_history,
  public.application_documents, public.application_payments from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant select, insert, update on public.applications to authenticated;
grant select on public.application_status_history to authenticated;
grant select, insert, update on public.application_documents to authenticated;
grant select on public.application_payments to authenticated;

create policy "Profiles visible to owner and staff"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));

create policy "Owners update their profile details"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Customers create their own applications"
  on public.applications for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and status = 'submitted'
    and payment_status = 'pending'
  );

create policy "Owners and staff read applications"
  on public.applications for select to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_staff()));

create policy "Staff update applications"
  on public.applications for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Owners and staff read application history"
  on public.application_status_history for select to authenticated
  using (
    exists (
      select 1 from public.applications
      where applications.id = application_status_history.application_id
        and (applications.owner_id = (select auth.uid()) or (select public.is_staff()))
    )
  );

create policy "Owners and staff read application documents"
  on public.application_documents for select to authenticated
  using (
    exists (
      select 1 from public.applications
      where applications.id = application_documents.application_id
        and (applications.owner_id = (select auth.uid()) or (select public.is_staff()))
    )
  );

create policy "Customers add documents to their own applications"
  on public.application_documents for insert to authenticated
  with check (
    uploaded_by = (select auth.uid())
    and status = 'uploaded'
    and exists (
      select 1 from public.applications
      where applications.id = application_documents.application_id
        and applications.owner_id = (select auth.uid())
    )
  );

create policy "Staff update application documents"
  on public.application_documents for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Owners and staff read application payments"
  on public.application_payments for select to authenticated
  using (
    exists (
      select 1 from public.applications
      where applications.id = application_payments.application_id
        and (applications.owner_id = (select auth.uid()) or (select public.is_staff()))
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'application-documents',
  'application-documents',
  false,
  20971520,
  array['image/jpeg', 'image/png', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Customers upload files to their own applications"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'application-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.applications
      where applications.id::text = (storage.foldername(name))[2]
        and applications.owner_id = (select auth.uid())
    )
  );

create policy "Owners and staff read application files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'application-documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (
        (select public.is_staff())
        and exists (
          select 1 from public.applications
          where applications.id::text = (storage.foldername(name))[2]
        )
      )
    )
  );
