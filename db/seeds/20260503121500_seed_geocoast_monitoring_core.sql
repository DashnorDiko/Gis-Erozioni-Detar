-- Seed data for GeoCoast AL core monitoring schema

insert into public.stations (
  station_code,
  name_sq,
  region_id,
  sub_zone,
  location,
  source,
  collected_at,
  ingested_at,
  quality_flag
)
values
  (
    'durres-iliria',
    'Plazhi Iliria',
    'durres',
    'iliria',
    st_setsrid(st_makepoint(19.45, 41.315), 4326),
    'inspektim_terren_2026',
    '2026-04-28T08:00:00Z',
    '2026-04-28T08:15:00Z',
    'verified'
  ),
  (
    'durres-lalzi',
    'Gjiri i Lalzit Qender',
    'durres',
    'lalzi',
    st_setsrid(st_makepoint(19.50, 41.520), 4326),
    'sensor_bregdetar_v1',
    '2026-04-28T08:00:00Z',
    '2026-04-28T08:05:00Z',
    'verified'
  ),
  (
    'lezhe-shengjin',
    'Shengjin',
    'lezhe',
    'shengjin',
    st_setsrid(st_makepoint(19.59, 41.810), 4326),
    'inspektim_terren_2026',
    '2026-04-28T09:00:00Z',
    '2026-04-28T09:20:00Z',
    'provisional'
  )
on conflict (station_code) do nothing;

insert into public.water_measurements (
  station_id,
  parameter_code,
  value_numeric,
  unit,
  status_class,
  source,
  collected_at,
  ingested_at,
  quality_flag
)
select
  s.id,
  m.parameter_code,
  m.value_numeric,
  m.unit,
  m.status_class,
  m.source,
  m.collected_at,
  m.ingested_at,
  m.quality_flag
from (
  values
    (
      'durres-iliria',
      'ecoli_cfu_100ml',
      420.000::numeric,
      'cfu/100ml',
      'poor',
      'lab_analize_qender_durres',
      '2026-04-28T08:00:00Z'::timestamptz,
      '2026-04-28T11:00:00Z'::timestamptz,
      'verified'
    ),
    (
      'durres-lalzi',
      'ecoli_cfu_100ml',
      115.000::numeric,
      'cfu/100ml',
      'excellent',
      'lab_analize_qender_durres',
      '2026-04-28T08:00:00Z'::timestamptz,
      '2026-04-28T11:00:00Z'::timestamptz,
      'verified'
    ),
    (
      'lezhe-shengjin',
      'turbidity_ntu',
      5.300::numeric,
      'ntu',
      'adequate',
      'sensor_bregdetar_v1',
      '2026-04-28T09:00:00Z'::timestamptz,
      '2026-04-28T09:03:00Z'::timestamptz,
      'provisional'
    )
) as m(
  station_code,
  parameter_code,
  value_numeric,
  unit,
  status_class,
  source,
  collected_at,
  ingested_at,
  quality_flag
)
join public.stations s on s.station_code = m.station_code
on conflict (station_id, parameter_code, collected_at, source) do nothing;

insert into public.shoreline_observations (
  region_id,
  sub_zone,
  baseline_year,
  shoreline,
  erosion_distance_m,
  source,
  collected_at,
  ingested_at,
  quality_flag
)
values
  (
    'lezhe',
    'kuna-vain',
    2018,
    st_setsrid(
      st_geomfromtext('LINESTRING(19.555 41.785, 19.565 41.776, 19.575 41.765, 19.585 41.755)'),
      4326
    ),
    2.10,
    'drone_survey_q2_2026',
    '2026-04-27T10:30:00Z',
    '2026-04-27T12:00:00Z',
    'verified'
  ),
  (
    'lezhe',
    'tale',
    2018,
    st_setsrid(
      st_geomfromtext('LINESTRING(19.575 41.715, 19.580 41.710, 19.590 41.700)'),
      4326
    ),
    1.70,
    'drone_survey_q2_2026',
    '2026-04-27T10:30:00Z',
    '2026-04-27T12:00:00Z',
    'verified'
  )
on conflict do nothing;

insert into public.region_metrics_daily (
  metric_date,
  region_id,
  stations_observed,
  measurements_count,
  poor_status_count,
  shoreline_observations_count,
  avg_erosion_distance_m,
  source,
  collected_at,
  ingested_at,
  quality_flag
)
values
  (
    '2026-04-28',
    'durres',
    2,
    2,
    1,
    0,
    0.00,
    'derived_rollup',
    '2026-04-28T23:59:59Z',
    now(),
    'derived'
  ),
  (
    '2026-04-28',
    'lezhe',
    1,
    1,
    0,
    2,
    1.90,
    'derived_rollup',
    '2026-04-28T23:59:59Z',
    now(),
    'derived'
  )
on conflict (metric_date, region_id) do nothing;
