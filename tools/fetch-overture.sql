-- Pull every Overture Maps place inside the Riyadh bounding box into a local Parquet file.
-- Run: tools/bin/duckdb.exe -no-agent -f tools/fetch-overture.sql   (update the release below; see https://stac.overturemaps.org/catalog.json)
INSTALL httpfs; LOAD httpfs;
SET s3_region = 'us-west-2';
COPY (
  SELECT id, names, confidence, websites, socials, phones, brand, addresses, sources, operating_status, basic_category, taxonomy,
         (bbox.ymin + bbox.ymax) / 2 AS lat, (bbox.xmin + bbox.xmax) / 2 AS lng
  FROM read_parquet('s3://overturemaps-us-west-2/release/2026-11-18.0/theme=places/type=place/*', hive_partitioning = 1)
  WHERE bbox.xmin BETWEEN 46.30 AND 47.10 AND bbox.ymin BETWEEN 24.40 AND 25.10
) TO 'tools/cache/overture-riyadh.parquet' (FORMAT parquet, COMPRESSION zstd);
