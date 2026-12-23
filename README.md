# FitCore Gym Management Website

Mobile-first gym website starter built with Next.js App Router, TypeScript, CSS and Supabase.

## Run locally
1. Use Node.js 22 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the Supabase publishable key.
4. Run `npm run dev`.
5. Open http://localhost:3000.

## Supabase project
Project ref: `itkknunjiezyilkyohrq`
Project URL: `https://itkknunjiezyilkyohrq.supabase.co`

The core gym database schema has been created with Row Level Security enabled. Tables include gyms, gym_staff, members, membership_plans, memberships, payments, trainers, gym_classes, class_bookings, attendance, notification_logs and gym_enquiries.

A FitCore demo gym and four sample membership plans have been seeded.

## First owner setup
1. Create the owner's Auth user in Supabase Dashboard → Authentication → Users.
2. Copy that user's UUID.
3. Run this SQL in the Supabase SQL Editor, replacing `OWNER_AUTH_USER_UUID` with the UUID from step 2:

```sql
insert into public.gym_staff (gym_id, user_id, role)
select id, 'OWNER_AUTH_USER_UUID'::uuid, 'owner'
from public.gyms
where slug = 'fitcore-demo'
on conflict (gym_id, user_id) do nothing;
```

4. Open `/admin/login` and sign in with that user's email and password.

## Security notes
- Only the Supabase publishable key belongs in browser environment variables.
- Never put a service-role or secret key in the repository or a `NEXT_PUBLIC_` variable.
- Row Level Security isolates each gym's data by gym staff membership.
- Payment activation must be performed only after a verified payment-provider webhook; the website form is not a payment integration yet.
- WhatsApp Cloud API, expiry reminder scheduling, payment gateway and live customer booking workflows still need provider credentials and implementation.

## Mobile design
Card-based sections use a compact two-column grid on mobile.
