-- Merges OpenStreetMap places (tools/cache/osm-places.json, from build-osm.ps1) with Overture Maps places
-- (tools/cache/overture-riyadh.parquet, from fetch-overture.sql) into places.json for the app.
-- Run from the project root: tools/bin/duckdb.exe -no-agent -f tools/build-places.sql   (or tools/build-places.ps1)

-- ---------- Name helpers ----------
CREATE MACRO nrm(s) AS regexp_replace(
  regexp_replace(
    translate(regexp_replace(lower(coalesce(s, '')), '[\x{064B}-\x{065F}\x{0670}\x{0640}]', '', 'g'), 'أإآةى', 'اااهي'),
    '(^|\s)(al[\s-]|el[\s-]|ال)', '\1', 'g'),
  '[^\p{L}\p{N}]', '', 'g');
-- Name without generic words ("cafe", "مطعم"…) so "Limon Cafe" matches "Limon"; falls back to the full name.
CREATE MACRO core(s) AS coalesce(nullif(nrm(regexp_replace(lower(coalesce(s, '')),
  '\b(cafe|café|caffe|coffee|roastery|roasters|restaurant|resturant|kitchen|bakery|sweets|the)\b|مقهى|مقهي|كافيه|كافي|كوفي|مطعم|محمصة|مطابخ|حلويات|مخبز', ' ', 'g')), ''), nrm(s));

-- ---------- Overture category → app category (+ cuisine) ----------
CREATE TABLE tmap(p VARCHAR, c VARCHAR, cu VARCHAR);
INSERT INTO tmap VALUES
 ('coffee_shop','cafe',NULL),('cafe','cafe',NULL),('coffee_roastery','cafe',NULL),('tea_room','cafe','tea'),('bubble_tea_shop','cafe','bubble_tea'),
 ('lounge','cafe',NULL),('bar','cafe',NULL),('hookah_bar','shisha',NULL),('smoothie_juice_bar','juice','juice'),
 ('dessert_shop','dessert',NULL),('chocolatier','dessert','chocolate'),('candy_store','dessert',NULL),('donut_shop','dessert','donut'),('cupcake_shop','dessert','cake'),
 ('ice_cream_shop','icecream',NULL),('frozen_yogurt_shop','icecream','frozen_yogurt'),('bakery','bakery',NULL),('bagel_shop','bakery','bagel'),
 ('fast_food_restaurant','fastfood',NULL),('burger_restaurant','fastfood','burger'),('chicken_restaurant','fastfood','chicken'),('sandwich_shop','fastfood','sandwich'),
 ('pizza_restaurant','fastfood','pizza'),('doner_kebab_restaurant','fastfood','doner'),('falafel_restaurant','fastfood','falafel'),('fish_and_chips_restaurant','fastfood','fish'),
 ('food_truck_stand','fastfood',NULL),('hot_dog_restaurant','fastfood','hot_dog'),('chicken_wings_restaurant','fastfood','wings'),('food_court','foodcourt',NULL),
 ('restaurant','restaurant',NULL),('diner','restaurant','american'),('buffet_restaurant','restaurant','international'),('steakhouse','restaurant','steak'),
 ('salad_bar','restaurant','salad'),('delicatessen','restaurant','sandwich'),('breakfast_and_brunch_restaurant','restaurant','breakfast'),
 ('middle_eastern_restaurant','restaurant','arab'),('arabian_restaurant','restaurant','arab'),('health_food_restaurant','restaurant','healthy'),
 ('library','library',NULL),('coworking_space','cowork',NULL),('bookstore','books',NULL),('movie_theater','cinema',NULL),('comedy_club','theatre',NULL),
 ('theatre','theatre',NULL),('art_gallery','gallery',NULL),('shopping_mall','mall',NULL),('park','park',NULL),('botanical_garden','park',NULL),
 ('national_park','park',NULL),('hiking_trail','park',NULL),('playground','park',NULL),('water_park','waterpark',NULL),('arcade','arcade',NULL),
 ('bowling_alley','bowling',NULL),('amusement_park','themepark',NULL),('pool_billiards','billiards',NULL),('race_track','karting',NULL),('go_kart_track','karting',NULL),
 ('equestrian_facility','equestrian',NULL),('tennis_court','tennis',NULL),('museum','museum',NULL),('historic_site','heritage',NULL),('palace','heritage',NULL),
 ('monument','heritage',NULL),('cultural_center','attraction',NULL),('fairgrounds','attraction',NULL),('zoo','zoo',NULL),('aquarium','zoo',NULL),
 ('golf_course','golf',NULL),('escape_room','escape',NULL),('trampoline_park','trampoline',NULL),('mini_golf_course','minigolf',NULL),
 ('ice_skating_rink','icerink',NULL),('rock_climbing_gym','climbing',NULL),('shooting_range','archery',NULL),('archery_range','archery',NULL),('padel_court','padel',NULL);

-- ---------- Overture places ----------
CREATE TABLE ov0 AS
SELECT o.id AS gid, trim(o.names.primary) AS n, o.lat, o.lng, o.confidence AS conf, o.taxonomy.primary AS tp, o.taxonomy.hierarchy[1] AS top,
       o.brand.names.primary AS brand, o.websites[1] AS w, o.phones[1] AS ph,
       list_filter(coalesce(o.socials, []), lambda x: x ILIKE '%instagram.com%')[1] AS ig,
       coalesce(
         CASE WHEN o.taxonomy.hierarchy[1] IN ('sports_and_recreation', 'arts_and_entertainment') THEN
           CASE WHEN regexp_matches(o.names.primary, '(?i)padel|بادل') THEN 'padel'
                WHEN regexp_matches(o.names.primary, '(?i)escape|هروب') THEN 'escape'
                WHEN regexp_matches(o.names.primary, '(?i)trampoline|ترامبولين') THEN 'trampoline'
                WHEN regexp_matches(o.names.primary, '(?i)climb|تسلق') THEN 'climbing'
                WHEN regexp_matches(o.names.primary, '(?i)kart|كارتين') THEN 'karting'
                WHEN regexp_matches(o.names.primary, '(?i)bowling|بولين') THEN 'bowling'
                WHEN regexp_matches(o.names.primary, '(?i)billiard|snooker|بلياردو|سنوكر') THEN 'billiards'
                WHEN regexp_matches(o.names.primary, '(?i)skat|تزلج') THEN 'icerink' END END,
         t.c,
         CASE WHEN o.taxonomy.primary LIKE '%\_restaurant' ESCAPE '\' THEN 'restaurant' END) AS c,
       coalesce(t.cu, CASE WHEN o.taxonomy.primary LIKE '%\_restaurant' ESCAPE '\' THEN replace(o.taxonomy.primary, '_restaurant', '') END) AS cu
FROM 'tools/cache/overture-riyadh.parquet' o
LEFT JOIN tmap t ON t.p = o.taxonomy.primary
WHERE o.names.primary IS NOT NULL AND length(trim(o.names.primary)) >= 2
  AND coalesce(o.operating_status, 'open') NOT IN ('permanently_closed', 'temporarily_closed')
  AND o.confidence >= 0.45;
DELETE FROM ov0 WHERE c IS NULL OR regexp_matches(n, '^[\d\s\p{P}]+$')
  -- address-like names ("Al Morooj District, Riyadh, Saudi Arabia")
  OR regexp_matches(n, '(?i)saudi arabia|المملكة العربية السعودية|\bdistrict\b|, ?riyadh')
  -- Overture's "historic site" is mostly housing compounds: keep only names that look like heritage
  OR (c = 'heritage' AND (NOT regexp_matches(n, '(?i)\bfort\b|castle|historic|heritage|\bold |museum|diriyah|masmak|turaif|bujairi|murabba|قلعة|حصن|تاريخي|تراث|القديم|متحف|الدرعية|المصمك|الطريف|البجيري|المربع')
       OR regexp_matches(n, '(?i)compound|apartment|residen|resort|housing|units|suites|hotel|villa|tower|شقق|مجمع|سكن|منتجع|فندق|اجنحة|أجنحة|شاليه|استراحة|برج')))
  -- parks must look like parks, gardens or walkways
  OR (c = 'park' AND NOT regexp_matches(n, '(?i)park|garden|walk|playground|trail|wadi|oasis|حديقة|حديقه|منتزه|متنزه|ممشى|ملعب|ملاعب|وادي|بستان|واحة|نزهة'));

-- Overture sometimes lists the same place twice: keep the most confident per name + ~70 m cell.
CREATE TABLE ov AS
SELECT * EXCLUDE (rk) FROM (
  SELECT *, core(n) AS k, row_number() OVER (PARTITION BY core(n), round(lat / 0.0007), round(lng / 0.0007) ORDER BY conf DESC) AS rk FROM ov0)
WHERE rk = 1;

-- ---------- OpenStreetMap places ----------
CREATE TABLE osm AS SELECT unnest(p, recursive := true) FROM read_json('tools/cache/osm-places.json', sample_size = -1, maximum_object_size = 268435456);

-- ---------- Match Overture ↔ OSM (same place = similar name within ~130 m) ----------
-- Clean every OSM name once, and bucket both sides into ~130 m grid cells so only neighbours are compared.
CREATE TABLE ok AS
SELECT DISTINCT id, y, x, key, CAST(floor(y / 0.0012) AS BIGINT) AS cy, CAST(floor(x / 0.0013) AS BIGINT) AS cx
FROM (SELECT id, y, x, unnest([core(n), core(en), core(ar)]) AS key FROM osm) WHERE key <> '';
CREATE TABLE ovc AS
SELECT gid, k, lat, lng, CAST(floor(lat / 0.0012) AS BIGINT) + dy AS cy, CAST(floor(lng / 0.0013) AS BIGINT) + dx AS cx
FROM ov, (SELECT unnest([-1, 0, 1]) AS dy), (SELECT unnest([-1, 0, 1]) AS dx);
CREATE TABLE m AS
SELECT ovc.gid, ok.id AS osmid, min(abs(ovc.lat - ok.y) + abs(ovc.lng - ok.x)) AS dist
FROM ovc JOIN ok USING (cy, cx)
WHERE abs(ovc.lat - ok.y) < 0.0012 AND abs(ovc.lng - ok.x) < 0.0013
  AND (ovc.k = ok.key
       OR (length(ovc.k) >= 4 AND length(ok.key) >= 4 AND (contains(ovc.k, ok.key) OR contains(ok.key, ovc.k)))
       OR jaro_winkler_similarity(ovc.k, ok.key) >= 0.9)
GROUP BY ALL;
-- Each OSM place takes the closest Overture match for its missing contact details.
CREATE TABLE enrich AS
SELECT osmid, arg_min(ov.w, dist) AS w, arg_min(ov.ph, dist) AS ph, arg_min(ov.ig, dist) AS ig, arg_min(ov.brand, dist) AS brand
FROM m JOIN ov USING (gid) GROUP BY osmid;

-- ---------- Final rows ----------
CREATE TABLE allnames AS SELECT nrm(n) AS k FROM ov WHERE gid NOT IN (SELECT gid FROM m) UNION ALL SELECT nrm(coalesce(b, n)) FROM osm;
CREATE TABLE brands AS SELECT k FROM allnames WHERE k <> '' GROUP BY k HAVING count(*) >= 4;

CREATE TABLE final AS
SELECT osm.id, json_object('id', osm.id, 'n', osm.n, 'en', osm.en, 'ar', osm.ar, 'c', osm.c, 'y', osm.y, 'x', osm.x, 't', osm.t, 'h', osm.h, 'cu', osm.cu,
         'b', coalesce(osm.b, e.brand), 'w', coalesce(osm.w, regexp_replace(e.w, '\?(utm_|y_source|fbclid).*$', '')), 'ph', coalesce(osm.ph, e.ph), 'ig', coalesce(osm.ig, e.ig), 's', osm.s)::VARCHAR AS j
FROM osm LEFT JOIN enrich e ON e.osmid = osm.id
UNION ALL
SELECT 'o' || substr(replace(gid, '-', ''), 1, 12),
  json_object('id', 'o' || substr(replace(gid, '-', ''), 1, 12), 'n', n, 'c', c, 'y', round(lat, 5), 'x', round(lng, 5),
    't', list_filter([
      CASE WHEN c = 'cafe' AND (tp = 'coffee_roastery' OR regexp_matches(n, '(?i)roast|specialty|speciality|brew|barista|v60|drip|single origin|مختص|محمص|تحميص|% ?arabica|elixir|اكسير|camel step|خطوة جمل|brew92|برو٩٢|overdose|half million|هاف مليون|dose cafe|core coffee'))
                AND NOT regexp_matches(n, '(?i)dunkin|دانكن|starbucks|ستاربكس|tim hortons|تيم هورتنز|barn|بارنز|costa|كوستا|caribou|كاريبو|dr\.? ?cafe|د\.? ?كيف|kudu|كودو') THEN 'specialty' END,
      CASE WHEN regexp_matches(n, '(?i)drive|درايف') THEN 'drive' END,
      CASE WHEN regexp_matches(n, '(?i)24 ?(h|hr|hours|/7)|24 ساعة|٢٤ ساعة') THEN 'h24' END,
      CASE WHEN cu = 'breakfast' THEN 'breakfast' END], lambda x: x IS NOT NULL),
    'cu', cu, 'b', coalesce(brand, CASE WHEN nrm(n) IN (SELECT k FROM brands) THEN n END),
    'w', regexp_replace(w, '\?(utm_|y_source|fbclid).*$', ''), 'ph', ph, 'ig', ig, 'q', CAST(round(conf * 10) AS INTEGER))::VARCHAR
FROM ov WHERE gid NOT IN (SELECT gid FROM m);

-- Drop empty fields to keep the file small.
UPDATE final SET j = regexp_replace(j, ',"[a-z]+":(null|\[\])', '', 'g');

-- ---------- Report ----------
SELECT (SELECT count(*) FROM osm) AS osm_places, (SELECT count(*) FROM ov) AS overture_candidates,
       (SELECT count(DISTINCT gid) FROM m) AS overture_already_in_osm, (SELECT count(*) FROM final) AS total;

-- ---------- Write places.json ----------
.mode list
.headers off
.once places.json
SELECT '{"v":"' || strftime(current_date, '%Y-%m-%d') || '","src":"OpenStreetMap contributors (ODbL); Overture Maps Foundation (CDLA-Permissive-2.0 and others)","p":[' || string_agg(j, ',' ORDER BY id) || ']}' FROM final;
