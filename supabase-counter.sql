-- চাকরির খবর BD — Supabase ভিজিটর কাউন্টার (ঐচ্ছিক; Upstash রুট ব্যবহার করলে লাগবে না)
-- Supabase Dashboard → SQL Editor-এ পুরোটা পেস্ট করে Run করুন।

create table if not exists public.visit_counter (
  id int primary key,
  count bigint not null default 0
);
insert into public.visit_counter (id, count) values (1, 0)
on conflict (id) do nothing;

create or replace function public.increment_visit_counter()
returns bigint
language sql
security definer
as $$
  update public.visit_counter set count = count + 1 where id = 1 returning count;
$$;

-- টেবিলটি শুধু সার্ভার (service_role key) দিয়ে অ্যাক্সেস হবে; পাবলিক অ্যাক্সেস বন্ধ রাখুন
alter table public.visit_counter enable row level security;
