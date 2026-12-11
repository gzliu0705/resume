"""
驾驶循环特征表
2024年6月24日10:01:07   将 max_volt_minus 字段*1000不保留小数
2024年8月20日11:02:46  新增均衡时长+制冷时长+制热时长
2025年12月19日09:41:41 新增信号聚合字段: RESSMaxTempByComp 过程开始结束值以及过程最大值
2026年1月22日14:20:21    数据表替换 dm.dm_vom_basic -- >dim_vehicle_property_info_df dim_vehicle_delivery_info_df
2026年2月28日09:14:11   SOH的信号替换: RESSSOH --> RESSRealSOH
2026年3月10日10:16:32   数据表上游切换: dm_vom_drive_cycle_di --> dwd_vehicle_xw_drive_cycle_di
"""
from pyspark.sql import SparkSession
from pyspark.sql.window import Window
import pyspark.sql.functions as F
from pyspark.sql.functions import when, col, udf, min, max, avg, sum,round,count
from pyspark.sql import DataFrame
from pyspark.sql.types import StringType, StructField, StructType, LongType, \
    ArrayType, LongType, MapType, DoubleType, IntegerType
from datetime import date, datetime, timedelta
import pandas as pd
import numpy as np
from ilad_pyspark import pivot_df
from functools import reduce


def add_location(spark, cycle_df, start_date):
    """添加城市名称

    Args:
        spark (SparkSession): SparkSession
        cycle_df (PySpark DataFrame): 循环
        start_date (str): 日期

    Returns:
        PySpark DataFrame: 添加城市信息的循环
    """
    # 平台部驾驶循环表
    location_df = spark.sql("""
        select vin
        ,to_unix_timestamp(start_time, 'yyyy-MM-dd HH:mm:ss') as start_time
        ,to_unix_timestamp(end_time, 'yyyy-MM-dd HH:mm:ss') as end_time
        ,start_city_name, end_city_name
        ,start_province_name,end_province_name
        --from dm.dm_vom_drive_cycle_di
        from dw.dwd_vehicle_xw_drive_cycle_di
        where dt = '%s'
    """ % start_date)

    rn_asc = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("start_time").asc())
    rn_desc = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("start_time").desc())
    cond = [cycle_df.vin == location_df.vin, \
            cycle_df.power_start_time < location_df.end_time, \
            cycle_df.power_end_time > location_df.start_time]
    ret = cycle_df.join(location_df, cond, 'left') \
        .drop(location_df.vin) \
        .withColumn("num_asc", F.row_number().over(rn_asc)) \
        .withColumn("num_desc", F.row_number().over(rn_desc)) \
        .groupBy("vin", "arouse_time", "sleep_time", "power_start_time", "power_end_time") \
        .agg(
        max(when(col("num_asc") == 1, col("start_city_name"))).alias("start_city_name"),
        max(when(col("num_desc") == 1, col("end_city_name"))).alias("end_city_name"),
        max(when(col("num_asc") == 1, col("start_province_name"))).alias("start_province_name"),
        max(when(col("num_desc") == 1, col("end_province_name"))).alias("end_province_name")
    )

    return ret


def cal_max_volt_minus(cycle_sig_df):
    """计算最大电压差

    Args:
        cycle_sig_df (PySpark DataFrame): 循环内信号

    Returns:
        PySpark DataFrame: 最大电压差
    """
    partition_cols = ["vin", "power_start_time", "power_end_time"]
    pivot_sigs = ['CellMaxVolt', 'CellMinVolt', 'RESSCur']
    rn = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("volt_minus").desc())
    asc_num = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("val_start_time").asc())
    desc_num = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("val_start_time").desc())

    ret = pivot_df(cycle_sig_df.filter(col("sig_name").isin(pivot_sigs)), partition_cols, pivot_sigs) \
        .withColumn("volt_minus", col("CellMaxVolt") - col("CellMinVolt")) \
        .withColumn("last_CellMaxVolt", F.lag("CellMaxVolt", 1).over(asc_num)) \
        .withColumn("last_CellMinVolt", F.lag("CellMinVolt", 1).over(asc_num)) \
        .withColumn("desc_rn", F.row_number().over(rn)) \
        .withColumn("desc_num", F.row_number().over(desc_num)) \
        .withColumn("asc_num", F.row_number().over(asc_num)) \
        .groupBy(*partition_cols) \
        .agg(
        max("volt_minus").alias("max_volt_minus"),
        max(when(col("desc_rn") == 1, col("val_start_time"))).alias("max_volt_minus_time"),
        min(col("CellMinVolt")).alias("min_cell_volt"),
        max(col("CellMaxVolt")).alias("max_cell_volt"),
        max(when(col("asc_num") == 1, col("volt_minus"))).alias("start_cell_volt_minus"),
        max(when(col("asc_num") == 1, col("CellMaxVolt"))).alias("start_max_volt"),
        max(when(col("desc_num") == 1, col("CellMaxVolt"))).alias("end_max_volt"),
        max(col("CellMaxVolt")).alias("driving_max_volt"),
        max(when(col("asc_num") == 1, col("CellMinVolt"))).alias("start_min_volt"),
        max(when(col("desc_num") == 1, col("CellMinVolt"))).alias("end_min_volt"),
        max(when(col('asc_num') == 1, col('RESSCur'))).alias('resscur_start'),
        min(when((col('asc_num') == 1) & (F.abs(col('last_CellMinVolt') - col('CellMinVolt') * 1000) <= 30), col('CellMinVolt'))).alias('start_CellMinVolt'),
        max(when((col('asc_num') == 1) & (F.abs(col('last_CellMaxVolt') - col('CellMaxVolt') * 1000) <= 30), col('CellMaxVolt'))).alias('start_CellMaxVolt')
    ) \
        .withColumn('start_ocv_min_soc', when((F.abs(col('resscur_start')) <= 2), col('start_CellMinVolt'))) \
        .withColumn('start_ocv_max_soc', when((F.abs(col('resscur_start')) <= 3), col('start_CellMaxVolt')))

    return ret


def temp_stats(cycle_sig_df):
    """计算电池温度相关统计值

    Args:
        cycle_sig_df (PySpark DataFrame): 循环内信号

    Returns:
        PySpark DataFrame: 温度相关统计值
    """
    partition_cols = ["vin", "power_start_time", "power_end_time"]
    pivot_sigs = ['RESSMaxTemp', 'RESSMinTemp']
    rn = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("temp_minus").desc())
    rn_asc = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("val_start_time").asc())
    rn_desc = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("val_start_time").desc())

    ret = pivot_df(cycle_sig_df.filter(col("sig_name").isin(pivot_sigs)), partition_cols, pivot_sigs) \
        .withColumn("temp_minus", col("RESSMaxTemp") - col("RESSMinTemp")) \
        .withColumn("desc_num", F.row_number().over(rn)) \
        .withColumn("rn_asc", F.row_number().over(rn_asc)) \
        .withColumn("rn_desc", F.row_number().over(rn_desc)) \
        .groupBy(*partition_cols) \
        .agg(
        max(when(col("rn_asc") == 1, col("RESSMaxTemp"))).alias("start_max_temp"),
        max(when(col("rn_asc") == 1, col("RESSMinTemp"))).alias("start_min_temp"),
        max(when(col("rn_desc") == 1, col("RESSMaxTemp"))).alias("end_max_temp"),
        max(when(col("rn_desc") == 1, col("RESSMinTemp"))).alias("end_min_temp"),
        max("temp_minus").alias("max_temp_minus"),
        max(when(col("desc_num") == 1, col("val_start_time"))).alias("max_temp_minus_time"),
        max("RESSMaxTemp").alias("max_batt_temp"),
        avg("RESSMaxTemp").alias("avg_ress_max_temp"),
        avg("RESSMinTemp").alias("avg_ress_min_temp"),
        sum(when(col("RESSMaxTemp") > 45, col("val_start_time").cast("long") - col("val_end_time").cast("long"))).alias("max_over45temp_time")
    )

    return ret


def other_temp_stats(cycle_sig_df):
    """温度相关信号统计值

    Args:
        cycle_sig_df (PySpark DataFrame): 循环内信号

    Returns:
        PySpark DataFrame: 温度信号统计
    """
    partition_cols = ["vin", "power_start_time", "power_end_time"]
    sigs = ['SensorTemp_PosRly', 'BMUTemp', 'SensorTemp_Fuse', 'BMS_ShuntTemp', 'MainrelayNegTemp', 'DCrelayPosTemp'
        , 'DCrelayNegTemp', 'DCchargePosConnetorTemp', 'DCchargeNegConnetorTemp', 'BoostrelayTemp']
    win = Window.partitionBy("vin", "power_start_time", "power_end_time", "sig_name") \
        .orderBy("val_start_time")

    ret = cycle_sig_df.filter(col("sig_name").isin(sigs)) \
        .withColumn("last_end_time", F.lag("val_end_time", 1).over(win)) \
        .withColumn("last_sig_val", F.lag("sig_val", 1).over(win)) \
        .withColumn("time_diff", col("val_start_time") - col("last_end_time") + 1) \
        .withColumn("val_diff", col("sig_val") - col("last_sig_val")) \
        .withColumn("rate", col("val_diff") / col("time_diff")) \
        .groupBy(*partition_cols) \
        .agg(
        max(when(col("sig_name") == "SensorTemp_PosRly", col("sig_val"))).alias("max_posrlytemp"),
        max(when(col("sig_name") == "SensorTemp_PosRly", col("rate"))).alias("max_posrlytemp_rate"),
        max(when(col("sig_name") == "BMUTemp", col("sig_val"))).alias("max_bmutemp"),
        max(when(col("sig_name") == "BMUTemp", col("rate"))).alias("max_bmutemp_rate"),
        max(when(col("sig_name") == "SensorTemp_Fuse", col("sig_val"))).alias("max_fusetemp"),
        max(when(col("sig_name") == "SensorTemp_Fuse", col("rate"))).alias("max_fusetemp_rate"),
        max(when(col("sig_name") == "BMS_ShuntTemp", col("sig_val"))).alias("max_shunttemp"),
        max(when(col("sig_name") == "BMS_ShuntTemp", col("rate"))).alias("max_shunttemp_rate"),
        max(when(col("sig_name") == "MainrelayNegTemp", col("sig_val"))).alias("max_negrlytemp"),
        max(when(col("sig_name") == "MainrelayNegTemp", col("rate"))).alias("max_negrlytemp_rate"),
        max(when(col("sig_name") == "DCrelayPosTemp", col("sig_val"))).alias("max_dcposrlytemp"),
        max(when(col("sig_name") == "DCrelayPosTemp", col("rate"))).alias("max_dcposrlytemp_rate"),
        max(when(col("sig_name") == "DCrelayNegTemp", col("sig_val"))).alias("max_dcnegrlytemp"),
        max(when(col("sig_name") == "DCrelayNegTemp", col("rate"))).alias("max_dcnegrlytemp_rate"),
        max(when(col("sig_name") == "DCchargePosConnetorTemp", col("sig_val"))).alias("max_chargepostemp"),
        max(when(col("sig_name") == "DCchargePosConnetorTemp", col("rate"))).alias("max_chargepostemp_rate"),
        max(when(col("sig_name") == "DCchargeNegConnetorTemp", col("sig_val"))).alias("max_chargenegtemp"),
        max(when(col("sig_name") == "DCchargeNegConnetorTemp", col("rate"))).alias("max_chargenegtemp_rate"),
        max(when(col("sig_name") == "BoostrelayTemp", col("sig_val"))).alias("max_bstrlytemp"),
        max(when(col("sig_name") == "BoostrelayTemp", col("rate"))).alias("max_bstrlytemp_rate")
    )

    return ret


def sig_stats(cycle_sig_df):
    """相关信号统计值

    Args:
        cycle_sig_df (PySpark DataFrame): 循环内信号

    Returns:
        PySpark DataFrame: 信号统计
    """
    sigs = ['DspOtsdTemp', 'RESSCur', 'ActuEgyMd', 'RESSRealSOH', 'RESSRealSOC', 'BMSSysMaxSOCPct'
        , 'BMSSysMinSOCPct', 'TotalOdometer', 'VehSpd', 'TotEnrgCsump'
        , 'HistDisChgEnergy', 'HistChgEnergy', 'HistChgCap', 'HistDisChgCap', 'BPSVal', 'LBMS_SOC','RESSBalSts','RESSTMSt','RESSMaxTempByComp']

    asc_num = Window.partitionBy("vin", "power_start_time", "power_end_time", "sig_name") \
        .orderBy(col("val_start_time").asc())
    desc_num = Window.partitionBy("vin", "power_start_time", "power_end_time", "sig_name") \
        .orderBy(col("val_start_time").desc())
    partition_cols = ["vin", "power_start_time", "power_end_time"]
    win = Window.partitionBy("vin", "power_start_time", "power_end_time", "sig_name") \
        .orderBy("val_start_time")

    ret = cycle_sig_df.filter(col("sig_name").isin(sigs)) \
        .withColumn("rn_asc", F.row_number().over(asc_num)) \
        .withColumn("rn_desc", F.row_number().over(desc_num)) \
        .withColumn("val_durs", col("val_end_time") - col("val_start_time")) \
        .withColumn("last_end_time", F.lag("val_end_time", 1).over(win)) \
        .withColumn("last_sig_val", F.lag("sig_val", 1).over(win)) \
        .withColumn("time_diff", col("val_start_time") - col("last_end_time") + 1) \
        .withColumn("val_diff", col("sig_val") - col("last_sig_val")) \
        .withColumn("rate", col("val_diff") / col("time_diff")) \
        .groupBy(*partition_cols) \
        .agg(
        max(when((col("rn_asc") == 1) & (col("sig_name") == "DspOtsdTemp"), col("sig_val"))).alias("start_external_temp"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "DspOtsdTemp"), col("sig_val"))).alias("end_external_temp"),
        avg(when((col("sig_name") == "RESSCur") & (col("sig_val") < 0), col("sig_val"))).alias("avg_charging_current"),
        avg(when((col("sig_name") == "RESSCur") & (col("sig_val") > 0), col("sig_val"))).alias("avg_discharging_current"),
        sum(when((col("sig_name") == "RESSCur") & (col("sig_val") < 0), col("val_durs"))).alias("batt_chg_dur"),
        sum(when((col("sig_name") == "RESSCur") & (col("sig_val") > 0), col("val_durs"))).alias("batt_dischg_dur"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "ActuEgyMd"), col("sig_val"))).alias("start_driving_mode"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "ActuEgyMd"), col("sig_val"))).alias("end_driving_mode"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "RESSRealSOH"), col("sig_val"))).alias("end_soh"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "RESSRealSOC"), col("sig_val"))).alias("start_real_soc"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "RESSRealSOC"), col("sig_val"))).alias("end_real_soc"),

        sum(when((col("sig_name") == "RESSBalSts") & (col("sig_val") > 0), col("val_durs"))).alias("batt_bal_dur"),  # 累计均衡时长
        sum(when((col("sig_name") == "RESSTMSt") & (col("sig_val").isin(5, 6)), col("val_durs"))).alias("batt_cooling_dur"),  # 开启冷却
        count(when((col("sig_name") == "RESSTMSt") & (col("sig_val").isin(5, 6)) & (col('last_sig_val') == 0), 1)).alias('batt_cooling_num'),  # 开启制冷次数
        sum(when((col("sig_name") == "RESSTMSt") & (col("sig_val").isin(1, 2, 3, 4)), col("val_durs"))).alias("batt_heating_dur"),  # 开启制热
        count(when((col("sig_name") == "RESSTMSt") & (col("sig_val").isin(1, 2, 3, 4)) & (col('last_sig_val') == 0), 1)).alias('batt_heating_num'),  # 开启制热次数

        max(when((col("rn_asc") == 1) & (col("sig_name") == "BMSSysMaxSOCPct"), col("sig_val"))).alias("begin_bmssysmaxsocpct"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "BMSSysMinSOCPct"), col("sig_val"))).alias("begin_bmssysminsocpct"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "BMSSysMaxSOCPct"), col("sig_val"))).alias("end_bmssysmaxsocpct"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "BMSSysMinSOCPct"), col("sig_val"))).alias("end_bmssysminsocpct"),
        min(when((col("rn_asc") == 1) & (col("sig_name") == "TotalOdometer"), col("sig_val"))).alias("start_total_odometer"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "TotalOdometer"), col("sig_val"))).alias("end_total_odometer"),
        max(when(col("sig_name") == 'VehSpd', col("sig_val"))).alias("max_speed"),
        avg(when(col("sig_name") == 'VehSpd', col("sig_val"))).alias("avg_speed"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "TotEnrgCsump"), col("sig_val"))).alias("st_eng"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "TotEnrgCsump"), col("sig_val"))).alias("ed_eng"),
        min(when(col("sig_name") == "BMSSysMinSOCPct", col("sig_val"))).alias("min_soc"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "HistDisChgEnergy"), col("sig_val"))).alias("start_history_discharge_energy"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "HistDisChgEnergy"), col("sig_val"))).alias("end_history_discharge_energy"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "HistChgEnergy"), col("sig_val"))).alias("start_history_charge_energy"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "HistChgEnergy"), col("sig_val"))).alias("end_history_charge_energy"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "HistDisChgCap"), col("sig_val"))).alias("start_history_histdischgcap"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "HistDisChgCap"), col("sig_val"))).alias("end_history_histdischgcap"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "HistChgCap"), col("sig_val"))).alias("start_history_histchgcap"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "HistChgCap"), col("sig_val"))).alias("end_history_histchgcap"),
        max(when(col("sig_name") == "BPSVal", col("rate"))).alias("max_bpsval_rate"),
        min(when(col("sig_name") == "LBMS_SOC", col("sig_val"))).alias("avg_lbms_soc"),
        max(when((col("rn_desc") == 1) & (col("sig_name") == "RESSMaxTempByComp"), col("sig_val"))).alias("end_ressmaxtempbycomp"),
        max(when((col("rn_asc") == 1) & (col("sig_name") == "RESSMaxTempByComp"), col("sig_val"))).alias("start_ressmaxtempbycomp"),
        max(when(col("sig_name") == "RESSMaxTempByComp", col("sig_val"))).alias("max_ressmaxtempbycomp"),

    ) \
        .withColumn("real_soc_minus", col("start_real_soc") - col("end_real_soc")) \
        .withColumn("all_eng", col("ed_eng") - col("st_eng")) \
        .drop("st_eng", "ed_eng")

    return ret


def gen_spd_gt_5km_time(spark, cycle_df, start_date):
    """计算速度大于5km/h的时间

    Args:
        spark (SparkSession): SparkSession
        cycle_df (PySpark DataFrame): 循环
        start_date (str): 日期

    Returns:
        PySpark DataFrame: 添加速度大于5km/h时间的循环
    """
    spd_5km_df = spark.sql(f"""
            select a.vin
            ,a.arouse_time
            ,a.sleep_time
            ,a.running_start_time
            ,a.running_end_time
            ,min(greatest(b.val_start_time,a.running_start_time))as spd5km_start_time
            ,max(least(b.val_end_time,a.running_end_time))as spd5km_end_time
            from
            (
              select 
                vin
                ,arouse_time
                ,sleep_time
                ,time_start running_start_time
                ,time_end running_end_time
            #   from ilad_dw.dwd_vehicle_signal_x_running_cycle_di 
                from batt_dw.dwd_vehicle_signal_bps_x01_t_power_batt_nocharge_cycle_di 
              where dt='{start_date}')a
            inner join
            (select * from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di where dt='{start_date}' and sig_name='VehSpd' and sig_val>=5)b
            on a.vin=b.vin
            and a.running_start_time<b.val_end_time
            and a.running_end_time>b.val_start_time
            group by 
            a.vin
            ,a.arouse_time
            ,a.sleep_time
            ,a.running_start_time
            ,a.running_end_time
    """)
    cond = [cycle_df.vin == spd_5km_df.vin, \
            cycle_df.power_start_time < spd_5km_df.spd5km_end_time, \
            cycle_df.power_end_time > spd_5km_df.spd5km_start_time]
    partition_cols = ["vin", "power_start_time", "power_end_time"]

    ret = cycle_df.join(spd_5km_df, cond) \
        .drop(spd_5km_df.vin) \
        .withColumn("spd5km_start_time", F.greatest(col("spd5km_start_time"), col("power_start_time"))) \
        .withColumn("spd5km_end_time", F.least(col("spd5km_end_time"), col("power_end_time"))) \
        .groupBy(*partition_cols) \
        .agg(
        min("spd5km_start_time").alias("real_driving_start_time"),
        max("spd5km_end_time").alias("real_driving_end_time")
    )

    return ret


def gen_cs_cd_mlg(spark, cycle_df, start_date):
    """计算CS、CD里程

    Args:
        spark (SparkSession): SparkSession
        cycle_df (PySpark DataFrame): 循环
        start_date (str): 日期

    Returns:
        PySpark DataFrame: 添加CS、CD里程的循环
    """
    driving_df = spark.sql("""
        select vin
        ,to_unix_timestamp(start_time, 'yyyy-MM-dd HH:mm:ss') as start_time
        ,to_unix_timestamp(end_time, 'yyyy-MM-dd HH:mm:ss') as end_time
        ,day_cd_mile as mileage_cd
        ,day_cs_mile as mileage_cs
        ,cs_start_total_mile
        ,cs_end_total_mile
        --from dm.dm_vom_drive_cycle_di
        from dw.dwd_vehicle_xw_drive_cycle_di
        where dt = '%s'
    """ % start_date)
    cond = [cycle_df.vin == driving_df.vin,
            cycle_df.power_start_time <= driving_df.start_time,
            cycle_df.power_end_time >= driving_df.end_time]
    partition_cols = ["vin", "power_start_time", "power_end_time"]

    ret = cycle_df.join(driving_df, cond) \
        .drop(driving_df.vin) \
        .groupBy(*partition_cols) \
        .agg(
        sum("mileage_cs").alias("cs_mlg"),
        sum("mileage_cd").alias("cd_mlg"),
        min("cs_start_total_mile").alias("start_engine_mile"),
        max("cs_end_total_mile").alias("end_engine_mile")
    )

    return ret


def cal_pwr(cycle_sig_df):
    """功率统计值

    Args:
        cycle_sig_df (PySpark DataFrame): 循环内信号

    Returns:
        PySpark DataFrame: 功率信号统计
    """
    partition_cols = ["vin", "power_start_time", "power_end_time"]
    pivot_sigs = ['RESSInterVolt', 'RESSCur', 'RESSMaxDisPwr', 'RESSMaxRegenPwr']

    dis_rn = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("dis_pwr").desc())
    reg_rn = Window.partitionBy("vin", "power_start_time", "power_end_time") \
        .orderBy(col("reg_pwr").asc())

    ret = pivot_df(cycle_sig_df.filter(col("sig_name").isin(pivot_sigs)), partition_cols, pivot_sigs) \
        .withColumn("pwr", col("RESSInterVolt") * col("RESSCur"))

    # 放电功率
    ret1 = ret.filter(col("pwr") > 0) \
        .withColumnRenamed("pwr", "dis_pwr") \
        .withColumn("dis_rn", F.row_number().over(dis_rn)) \
        .groupBy(*partition_cols) \
        .agg(
        max("dis_pwr").alias("max_dis_pwr"),
        max(when(col("dis_rn") == 1, col("RESSMaxDisPwr"))).alias("bms_maxdispwr")
    )

    # 回充功率
    ret2 = ret.filter(col("pwr") < 0) \
        .withColumnRenamed("pwr", "reg_pwr") \
        .withColumn("reg_rn", F.row_number().over(reg_rn)) \
        .groupBy(*partition_cols) \
        .agg(
        min("reg_pwr").alias("max_reg_pwr"),
        max(when(col("reg_rn") == 1, col("RESSMaxRegenPwr"))).alias("bms_maxregenpwr")
    )

    return ret1.join(ret2, partition_cols, 'full_outer')


def this_is_sys_main():
    spark.sparkContext.setLogLevel("ERROR")

    start_date = spark.conf.get("spark.args.start_date")

    # 上电循环(排除OTA、充电)
    power_df = spark.sql("""
        select vin, arouse_time, sleep_time, time_start power_start_time, time_end power_end_time
        from batt_dw.dwd_vehicle_signal_bps_x01_t_power_batt_nocharge_cycle_di --整车上电循环排出充电、ota
        where dt = '%s'
    """ % start_date)
    # 添加城市信息
    cycle_df = add_location(spark, power_df, start_date)
    # cycle_df.cache()

    """
    信号处理
    1. TotalOdometer : 去除大于 1000000 的值
    2. sig_val : 去除大于 300 的值
    """
    sig_df = spark.sql(f"""
        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name in ('RESSCur', 'RESSInterVolt', 'ActuEgyMd', 'RESSRealSOH'
            ,'TotEnrgCsump', 'RESSMaxDisPwr', 'RESSMaxRegenPwr'
            ,'HistDisChgEnergy', 'HistChgEnergy', 'BPSVal', 'LBMS_SOC','RESSTMSt')

        union all

        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name in ('TotalOdometer') 
        and sig_val < 1000000

        union all

        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name in ('VehSpd') 
        and sig_val < 300

        union all

        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name in ('SensorTemp_PosRly', 'BMUTemp', 'SensorTemp_Fuse', 'BMS_ShuntTemp'
        ,'RESSMaxTemp', 'RESSMinTemp', 'DspOtsdTemp','MainrelayNegTemp','DCrelayPosTemp'
        ,'DCrelayNegTemp','DCchargePosConnetorTemp','DCchargeNegConnetorTemp','BoostrelayTemp') 
        and sig_val < 200

        union all

        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name in ('HistChgCap', 'HistDisChgCap','RESSBalSts') 
        and sig_val != 0

        union all

        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name in ('RESSRealSOC') 
        and sig_val >= 0 and sig_val <= 100

        union all

        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name in ('BMSSysMaxSOCPct', 'BMSSysMinSOCPct') 
        and sig_val != 50

        union all

        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name in ('CellMaxVolt', 'CellMinVolt') 
        and sig_val != 8.191
        
          union all

        select *
        from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where dt = '{start_date}'
        and sig_name = 'RESSMaxTempByComp'
        and sig_val between 0 and 200
    """)

    # 驾驶循环内信号
    cycle_sig_df = cycle_df.join(sig_df, ['vin', 'arouse_time', 'sleep_time']) \
        .filter((col("power_start_time") < col("val_end_time")) & \
                (col("power_end_time") > col("val_start_time"))) \
        .withColumn("val_start_time", F.greatest(col("val_start_time"), col("power_start_time"))) \
        .withColumn("val_end_time", F.least(col("val_end_time"), col("power_end_time")))
    # cycle_sig_df.cache()

    # 最大电压差
    max_volt_minus_df = cal_max_volt_minus(cycle_sig_df)

    # 电池温度
    temp_df = temp_stats(cycle_sig_df)

    """
    信号统计 :
    1. 外部温度
    2. 充放电电流
    3. 驾驶模式
    4. SOH
    5. SOC
    6. 里程
    7. 车速
    8. 能耗
    9. 均衡时长(2024年8月20日11:37:17 新增) 
    10. 制冷制热时长/频次(2024年8月20日11:37:22 新增)
    """
    sig_stats_df = sig_stats(cycle_sig_df)

    # 速度大于5km/h的时间
    spd_5km_df = gen_spd_gt_5km_time(spark, cycle_df, start_date)

    # 统计cs、cd里程
    cs_cd_df = gen_cs_cd_mlg(spark, cycle_df, start_date)

    # 统计功率
    pwr_df = cal_pwr(cycle_sig_df)

    # 其他温度统计
    other_temp_df = other_temp_stats(cycle_sig_df)

    # 车辆基础信息
    veh_df = spark.sql("""

                SELECT
                a.vin,
                a.is_user_vehicle,
                b.veh_project
                FROM dim.dim_vehicle_delivery_info_df a
                LEFT JOIN dim.dim_vehicle_property_info_df b
                ON a.vin = b.vin AND b.dt = '%s'
                WHERE a.dt = '%s'

    """ % (start_date,start_date))


    # 车辆基础信息-> 历史纯电里程
    cd_mile = spark.sql("""
        select vin,max(cd_total_mile) cd_total_mile
        from batt_dw.dw_vom_battery_basic_df
        where dt between  date_sub('%s',1) AND '%s'
        group by vin 
    """ % (start_date,start_date))

    # dfs = [cycle_df, max_volt_minus_df, temp_df, sig_stats_df, spd_5km_df, cs_cd_df, pwr_df, other_temp_df]
    partitioncols = ['vin', 'power_start_time', 'power_end_time']
    ret = cycle_df \
        .join(max_volt_minus_df, partitioncols, 'left') \
        .join(temp_df, partitioncols, 'left') \
        .join(sig_stats_df, partitioncols, 'left') \
        .join(spd_5km_df, partitioncols, 'left') \
        .join(cs_cd_df, partitioncols, 'left') \
        .join(pwr_df, partitioncols, 'left') \
        .join(other_temp_df, partitioncols, 'left') \
        .join(veh_df, 'vin', 'left') \
        .join(cd_mile, 'vin', 'left') \
        .distinct() \
        .select('vin', 'power_start_time', 'power_end_time', 'arouse_time', 'sleep_time', 'start_city_name', 'end_city_name', 'start_province_name', 'end_province_name',
                round(col('max_volt_minus')*1000).alias('max_volt_minus'), 'max_volt_minus_time', 'start_max_temp', 'start_min_temp', 'end_max_temp', 'end_min_temp', 'max_temp_minus', 'max_batt_temp',
                'max_temp_minus_time', 'start_external_temp', 'end_external_temp', 'avg_charging_current', 'avg_discharging_current', 'batt_dischg_dur',
                'batt_chg_dur', 'start_driving_mode', 'end_driving_mode', 'end_soh', 'start_real_soc', 'end_real_soc', 'real_soc_minus', 'begin_bmssysmaxsocpct',
                'begin_bmssysminsocpct', 'end_bmssysmaxsocpct', 'end_bmssysminsocpct', 'start_total_odometer', 'end_total_odometer', 'start_engine_mile',
                'end_engine_mile', 'max_speed', 'avg_speed', 'real_driving_start_time', 'real_driving_end_time', 'all_eng', 'cd_mlg', 'cs_mlg', 'min_cell_volt',
                'start_cell_volt_minus', 'max_dis_pwr', 'bms_maxdispwr', 'max_reg_pwr', 'bms_maxregenpwr', 'avg_ress_max_temp', 'avg_ress_min_temp', 'min_soc',
                'start_history_discharge_energy', 'end_history_discharge_energy', 'start_history_charge_energy', 'end_history_charge_energy',
                'start_history_histchgcap', 'end_history_histchgcap', 'start_history_histdischgcap', 'end_history_histdischgcap', 'start_max_volt', 'end_max_volt',
                'start_min_volt', 'end_min_volt', 'driving_max_volt', 'is_user_vehicle', 'veh_project', 'start_ocv_min_soc', 'start_ocv_max_soc', 'max_bpsval_rate', 'max_posrlytemp',
                'max_posrlytemp_rate', 'max_bmutemp', 'max_bmutemp_rate', 'max_fusetemp', 'max_fusetemp_rate', 'max_shunttemp', 'max_shunttemp_rate', 'avg_lbms_soc',
                'max_over45temp_time', 'max_negrlytemp', 'max_negrlytemp_rate', 'max_dcposrlytemp', 'max_dcposrlytemp_rate', 'max_dcnegrlytemp', 'max_dcnegrlytemp_rate',
                'max_chargepostemp', 'max_chargepostemp_rate', 'max_chargenegtemp', 'max_chargenegtemp_rate', 'max_bstrlytemp', 'max_bstrlytemp_rate','batt_bal_dur','batt_cooling_dur','batt_heating_dur',
                'batt_cooling_num','batt_heating_num','cd_total_mile','start_ressmaxtempbycomp','end_ressmaxtempbycomp','max_ressmaxtempbycomp')


    # 数据写入hive表
    # ret.show()
    ret.repartition(10).createOrReplaceTempView("res")
    spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")
    spark.sql("ALTER TABLE batt_dw.dws_vehicle_signal_x01_bps_driving_event_di DROP IF EXISTS PARTITION (dt='%s')" % start_date)
    spark.sql(f"""
            INSERT overwrite TABLE batt_dw.dws_vehicle_signal_x01_bps_driving_event_di PARTITION (dt = '{start_date}')
            SELECT
                *
            FROM res
            """)


this_is_sys_main()
