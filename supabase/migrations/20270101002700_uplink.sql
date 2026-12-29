-- Uplink, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists uplink;
grant usage on schema uplink to anon, authenticated, service_role;

create table uplink.articles (
  slug text primary key,
  position integer not null,
  part text not null check (part in ('start', 'watch', 'connect')),
  title text not null,
  title_ar text not null,
  -- Paragraphs with an empty line between them; "## " before a heading, ``` around code, ` around a word of it.
  body text not null,
  body_ar text not null
);
create table uplink.changes (
  id uuid primary key default gen_random_uuid(),
  day date not null,
  tag text not null check (tag in ('new', 'better', 'fixed')),
  title text not null,
  title_ar text not null,
  body text not null,
  body_ar text not null
);
create table uplink.services (
  slug text primary key,
  position integer not null,
  name text not null,
  name_ar text not null
);
create table uplink.incidents (
  id uuid primary key default gen_random_uuid(),
  service text not null references uplink.services (slug),
  at timestamptz not null,
  minutes integer not null check (minutes > 0),
  title text not null,
  title_ar text not null,
  -- What was said while it lasted: [{ after, en, ar }], in minutes from the start.
  said jsonb not null
);
create table uplink.monitors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  -- Shown, and never called: the beats of this sample are made up.
  url text not null check (char_length(url) <= 300 and url ~ '^https?://'),
  every text not null default 'one' check (every in ('five', 'one', 'quarter')),
  is_paused boolean not null default false,
  made_at timestamptz not null default clock_timestamp()
);
create table uplink.outages (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid not null references uplink.monitors (id) on delete cascade,
  began_at timestamptz not null default clock_timestamp(),
  ended_at timestamptz check (ended_at >= began_at)
);
create index incidents_service_idx on uplink.incidents (service);
create index monitors_user_idx on uplink.monitors (user_id);
create index outages_monitor_idx on uplink.outages (monitor_id);
-- A thing can't go down twice at once.
create unique index one_open_outage on uplink.outages (monitor_id) where ended_at is null;

alter table uplink.articles enable row level security;
alter table uplink.changes enable row level security;
alter table uplink.services enable row level security;
alter table uplink.incidents enable row level security;
alter table uplink.monitors enable row level security;
alter table uplink.outages enable row level security;
grant select on uplink.articles, uplink.changes, uplink.services, uplink.incidents to anon, authenticated;
grant select, delete, insert (name, url, every), update (is_paused) on uplink.monitors to authenticated;
grant select on uplink.outages to authenticated;
grant all on all tables in schema uplink to service_role;
create policy "Anyone can read the docs" on uplink.articles for select using (true);
create policy "Anyone can read what is new" on uplink.changes for select using (true);
create policy "Anyone can read the status" on uplink.services for select using (true);
create policy "Anyone can read what went wrong" on uplink.incidents for select using (true);
create policy "People have their own monitors" on uplink.monitors for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "People see when theirs were down" on uplink.outages for select to authenticated
  using (exists (select 1 from uplink.monitors m where m.id = monitor_id and m.user_id = (select auth.uid())));

create function uplink.keep_to_ten() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('uplink' || new.user_id::text));
  if (select count(*) from uplink.monitors m where m.user_id = new.user_id) >= 10 then raise exception 'too_many' using errcode = 'P0001'; end if;
  return new;
end $$;
create trigger monitors_limit before insert on uplink.monitors for each row execute function uplink.keep_to_ten();

-- Down, if it was up; and back, if it was down.
create function uplink.pull(monitor uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from uplink.monitors m where m.id = monitor and m.user_id = (select auth.uid())) then raise exception 'no_monitor' using errcode = 'P0001'; end if;
  update uplink.outages o set ended_at = clock_timestamp() where o.monitor_id = monitor and o.ended_at is null;
  if not found then
    insert into uplink.outages (monitor_id) values (monitor) on conflict do nothing;
  end if;
end $$;

-- A desk where a few things have been watched for a while.
create function uplink.fill_demo(language text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  is_ar boolean := language = 'ar';
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if exists (select 1 from uplink.monitors m where m.user_id = me) then return; end if;
  insert into uplink.monitors (user_id, name, url, every, is_paused, made_at)
  select me, case when is_ar then d.name_ar else d.name end, d.url, d.every, d.is_paused, now() - interval '60 days' + d.n * interval '1 minute' from (values
    (1, 'Checkout', 'الدفع', 'https://shop.example/checkout', 'quarter', false),
    (2, 'Front page', 'الصفحة الرئيسية', 'https://shop.example', 'one', false),
    (3, 'Photo server', 'سيرفر الصور', 'https://img.shop.example/ping', 'one', false),
    (4, 'Nightly backup', 'نسخة الليل', 'https://beat.uplink.example/b/7f3a', 'five', false),
    (5, 'The old shop', 'المحل القديم', 'https://old.shop.example', 'five', true)
  ) as d (n, name, name_ar, url, every, is_paused);
  insert into uplink.outages (monitor_id, began_at, ended_at)
  select m.id, now() - d.days * interval '1 day' - interval '3 hours', now() - d.days * interval '1 day' - interval '3 hours' + d.minutes * interval '1 minute'
  from (values ('https://img.shop.example/ping', 2, 14), ('https://img.shop.example/ping', 11, 47), ('https://shop.example/checkout', 19, 3), ('https://beat.uplink.example/b/7f3a', 8, 95)) as d (url, days, minutes)
  join uplink.monitors m on m.user_id = me and m.url = d.url;
end $$;
revoke execute on all functions in schema uplink from public, anon, authenticated;
grant execute on function uplink.pull(uuid), uplink.fill_demo(text) to authenticated;

insert into uplink.articles (slug, position, part, title, title_ar, body, body_ar) values
  ('first-monitor', 1, 'start', 'Your first monitor', 'أول مراقبة ليك', 'A monitor is one address and one question: does it answer? Give it a name people will recognise at three in the morning. “Checkout” is better than “prod-web-02”.

## From the page

Open your monitors, press Add, paste the address. The first beat arrives within a minute.

## From a terminal

```
curl https://api.uplink.example/v1/monitors \
  -H "Authorization: Bearer $UPLINK_KEY" \
  -d name="Checkout" \
  -d url="https://shop.example/health"
```

The answer has an `id`. Keep it if you want to pause the monitor from a script later.', 'المراقبة عنوان واحد وسؤال واحد: بيرد ولا لأ؟ سمّيها اسم الناس تعرفه الساعة تلاتة الفجر. «الدفع» أحسن من «prod-web-02».

## من الصفحة

افتح المراقبات، دوس إضافة، والصق العنوان. أول نبضة بتوصل في خلال دقيقة.

## من الترمنال

```
curl https://api.uplink.example/v1/monitors \
  -H "Authorization: Bearer $UPLINK_KEY" \
  -d name="Checkout" \
  -d url="https://shop.example/health"
```

الرد فيه `id`. احتفظ بيه لو عايز توقف المراقبة من سكريبت بعدين.'),
  ('what-counts-as-down', 2, 'start', 'What counts as down', 'إمتى نقول إنه وقع', 'One missed beat is not an outage. Networks hiccup, and nobody should be woken by a hiccup.

## Two looks, two places

When a beat is missed we ask again at once, from another city. Only when both get nothing do we call it down.

## What we call an answer

Any status from 200 to 399, within ten seconds. You can ask for more: a word that must be on the page, or a slower limit for something that is always slow.', 'نبضة واحدة ضاعت مش معناها عطل. الشبكات بتشهق، ومحدش لازم يصحى عشان شهقة.

## نظرتين من مكانين

لما نبضة تضيع بنسأل تاني على طول، من مدينة تانية. ولو الاتنين ما خدوش رد، ساعتها بس بنقول وقع.

## إيه اللي بنعتبره رد

أي كود من 200 لـ 399، في خلال عشر ثواني. وممكن تطلب أكتر: كلمة لازم تكون في الصفحة، أو مهلة أطول لحاجة بطيئة بطبعها.'),
  ('who-gets-told', 3, 'start', 'Who gets told', 'مين اللي بيتقال له', 'The first person told should be able to fix it. The second should be able to wake the first.

## An order of calling

```
crew:
  - karim    # phone, at once
  - lukas    # phone, after 5 minutes
  - "#ops"   # message, after 5 minutes
```

Whoever answers takes it, and the others are left to sleep.

## Quiet hours

Things that can wait until morning should. Mark a monitor as quiet and it will send a message at eight instead of ringing at three.', 'أول واحد يتقال له لازم يكون يقدر يصلّحها. والتاني لازم يكون يقدر يصحّي الأول.

## ترتيب الاتصال

```
crew:
  - karim    # phone, at once
  - lukas    # phone, after 5 minutes
  - "#ops"   # message, after 5 minutes
```

اللي يرد ياخدها، والباقي يفضلوا نايمين.

## ساعات الهدوء

الحاجة اللي ينفع تستنى للصبح، تستنى. علّم على المراقبة إنها هادية، وهتبعت رسالة الساعة تمانية بدل ما ترن الساعة تلاتة.'),
  ('quiet-jobs', 4, 'watch', 'Jobs that should have run', 'الشغل اللي كان لازم يشتغل', 'A backup that didn’t run makes no noise. So turn it round: the job tells us it ran, and we tell you when it doesn’t.

```
0 3 * * *  /opt/backup.sh && curl -fsS https://beat.uplink.example/b/7f3a
```

## How late is late

Say when it’s expected and how long to wait. A nightly backup with thirty minutes of grace is missed at half past three, not at one minute past.', 'نسخة احتياطية ما اشتغلتش مش بتعمل صوت. فاقلبها: الشغل هو اللي يقول لنا إنه اشتغل، وإحنا نقول لك لما ما يشتغلش.

```
0 3 * * *  /opt/backup.sh && curl -fsS https://beat.uplink.example/b/7f3a
```

## قد إيه يبقى متأخر

قول لنا مستنيه إمتى، ونستنى قد إيه. نسخة كل ليلة بسماح نص ساعة تبقى ضاعت تلاتة ونص، مش تلاتة ودقيقة.'),
  ('certificates', 5, 'watch', 'Certificates', 'الشهادات', 'Every https monitor also reads the certificate, whether you ask or not.

You hear about it thirty days before it ends, then at fourteen, then every day for the last week. If it renews itself, as most do now, you never hear about it at all.

## The wrong name

We also notice a certificate that is valid but for somebody else. That usually means a server was moved and the old address was forgotten.', 'كل مراقبة https بتقرا الشهادة كمان، طلبت ولا ما طلبتش.

بتسمع عنها قبل ما تنتهي بتلاتين يوم، وبعدين أربعتاشر، وبعدين كل يوم في آخر أسبوع. ولو بتتجدد لوحدها، زي أغلبهم دلوقتي، مش هتسمع عنها خالص.

## الاسم الغلط

وبناخد بالنا من شهادة سليمة بس باسم حد تاني. ده غالبًا معناه إن سيرفر اتنقل والعنوان القديم اتنسى.'),
  ('webhooks', 6, 'connect', 'Webhooks', 'الويب هوك', 'We send a small piece of JSON to an address of yours when something goes down, and another when it’s back.

```
{
  "event": "down",
  "monitor": "Checkout",
  "since": "2027-01-04T02:11:09Z",
  "seen_from": ["Frankfurt", "Cairo"]
}
```

## Making sure it’s us

Each one is signed. Compare the `Uplink-Signature` header with your own HMAC of the body, and drop it if they differ.

## If you don’t answer

We try again after one minute, five, and thirty.', 'بنبعت JSON صغير لعنوان عندك لما حاجة تقع، وواحد تاني لما ترجع.

```
{
  "event": "down",
  "monitor": "Checkout",
  "since": "2027-01-04T02:11:09Z",
  "seen_from": ["Frankfurt", "Cairo"]
}
```

## اتأكد إنه إحنا

كل واحد عليه إمضا. قارن هيدر `Uplink-Signature` بالـ HMAC اللي تحسبه إنت من المحتوى، ولو مختلفين ارميه.

## لو ما ردّيتش

بنجرب تاني بعد دقيقة، وخمسة، وتلاتين.'),
  ('api', 7, 'connect', 'The API', 'الـ API', 'Everything the pages do, the API does. It speaks JSON, and every list comes fifty at a time with a `next` to follow.

```
GET    /v1/monitors
POST   /v1/monitors
PATCH  /v1/monitors/:id
DELETE /v1/monitors/:id
GET    /v1/monitors/:id/beats?since=24h
```

## Keys

Make one key for each thing that needs one. A key can be read-only, and you can see when it was last used, which is how you find the ones nobody uses.

## Limits

Sixty calls a minute. Past that you get a 429 with a `Retry-After`.', 'كل اللي الصفحات بتعمله، الـ API بيعمله. بيتكلم JSON، وكل قايمة بتيجي خمسين خمسين ومعاها `next` تمشي وراه.

```
GET    /v1/monitors
POST   /v1/monitors
PATCH  /v1/monitors/:id
DELETE /v1/monitors/:id
GET    /v1/monitors/:id/beats?since=24h
```

## المفاتيح

اعمل مفتاح لكل حاجة محتاجة مفتاح. ممكن المفتاح يبقى للقراية بس، وتقدر تشوف آخر مرة اتستخدم إمتى، وكده بتلاقي اللي محدش بيستخدمه.

## الحدود

ستين طلب في الدقيقة. بعدها بيجيلك 429 ومعاه `Retry-After`.'),
  ('your-status-page', 8, 'connect', 'A status page of your own', 'صفحة حالة ليك إنت', 'People forgive an outage. They don’t forgive refreshing a page that says everything is fine.

Pick which monitors to show, give them names your customers use, and put the page at an address of yours:

```
status.shop.example  CNAME  pages.uplink.example
```

## Writing an update

Say what doesn’t work, what still does, and when you’ll write again. Then write again at that time, even if nothing has changed.', 'الناس بتسامح في العطل. بس مش بتسامح إنها تفضل تعمل ريفريش لصفحة بتقول كله تمام.

اختار أنهي مراقبات تظهر، وسمّيها بالأسماء اللي عملاءك بيستخدموها، وحط الصفحة على عنوان ليك:

```
status.shop.example  CNAME  pages.uplink.example
```

## وإنت بتكتب تحديث

قول إيه اللي مش شغال، وإيه اللي لسه شغال، وهتكتب تاني إمتى. وبعدين اكتب في المعاد ده، حتى لو مفيش جديد.');
insert into uplink.changes (day, tag, title, title_ar, body, body_ar) values
  (current_date - 2, 'new', 'Pull the plug', 'شد الفيشة', 'Every monitor now has a switch that makes it look down. Use it to find out who really gets called, on a Tuesday afternoon, with everyone awake.', 'كل مراقبة بقى فيها زرار يخليها تبان واقعة. استخدمه عشان تعرف مين اللي بيتكلم فعلًا، يوم تلات العصر، والكل صاحي.'),
  (current_date - 9, 'better', 'Second looks are quicker', 'النظرة التانية بقت أسرع', 'We used to wait five seconds before asking from another city. Now both leave together, and you hear about it four seconds sooner.', 'كنا بنستنى خمس ثواني قبل ما نسأل من مدينة تانية. دلوقتي الاتنين بيطلعوا مع بعض، وبتعرف قبلها بأربع ثواني.'),
  (current_date - 17, 'fixed', 'Pages in Arabic no longer count as empty', 'الصفحات العربي ما بقتش تتحسب فاضية', 'The “word on the page” check looked for the word before reading the page’s alphabet. Sorry to everyone who was told their shop was down when it was only right to left.', 'فحص «كلمة في الصفحة» كان بيدوّر على الكلمة قبل ما يعرف أبجدية الصفحة. آسفين لكل اللي اتقال له إن محله واقع وهو بس من اليمين للشمال.'),
  (current_date - 31, 'new', 'A seat in Cairo', 'كرسي في القاهرة', 'Beats now leave from six cities. If your visitors are in Egypt, choose Cairo and see the site the way they do.', 'النبضات بقت بتطلع من ست مدن. لو زوارك في مصر، اختار القاهرة وشوف الموقع زي ما هم بيشوفوه.'),
  (current_date - 46, 'better', 'Quieter mornings', 'صباح أهدى', 'Three alerts about the same server are now one message with three lines.', 'تلات تنبيهات عن نفس السيرفر بقوا رسالة واحدة فيها تلات سطور.'),
  (current_date - 63, 'fixed', 'Leap seconds, again', 'الثانية الكبيسة، تاني', 'A clock of ours disagreed with everyone else’s for one second. It has been spoken to.', 'ساعة من ساعاتنا اختلفت مع الكل في ثانية واحدة. واتكلمنا معاها.');
insert into uplink.services (slug, position, name, name_ar) values
  ('beats', 1, 'Beats', 'النبضات'),
  ('alerts', 2, 'Calls and messages', 'المكالمات والرسايل'),
  ('pages', 3, 'Status pages', 'صفحات الحالة'),
  ('api', 4, 'The API', 'الـ API');
insert into uplink.incidents (service, at, minutes, title, title_ar, said) values
  ('alerts', current_date - 6 + time '14:20', 38, 'Text messages late in Brazil', 'رسايل متأخرة في البرازيل', '[{"after": 0, "en": "Messages to Brazil are taking about ten minutes. Phone calls are not affected.", "ar": "الرسايل للبرازيل بتاخد حوالي عشر دقايق. المكالمات شغالة عادي."}, {"after": 16, "en": "One of our two carriers there has a queue. We’ve moved everyone to the other.", "ar": "واحدة من شركتين التليفون هناك عندها زحمة. نقلنا الكل على التانية."}, {"after": 38, "en": "Messages are on time. Nobody missed one; the slowest took fourteen minutes.", "ar": "الرسايل بقت في معادها. محدش فاتته رسالة؛ أبطأ واحدة خدت أربعتاشر دقيقة."}]'),
  ('pages', current_date - 24 + time '08:05', 12, 'Status pages slow to open', 'صفحات الحالة بتفتح ببطء', '[{"after": 0, "en": "Some pages take up to eight seconds.", "ar": "بعض الصفحات بتاخد لحد تمن ثواني."}, {"after": 12, "en": "A cache was empty after an update. It’s full again, and we now fill it before we switch.", "ar": "كاش كان فاضي بعد تحديث. اتملى تاني، وبقينا نملاه قبل ما نبدّل."}]'),
  ('beats', current_date - 51 + time '02:41', 7, 'Frankfurt lost its nerve', 'فرانكفورت اتوترت', '[{"after": 0, "en": "Beats from Frankfurt are being missed. The other cities are covering, so nobody has been woken by mistake.", "ar": "نبضات من فرانكفورت بتضيع. باقي المدن مغطية، فمحدش صحي بالغلط."}, {"after": 7, "en": "A network card. It has been replaced and thanked.", "ar": "كارت شبكة. اتغير وشكرناه."}]'),
  ('api', current_date - 78 + time '19:30', 95, 'The API refused good keys', 'الـ API رفض مفاتيح سليمة', '[{"after": 0, "en": "About one call in five gets a 401 with a key that is fine.", "ar": "حوالي طلب من كل خمسة بياخد 401 بمفتاح سليم."}, {"after": 40, "en": "It’s one of five servers, which didn’t get this morning’s list of keys. Taking it out.", "ar": "ده سيرفر من خمسة، ما وصلتهوش قايمة المفاتيح بتاعة الصبح. بنشيله."}, {"after": 95, "en": "All five agree again. A server with an old list now refuses to start.", "ar": "الخمسة اتفقوا تاني. وأي سيرفر معاه قايمة قديمة بقى يرفض يشتغل."}]');
