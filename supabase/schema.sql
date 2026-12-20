-- Procurement & Store Management System
-- Run in Supabase SQL Editor. Auth users must be created through Supabase Auth.
create extension if not exists pgcrypto;

create type public.app_role as enum ('Admin','Purchase','Store');
create type public.account_status as enum ('Active','Inactive');
create type public.order_status as enum ('Pending','Assigned','In Progress','Received','Cancelled');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  user_code text unique not null,
  full_name text not null,
  employee_id text,
  username text unique not null,
  email text,
  mobile text,
  department text not null check (department in ('Administration','Purchase','Store')),
  role public.app_role not null default 'Store',
  status public.account_status not null default 'Active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  item_code text unique not null,
  item_name text not null,
  origin text,
  uom text not null,
  category text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  supplier_code text unique not null,
  supplier_name text not null,
  contact_number text,
  email text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null,
  created_by uuid not null references public.profiles(id) on delete restrict,
  branch_name text not null,
  department text not null,
  item_id uuid references public.items(id),
  requested_qty numeric(14,3) not null check(requested_qty > 0),
  received_qty numeric(14,3) not null default 0,
  status public.order_status not null default 'Pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  po_no text unique not null,
  supplier_id uuid references public.suppliers(id),
  store_order_id uuid references public.store_orders(id),
  status text not null default 'Draft',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  employee_id text,
  action text not null,
  entity_type text,
  entity_id text,
  previous_value jsonb,
  updated_value jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.current_role()
returns public.app_role language sql stable security definer set search_path=public
as $$ select role from public.profiles where id=auth.uid() and status='Active' $$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select coalesce(public.current_role()='Admin',false) $$;

alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.suppliers enable row level security;
alter table public.store_orders enable row level security;
alter table public.purchase_orders enable row level security;
alter table public.activity_logs enable row level security;
alter table public.notifications enable row level security;

create policy "profiles admin all or self read" on public.profiles for select to authenticated
using (public.is_admin() or id=auth.uid());
create policy "profiles admin insert" on public.profiles for insert to authenticated
with check (public.is_admin());
create policy "profiles admin update" on public.profiles for update to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "items visible to signed in" on public.items for select to authenticated using (public.current_role() is not null);
create policy "items admin purchase write" on public.items for all to authenticated
using (public.current_role() in ('Admin','Purchase')) with check (public.current_role() in ('Admin','Purchase'));

create policy "suppliers admin purchase read" on public.suppliers for select to authenticated
using (public.current_role() in ('Admin','Purchase'));
create policy "suppliers admin purchase write" on public.suppliers for all to authenticated
using (public.current_role() in ('Admin','Purchase')) with check (public.current_role() in ('Admin','Purchase'));

create policy "store orders scoped read" on public.store_orders for select to authenticated
using (public.is_admin() or public.current_role()='Purchase' or created_by=auth.uid());
create policy "store orders store create" on public.store_orders for insert to authenticated
with check (public.current_role() in ('Admin','Store') and created_by=auth.uid());
create policy "store orders authorized update" on public.store_orders for update to authenticated
using (public.is_admin() or public.current_role()='Purchase' or (created_by=auth.uid() and status='Pending'))
with check (public.is_admin() or public.current_role()='Purchase' or created_by=auth.uid());
create policy "store orders admin delete" on public.store_orders for delete to authenticated using (public.is_admin());

create policy "purchase orders admin purchase" on public.purchase_orders for select to authenticated
using (public.current_role() in ('Admin','Purchase'));
create policy "purchase orders admin purchase insert" on public.purchase_orders for insert to authenticated
with check (public.current_role() in ('Admin','Purchase'));
create policy "purchase orders admin purchase update" on public.purchase_orders for update to authenticated
using (public.current_role() in ('Admin','Purchase')) with check (public.current_role() in ('Admin','Purchase'));

create policy "activity admin read" on public.activity_logs for select to authenticated using (public.is_admin());
create policy "activity authenticated insert" on public.activity_logs for insert to authenticated with check (actor_id=auth.uid());
create policy "notifications own or admin" on public.notifications for select to authenticated using (user_id=auth.uid() or public.is_admin());
create policy "notifications own update" on public.notifications for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

-- Enable realtime for operational tables.
alter publication supabase_realtime add table public.store_orders;
alter publication supabase_realtime add table public.notifications;

-- IMPORTANT: Create initial Auth users in Supabase Dashboard > Authentication > Users,
-- then create matching profile rows as Admin using a trusted server/admin workflow.
-- Never put the Supabase service_role key in this browser application.