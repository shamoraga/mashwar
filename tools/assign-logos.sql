-- Step 3: give each place a logo only when it is really that place's brand.
-- Inputs: places.json, tools/cache/logo-domains.csv (from build-logos.ps1). Output: logos/index.json {placeId: file}
-- Run from repo root:  tools\bin\duckdb.exe -no-agent -f tools\assign-logos.sql

create temp macro normtxt(s) as
  regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(lower(s),
    '[أإآ]', 'ا', 'g'), 'ة', 'ه', 'g'), 'ى', 'ي', 'g'), '[\x{064B}-\x{0652}\x{0640}]', '', 'g'),
    '[^a-z0-9\x{0621}-\x{064A}]+', ' ', 'g');

create temp table pl as
  select id, coalesce(n, '') || ' ' || coalesce(en, '') || ' ' || coalesce(ar, '') nm,
         regexp_replace(lower(regexp_extract(w, '^(?:https?://)?(?:www\.)?([^/?#:]+)', 1)), '^m\.', '') dom
  from (select unnest(p, recursive := true) from read_json('places.json')) where w is not null;

create temp table p2 as select pl.* , ld.file from pl join read_csv('tools/cache/logo-domains.csv', header = true) ld using (dom);

-- Name words, minus generic words that say nothing about the brand.
create temp table tok as
  select distinct id, dom, t from (select id, dom, unnest(string_split(normtxt(nm), ' ')) t from p2)
  where length(t) >= 3 and t not in (
    'the','and','cafe','coffee','restaurant','riyadh','branch','ksa','saudi','arabia','roastery','roasters','bakery','sweets',
    'kitchen','house','mall','center','centre','park','store','shop','express','lounge','co','company','est','food','foods',
    'مطعم','مقهي','مقهى','كافيه','كافي','كوفي','قهوه','الرياض','فرع','مول','محل','مخبز','حلويات','شارع','طريق','السعوديه',
    'مركز','حي','شركه','مؤسسه','لاونج','مطاعم','للحلويات','للقهوه','كيك');

create temp table dk as select dom, count(*) k from p2 group by 1;
create temp table tf as select tok.dom, t, count(distinct id) f, any_value(k) k from tok join dk using (dom) group by 1, 2;
-- A shared site is a chain when one word is in at least half its places' names; those words (>=30%) are the brand words.
create temp table chain as select dom, max(f / k) top from tf where k >= 3 group by 1 having max(f / k) >= 0.5;
create temp table brand as select tf.dom, t from tf join chain using (dom) where f >= 0.3 * k;
create temp table need as select dom, least(2, ceil(count(*) / 2.0)) need from brand group by 1;

create temp table assigned as
  select p2.id, p2.file from p2 join dk using (dom) where k <= 2          -- the place's own site
  union all
  select p2.id, p2.file from p2 join need using (dom)                      -- chain branch whose name matches the brand
  where (select count(*) from tok join brand b on b.dom = tok.dom and b.t = tok.t where tok.id = p2.id) >= need.need;

-- Branches tagged with the same OSM brand share its logo when their logo'd branches mostly agree on one file.
create temp table br as select id, b from (select unnest(p, recursive := true) from read_json('places.json')) where b is not null;
create temp table brfile as
  select b, arg_max(file, c) file, max(c) / sum(c) share, sum(c) total from (
    select br.b, a.file, count(*) c from assigned a join br using (id) group by 1, 2) group by 1;
insert into assigned
  select br.id, f.file from br join brfile f using (b)
  where f.share >= 0.6 and f.total >= 2 and br.id not in (select id from assigned);

select (select count(*) from p2) with_logo_site, (select count(*) from assigned) assigned, (select count(*) from assigned where id in (select id from br) and id not in (select id from p2)) via_brand,
       (select count(*) from p2 join dk using (dom) where k >= 3 and dom not in (select dom from chain)) dropped_shared_site;

.mode list
.headers off
.once logos/index.json
select coalesce(json_group_object(id, file), '{}') from assigned;
