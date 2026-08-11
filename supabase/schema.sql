create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  frequency text not null check (frequency in ('daily','weekly','monthly','quarterly','yearly')),
  status text not null default 'todo' check (status in ('todo','in_progress','done')),
  due_date date,
  reminder_at timestamptz,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_due_date_idx on public.tasks(due_date);
create index if not exists tasks_frequency_idx on public.tasks(frequency);
create index if not exists tasks_status_idx on public.tasks(status);

alter table public.tasks enable row level security;

-- For a single-user/private first version, these policies allow access through
-- the public anon key. If you add Supabase Auth later, replace these with
-- user_id-based policies.
create policy "Allow anonymous read tasks"
  on public.tasks for select using (true);

create policy "Allow anonymous insert tasks"
  on public.tasks for insert with check (true);

create policy "Allow anonymous update tasks"
  on public.tasks for update using (true) with check (true);

create policy "Allow anonymous delete tasks"
  on public.tasks for delete using (true);

insert into public.tasks (title, description, frequency, status, due_date, position)
values
('Check editor submissions', 'Review all editor submissions and provide feedback before 6 PM.', 'daily', 'todo', current_date, 1),
('Send client revisions', 'Send the final revisions to the client and confirm receipt.', 'daily', 'done', current_date, 2),
('Review payroll', 'Check this week''s payroll calculations and ensure accuracy.', 'weekly', 'todo', current_date, 3),
('Plan content for social media', 'Outline content ideas and schedule posts for this week.', 'weekly', 'in_progress', current_date + 1, 4),
('Review business finances', 'Look over revenue, expenses, and cash flow.', 'monthly', 'todo', current_date + 5, 5);
