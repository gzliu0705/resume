with raw_events as (
select
    vin,
    UNIX_TIMESTAMP(start_time) start_time,
    UNIX_TIMESTAMP(end_time) end_time
from
    dw.dwd_vehicle_m_charge_cycle_di 
where
    dt = '#day#'
union all
select
    vin,
    UNIX_TIMESTAMP(start_time) start_time,
    UNIX_TIMESTAMP(end_time) end_time
from
    dm.dm_vom_driving_cycle 
where
    dt = '#day#'
union all
select
    vin,
    cast(time_start as bigint) start_time,
    cast(time_end as bigint) end_time
from
    batt_dw.dws_vehicle_signal_x01_bc_f_batt_charge_cycle_di
where
    dt = '#day#'
union all
select
    vin,
    cast(power_start_time as bigint) start_time,
    cast(power_end_time as bigint) end_time
from
    batt_dw.dws_vehicle_signal_x01_bps_driving_event_di 
where
    dt = '#day#'
union all
select
    vin,
    time_start start_time,
    time_start end_time
from
    batt_dw.dwd_vehicle_static_cycle_di
where
    dt = date_sub('#day#', 1)
    and time_end is null
),

block_identifiers as (
select
    vin,
    start_time,
    end_time,
    case
        when start_time > max(end_time) over (
            partition by vin
            order by start_time, end_time
            rows between unbounded preceding and 1 preceding
        ) then 1
        else 0
    end as is_new_block
from
    raw_events
),

activity_blocks as (
select
    vin,
    start_time,
    end_time,
    sum(is_new_block) over (partition by vin order by start_time, end_time) as block_id
from
    block_identifiers
), 

merged_activity as (
select
    vin,
    min(start_time) start_time,
    max(end_time) end_time
from
    activity_blocks
group by
    vin,
    block_id
), 

static_periods as (
select
    vin,
    end_time stc_start_time,
    lead(start_time, 1) over (partition by vin order by start_time) stc_end_time
from
    merged_activity
)


select
    vin,
    stc_start_time time_start,
    stc_end_time time_end    
from
    static_periods