"""
数据表 : batt_dw.dws_vehicle_signal_x01_bc_f_batt_charge_cycle_di
中文描述 : x01电池充电特征表
版本 : 0.1
日期 : 2023-12-18
开发者 : chenchen
是否需要每天调度：是
上游依赖： batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
          dm.dm_vom_drive_cycle_di
          batt_dw.dwd_vehicle_signal_x01_bc_f_batt_charge_cycle_di
          ilad_batt_dw.dwd_vehicle_bms_signal_bound_s_map2_di
2024年8月6日15:58:59 新增 最大电流和平均电流,将real_soc_minus  max_volt_minus   avg_resscur 进行round 取 3位处理
2024年8月12日16:41:58 新增均衡时长统计(RESSBalSts) + 制冷制热时长统计 (RESSTMSt + HPCPileFlag)
2025年4月28日17:16:29 2025年3月11日17:16:08  新增字段 充电桩理性判断字段添加
2025年5月14日16:54:30  新增充电过程中：BMS_RealTimePower 的最小值
2025年8月8日17:30:16   进行w01车辆的充电桩逻辑判定
2025年8月28日15:10:09  W车型的充电桩获取全部从 W01的表获取,并且增加FrtACIncarTemp充电开始的值
2025年12月19日09:41:41 新增信号聚合字段: RESSMaxTempByComp 过程开始结束值以及过程最大值
2026年1月22日13:52:52 数据表替换dm.dm_vom_basic
2026年8月31日09:29:35  增加SOC信号:系统soc: BMSSysSOCPCt
"""

from pyspark.sql import SparkSession
import pyspark.sql.functions as F
from pyspark.sql.window import Window
from pyspark.sql.functions import when, col, udf
from pyspark.sql import DataFrame
from datetime import datetime, timedelta
import numpy as np
import pandas as pd
from ilad_pyspark import pivot_df


def this_is_sys_main():
    spark.sparkContext.setLogLevel("ERROR")

    start_date = spark.conf.get("spark.args.start_date")
    # 充电循环基础表
    win_pos = Window.partitionBy('vin', 'arouse_time', 'sleep_time', 'charge_type').orderBy(col('charge_start_time').asc())
    charing_df = spark.sql(
        """
           select vin,
                  arouse_time,
                  sleep_time,
                  charge_start_time,
                  charge_end_time,
                  start_lowpwr_mode,
                  end_lowpwr_mode,
                  lowpwr_mode_durs,
                  charge_type
           from batt_dw.dwd_vehicle_signal_x01_bc_f_batt_charge_cycle_di
           where dt = '%s'

        """ % start_date) \
        .withColumn('lag_time_end', F.lag('charge_end_time', 1).over(win_pos)) \
        .withColumn('diff_time', col('charge_start_time') - col('lag_time_end')) \
        .withColumn('flag', when(col('diff_time') > 30, 1).otherwise(0)) \
        .withColumn('group_flag', F.sum(col('flag')).over(win_pos)) \
        .groupBy('vin', 'arouse_time', 'sleep_time', 'charge_type', 'group_flag') \
        .agg(
        F.min(col('charge_start_time')).alias('time_start'),
        F.max(col('charge_end_time')).alias('time_end')
    )
    # 原始信号数据
    sig_df = spark.sql(
        """
          SELECT vin, arouse_time, sleep_time, val_start_time, val_end_time, sig_name, sig_val
           from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
           where sig_name in ('RESSCur','RESSRealSOH','RESSSOH','BMSSysMaxSOCPct','BMSSysMinSOCPct','RESSRealSOC','VehicleStatus_MSG_SOCDsp',
           'ACChrgrCnctActn','DCChrgrCnctActn','SOCDsp','HistChgCap','HistDisChgCap','HistChgEnergy','HistDisChgEnergy','BMSSOCCorrStatus',
           "BMS_ShuntTemp","BoostrelayTemp","DCrelayNegTemp","DCrelayPosTemp","DCchargeNegConnetorTemp","DCchargePosConnetorTemp","SensorTemp_Fuse"
           ,"HPCPileFlag","RESSTMSt",'BMS_RealTimePower','BMSSysSOCPCt')
           and dt = '%s'

          union all   

          SELECT vin, arouse_time, sleep_time, val_start_time, val_end_time, sig_name, sig_val
           from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
           where sig_name in ('CellMaxVolt','CellMinVolt')
           and sig_val>0 and sig_val<5
           and dt = '%s'
        
               union all   

          SELECT vin, arouse_time, sleep_time, val_start_time, val_end_time, sig_name, sig_val
           from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
           where sig_name ='ChrgRemainTime'
           and  sig_val< 1440
           and dt = '%s'

           union all

          SELECT vin, arouse_time, sleep_time, val_start_time, val_end_time, sig_name, sig_val
           from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
           where sig_name in ('RESSMinTemp','RESSMaxTemp','RESSAvgTemp','FrtACIncarTemp')
           and sig_val!= 215
           and dt = '%s'

          union all

          SELECT vin, arouse_time, sleep_time, val_start_time, val_end_time, sig_name, sig_val
           from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
           where sig_name = 'RESSBalSts'
           and sig_val!= 0
           and dt = '%s'

           union all

          SELECT vin, arouse_time, sleep_time, val_start_time, val_end_time, sig_name, sig_val
           from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
           where sig_name in ('DspOtsdTemp')
           and sig_val <= 100
           and dt = '%s'

           union all

           SELECT vin, arouse_time, sleep_time, val_start_time, val_end_time, sig_name, sig_val
              from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
              where sig_name in ('TotalOdometer','CDTotalOdometer')
              and sig_val <= 1000000
              and dt ='%s' 
              
             union all

           SELECT vin, arouse_time, sleep_time, val_start_time, val_end_time, sig_name, sig_val
              from batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
              where sig_name ='RESSMaxTempByComp'
              and sig_val between 0 and 200
              and dt ='%s'
        """ % (start_date, start_date, start_date, start_date, start_date, start_date, start_date, start_date))
    # 车辆驾驶循环城市、省份信息
    location_df = spark.sql(
        """
           SELECT vin
           ,cast(power_start_time as int) start_time
           ,cast(power_end_time as int) end_time
           ,start_city_name
           ,start_province_name
           from batt_dw.dws_vehicle_signal_x01_bps_driving_event_di
           where dt = '%s'
           and start_city_name is not null
        """ % start_date)

    city_df = charing_df.join(location_df, ['vin'], 'left') \
        # 充电结束时间在驾驶开始时间之前或者充电开始时间在驾驶结束时间之后
    .filter((col('time_end') <= col('start_time')) | (col('time_start') >= col('end_time'))) \
        .groupBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type') \
        .agg(
        F.first(col('start_city_name')).alias('city_name'),
        F.first(col('start_province_name')).alias('province_name')
    )

    # .filter((col('time_end') < col('start_time')) &\
    #                 (col('end_time')>col('next_time_start'))) \

    win_asc = Window.partitionBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type', 'sig_name').orderBy(
        col('val_start_time').asc())
    win_desc = Window.partitionBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type', 'sig_name').orderBy(
        col('val_start_time').desc())

    charing_sig_df = sig_df.join(charing_df, ['vin', 'arouse_time', 'sleep_time']) \
        .filter((col('val_start_time') < col('time_end')) & (col('val_end_time') > col('time_start')))
    # charing_sig_df.cache()

    win_max = Window.partitionBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type', 'sig_name').orderBy(
        col('sig_val').desc())
    res_charging = charing_sig_df.withColumn('asc_num', F.row_number().over(win_asc)) \
        .withColumn("lag_sig_val", F.lag("sig_val", 1).over(win_asc)) \
        .withColumn('desc_num', F.row_number().over(win_desc)) \
        .withColumn('neg_num', F.row_number().over(win_max)) \
        .withColumn("val_durs", col("val_end_time") - col("val_start_time")) \
        .groupBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type') \
        .agg(
        F.max(when((col('sig_name') == 'RESSRealSOH') & (col('desc_num') == 1), col('sig_val'))).alias('realsoh'),
        F.max(when((col('sig_name') == 'RESSSOH') & (col('desc_num') == 1), col('sig_val'))).alias('resssoh'),
        F.max(when((col('sig_name') == 'BMSSysMaxSOCPct') & (col('asc_num') == 1), col('sig_val'))).alias('start_bmssysmax_soc'),
        F.max(when((col('sig_name') == 'BMSSysMinSOCPct') & (col('asc_num') == 1), col('sig_val'))).alias('start_bmssysmin_soc'),
        F.max(when((col('sig_name') == 'BMSSysSOCPCt') & (col('asc_num') == 1), col('sig_val'))).alias('start_bmssyssocpct'),
        F.max(when((col('sig_name') == 'BMSSysMaxSOCPct') & (col('desc_num') == 1), col('sig_val'))).alias('end_bmssysmax_soc'),
        F.max(when((col('sig_name') == 'BMSSysMinSOCPct') & (col('desc_num') == 1), col('sig_val'))).alias('end_bmssysmin_soc'),
        F.max(when((col('sig_name') == 'BMSSysSOCPCt') & (col('desc_num') == 1), col('sig_val'))).alias('end_bmssyssocpct'),
        F.max(when((col('sig_name') == 'RESSRealSOC') & (col('asc_num') == 1), col('sig_val'))).alias('real_soc_start'),
        F.max(when((col('sig_name') == 'RESSRealSOC') & (col('desc_num') == 1), col('sig_val'))).alias('real_soc_end'),
        F.max(when((col('sig_name') == 'RESSAvgTemp') & (col('asc_num') == 1), col('sig_val'))).alias('start_avg_temp'),
        F.max(when((col('sig_name') == 'RESSAvgTemp') & (col('desc_num') == 1), col('sig_val'))).alias('end_avg_temp'),
        F.max(when((col('sig_name') == 'DspOtsdTemp') & (col('asc_num') == 1), col('sig_val'))).alias('start_external_temp'),
        F.max(when((col('sig_name') == 'DspOtsdTemp') & (col('desc_num') == 1), col('sig_val'))).alias('end_external_temp'),
        F.min(when((col('sig_name') == 'SOCDsp') & (col('sig_val') == 80), col('val_start_time'))).alias('ipc_soc_eighty_time'),
        F.min(when((col('sig_name') == 'SOCDsp') & (col('sig_val') == 100), col('val_start_time'))).alias('ipc_soc_onehundred_time'),
        F.max(when(col('sig_name') == 'RESSMaxTemp', col('sig_val'))).alias('max_pack_max_temp'),
        F.max(when((col('neg_num') == 1) & (col('sig_name') == 'RESSMaxTemp'), col('val_start_time'))).alias('max_pack_max_temp_time'),
        F.min(when((col('sig_name') == 'RESSCur') & (col('sig_val') < 0), col('val_start_time'))).alias('real_charging_start_time'),
        F.max(when((col('sig_name') == 'RESSCur') & (col('sig_val') < 0), col('val_start_time'))).alias('real_charging_end_time'),
        F.max(when((col('sig_name') == 'HistChgCap') & (col('asc_num') == 1), col('sig_val'))).alias('start_pack_histchgcap'),
        F.max(when((col('sig_name') == 'HistChgCap') & (col('desc_num') == 1), col('sig_val'))).alias('end_pack_histchgcap'),
        F.max(when((col('sig_name') == 'HistChgEnergy') & (col('asc_num') == 1), col('sig_val'))).alias('start_pack_histchargeenergy'),
        F.max(when((col('sig_name') == 'HistChgEnergy') & (col('desc_num') == 1), col('sig_val'))).alias('end_pack_histchargeenergy'),
        F.max(when((col('sig_name') == 'HistDisChgCap') & (col('asc_num') == 1), col('sig_val'))).alias('start_pack_histdischgcap'),
        F.max(when((col('sig_name') == 'HistDisChgCap') & (col('desc_num') == 1), col('sig_val'))).alias('end_pack_histdischgcap'),
        F.max(when((col('sig_name') == 'HistDisChgEnergy') & (col('asc_num') == 1), col('sig_val'))).alias(
            'start_pack_histdischargeenergy'),
        F.max(when((col('sig_name') == 'HistDisChgEnergy') & (col('desc_num') == 1), col('sig_val'))).alias('end_pack_histdischargeenergy'),
        F.max(when((col('sig_name') == 'TotalOdometer') & (col('asc_num') == 1), col('sig_val'))).alias('start_totalodometer'),
        # F.max(when((col('sig_name')=='TotalOdometer') & (col('desc_num')==1),col('sig_val'))).alias('end_totalodometer'),
        F.max(when((col('sig_name') == 'CDTotalOdometer') & (col('asc_num') == 1), col('sig_val'))).alias('start_cdtotalodometer'),
        # F.max(when((col('sig_name')=='CDTotalOdometer') & (col('desc_num')==1),col('sig_val'))).alias('end_cdtotalodometer')
        F.max(when((col('sig_name') == 'ChrgRemainTime') & (col('asc_num') == 1), col('sig_val'))).alias('chg_remain_time'),
        F.max(when((col('sig_name') == 'BMSSOCCorrStatus') & (col('desc_num') == 1) & ((col('sig_val') == 1) | (col('sig_val') == 10)),
                   1)).alias('is_socfullchgcorr'),
        F.max(when((col('sig_name') == 'RESSCur') & (col('asc_num') == 1), col('sig_val'))).alias('resscur_start'),

        F.min(when((col('sig_name') == 'RESSCur') & (col('sig_val') < 0), col('sig_val'))).alias('resscur_max'),
        F.avg(when((col('sig_name') == 'RESSCur') & (col('sig_val') < 0), col('sig_val'))).alias('resscur_avg'),

        F.sum(when((col("sig_name") == "RESSBalSts") & (col("sig_val") > 0), col("val_durs"))).alias("batt_bal_dur"),  # 累计均衡时长
        # F.sum(when((col("sig_name") == "HPCPileFlag") & (col("sig_val") == 1), col("val_durs"))).alias("hpc_chrg_dur"),  # hpc充电时长 不能在这里算
        # F.sum(when((col("sig_name") == "HPCPileFlag") & (col("sig_val") == 0), col("val_durs"))).alias("not_hpc_chrg_dur"),  # 非hpc充电时长,

        F.min(when((col('sig_name') == 'CellMinVolt') & (col('asc_num') == 1) & (F.abs(col('lag_sig_val') - col('sig_val') * 1000) <= 30),
                   col('sig_val'))).alias('start_CellMinVolt'),
        F.max(when((col('sig_name') == 'CellMaxVolt') & (col('asc_num') == 1) & (F.abs(col('lag_sig_val') - col('sig_val') * 1000) <= 30),
                   col('sig_val'))).alias('start_CellMaxVolt'),
        F.max(when(col('sig_name') == 'BMS_ShuntTemp', col('sig_val'))).alias('max_shunttemp'),
        F.max(when(col('sig_name') == 'BoostrelayTemp', col('sig_val'))).alias('max_bstrlytemp'),
        F.max(when(col('sig_name') == 'DCrelayNegTemp', col('sig_val'))).alias('max_dcnegrlytemp'),
        F.max(when(col('sig_name') == 'DCrelayPosTemp', col('sig_val'))).alias('max_dcposrlytemp'),
        F.max(when(col('sig_name') == 'DCchargeNegConnetorTemp', col('sig_val'))).alias('max_chargenegtemp'),
        F.max(when(col('sig_name') == 'DCchargePosConnetorTemp', col('sig_val'))).alias('max_chargepostemp'),
        F.max(when(col('sig_name') == 'SensorTemp_Fuse', col('sig_val'))).alias('max_fusetemp'),
        F.max(when((col('sig_name') == 'SOCDsp') & (col('asc_num') == 1), col('sig_val'))).alias('dsp_soc_start'),
        F.max(when((col('sig_name') == 'SOCDsp') & (col('desc_num') == 1), col('sig_val'))).alias('dsp_soc_end'),
        F.min(when((col('sig_name') == 'SOCDsp') & (col('sig_val') == 20), col('val_start_time'))).alias('ipc_soc_twenty_time'),
        F.min(when((col('sig_name') == 'BMS_RealTimePower'), col('sig_val'))).alias('bms_realtimepower_min'),
        F.max(when((col('sig_name') == 'FrtACIncarTemp') & (col('asc_num') == 1), col('sig_val'))).alias('frtacincartemp_start'),
        F.max(when((col('sig_name') == 'RESSMaxTempByComp') & (col('asc_num') == 1), col('sig_val'))).alias('ressmaxtempbycomp_start'),
        F.max(when((col('sig_name') == 'RESSMaxTempByComp') & (col('desc_num') == 1), col('sig_val'))).alias('ressmaxtempbycomp_end'),
        F.max(when((col('sig_name') == 'RESSMaxTempByComp') & (col('neg_num') == 1), col('sig_val'))).alias('max_ressmaxtempbycomp')
    ) \
        .withColumn('chg_energy', col('end_pack_histchargeenergy') - col('start_pack_histchargeenergy')) \
        .withColumn('start_ocv_min_soc', when((F.abs(col('resscur_start')) <= 2), col('start_CellMinVolt'))) \
        .withColumn('start_ocv_max_soc', when((F.abs(col('resscur_start')) <= 3), col('start_CellMaxVolt'))) \
        .withColumn('real_soc_minus', col('real_soc_end') - col('real_soc_start')) \
        .withColumn("date_start", F.from_unixtime(col("time_start"), "yyyy-MM-dd"))

    # 拉平表
    win_ress = Window.partitionBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type').orderBy(
        col('val_start_time').asc())
    partitioncols = ['vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type']
    pivot_items = ['CellMaxVolt', 'CellMinVolt', 'RESSMinTemp', 'RESSMaxTemp', 'ACChrgrCnctActn', 'DCChrgrCnctActn', 'HPCPileFlag',
                   'RESSTMSt']
    pdf = pivot_df(charing_sig_df, partitioncols, pivot_items) \
        .withColumn('volt_diff', col('CellMaxVolt') - col('CellMinVolt')) \
        .withColumn('temp_diff', col('RESSMaxTemp') - col('RESSMinTemp')) \
        .withColumn('win_neg', F.row_number().over(Window.partitionBy(*partitioncols).orderBy(col('temp_diff').desc()))) \
        .withColumn("lag_resstmst_sig_val", F.lag("RESSTMSt", 1).over(win_ress)) \
        .withColumn("val_durs1", col("val_end_time") - col("val_start_time")) \
        .filter(col("val_durs1").cast("int") >= 0) \
        .withColumn('chrg_flag',
                    when((col('HPCPileFlag') == 1) & (col('RESSTMSt').isin(5, 6)), F.lit('156'))
                    .when((col('HPCPileFlag') == 1) & (col('RESSTMSt').isin(1, 2, 3, 4)), F.lit('1234'))
                    .when((col('HPCPileFlag') == 0) & (col('RESSTMSt').isin(5, 6)), F.lit('056'))
                    .when((col('HPCPileFlag') == 0) & (col('RESSTMSt').isin(1, 2, 3, 4)), F.lit('01234')
                          )) \
        .withColumn('num_flag',
                    when((col('RESSTMSt').isin(5, 6)) & (col('lag_resstmst_sig_val') == 0), F.lit(1))
                    .when((col('RESSTMSt').isin(1, 2, 3, 4)) & (col('lag_resstmst_sig_val') == 0), F.lit(1))
                    .otherwise(F.lit(0))
                    ) \
        .groupBy(*partitioncols) \
        .agg(
        F.max(col('volt_diff')).alias('max_volt_minus'),
        F.max(col('temp_diff')).alias('max_temp_minus'),
        F.max(when(col('win_neg') == 1, col('val_start_time'))).alias('max_temp_time'),
        F.min(when((col('charge_type') == 2) & (col('DCChrgrCnctActn') == 1), col('val_start_time')) \
              .when((col('charge_type') == 1) & (col('ACChrgrCnctActn') == 1), col('val_start_time'))).alias('gun_in_start_time'),
        F.min(when((col('charge_type') == 2) & (col('DCChrgrCnctActn') == 1), col('val_start_time')) \
              .when((col('charge_type') == 1) & (col('ACChrgrCnctActn') == 1), col('val_start_time'))).alias('gun_out_end_time'),

        F.sum(when(((col("HPCPileFlag") == 1) & (col('val_start_time') >= col('time_start')) & (col('val_end_time') <= col('time_end'))),
                   col('val_durs1'))).alias("hpc_chrg_dur"),  # hpc充电时长 不能在这里算
        F.sum(when(((col("HPCPileFlag") == 0) & (col('val_start_time') >= col('time_start')) & (col('val_end_time') <= col('time_end'))),
                   col('val_durs1'))).alias("not_hpc_chrg_dur"),  # 非hpc充电时长,

        F.sum(when(col('chrg_flag') == '156', col('val_durs1'))).alias('hpc_cooling_dur'),  # hpc制冷时长
        F.count(when((col('chrg_flag') == '156') & (col('num_flag') == 1), 1)).alias('hpc_cooling_num'),  # hpc制冷次数

        F.sum(when(col('chrg_flag') == '1234', col('val_durs1'))).alias('hpc_heating_dur'),  # hpc制热时长
        F.count(when((col('chrg_flag') == '1234') & (col('num_flag') == 1), 1)).alias('hpc_heating_num'),  # hpc制冷次数

        F.sum(when(col('chrg_flag') == '056', col('val_durs1'))).alias('not_hpc_cooling_dur'),  # 非hpc制冷时长
        F.count(when((col('chrg_flag') == '056') & (col('num_flag') == 1), 1)).alias('not_hpc_cooling_num'),  # 非hpc制冷次数

        F.sum(when(col('chrg_flag') == '01234', col('val_durs1'))).alias('not_hpc_heating_dur'),  # 非hpc制热时长
        F.count(when((col('chrg_flag') == '01234') & (col('num_flag') == 1), 1)).alias('not_hpc_heating_num'),  # 非hpc制热次数
    )

    real_charge_df = res_charging.select('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type',
                                         'real_charging_start_time', 'real_charging_end_time')
    win_pos_real = Window.partitionBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type',
                                      'real_charging_start_time', 'real_charging_end_time', 'sig_name').orderBy(
        col('val_start_time').asc())
    win_neg_real = Window.partitionBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type',
                                      'real_charging_start_time', 'real_charging_end_time', 'sig_name').orderBy(
        col('val_start_time').desc())
    real_charge_detail = real_charge_df.join(charing_sig_df, partitioncols) \
        .filter((col('val_start_time') < col('real_charging_end_time')) & (col('val_end_time') > col('real_charging_start_time'))) \
        .withColumn('asc_num', F.row_number().over(win_asc)) \
        .withColumn('desc_num', F.row_number().over(win_desc)) \
        .groupBy('vin', 'arouse_time', 'sleep_time', 'time_start', 'time_end', 'charge_type', 'real_charging_start_time',
                 'real_charging_end_time') \
        .agg(
        F.max(when((col('sig_name') == 'RESSMinTemp') & (col('asc_num') == 1), col('sig_val'))).alias('real_start_ressmin_temp'),
        F.max(when((col('sig_name') == 'RESSMaxTemp') & (col('asc_num') == 1), col('sig_val'))).alias('real_start_ressmax_temp'),
        F.max(when((col('sig_name') == 'RESSMinTemp') & (col('desc_num') == 1), col('sig_val'))).alias('real_end_ressmin_temp'),
        F.max(when((col('sig_name') == 'RESSMaxTemp') & (col('desc_num') == 1), col('sig_val'))).alias('real_end_ressmax_temp'),
        F.max(when((col('sig_name') == 'CellMaxVolt') & (col('asc_num') == 1), col('sig_val'))).alias('real_start_max_voltage'),
        F.max(when((col('sig_name') == 'CellMinVolt') & (col('asc_num') == 1), col('sig_val'))).alias('real_start_min_voltage'),
        F.max(when((col('sig_name') == 'CellMaxVolt') & (col('desc_num') == 1), col('sig_val'))).alias('real_end_max_voltage'),
        F.max(when((col('sig_name') == 'CellMinVolt') & (col('desc_num') == 1), col('sig_val'))).alias('real_end_min_voltage')
    )
    # # 日期时间
    dim_df = spark.sql(
        """
           select day_short_desc AS date_start,
              day_type AS day_type_end
              from dim.dim_day --2035年前日期信息数据已存在,无需添加调度依赖
        """)
    # # ntc温度表
    ntc_temp_df = spark.sql(
        """
           select vin, signal_time collect_time,signal_value_json bms_sensortemp_map
           from ilad_batt_dw.dwd_vehicle_bms_signal_bound_s_map2_di
           where dt = '%s'
        """ % start_date) \
        .join(pdf, ['vin'], 'right') \
        .filter((col('time_start') <= col('collect_time')) & (col('time_end') >= col('collect_time'))) \
        .groupBy(partitioncols) \
        .agg(
        F.last(when(col('max_temp_time') >= col('collect_time'), col('bms_sensortemp_map'))).alias('max_diff_ntc_temp_map')
        # F.first(when(col('max_temp_time')<=col('collect_time'),col('bms_sensortemp_map'))).alias('max_diff_ntc_temp_map')
    )

    basic_df = spark.sql(
        f"""
--                 select vin,is_user_vehicle,veh_series_no from dm.dm_vom_basic where dt = '{start_date}'
                SELECT
                a.vin,
                a.is_user_vehicle,
                b.veh_series_no
                FROM dim.dim_vehicle_delivery_info_df a
                LEFT JOIN dim.dim_vehicle_property_info_df b
                ON a.vin = b.vin AND b.dt = '{start_date}'
                WHERE a.dt = '{start_date}'
                """)
    partitioncols2 = partitioncols + ['real_charging_start_time', 'real_charging_end_time']
    res = res_charging \
        .join(city_df, partitioncols, 'left') \
        .join(pdf, partitioncols, 'left') \
        .join(dim_df, ['date_start'], 'left') \
        .join(ntc_temp_df, partitioncols, 'left') \
        .join(real_charge_detail, partitioncols2, 'left') \
        .join(basic_df, ['vin'], 'left') \
        .select('vin', 'time_start', 'time_end', 'charge_type', 'city_name', 'province_name', 'real_charging_start_time',
                'real_charging_end_time', 'realsoh', 'resssoh',
                'start_bmssysmax_soc', 'start_bmssysmin_soc', 'end_bmssysmax_soc', 'end_bmssysmin_soc', 'real_soc_start', 'real_soc_end',
                'start_ocv_min_soc', 'start_ocv_max_soc',
                F.round('real_soc_minus', 1).alias('real_soc_minus'), F.round('max_volt_minus', 3).alias('max_volt_minus'),
                'real_start_ressmin_temp', 'real_start_ressmax_temp',
                'real_end_ressmin_temp', 'real_end_ressmax_temp', 'start_avg_temp',
                'end_avg_temp', 'max_temp_minus', 'start_external_temp', 'gun_in_start_time', 'gun_out_end_time', 'end_external_temp',
                'ipc_soc_eighty_time', 'ipc_soc_onehundred_time',
                'max_pack_max_temp', 'max_pack_max_temp_time', 'max_diff_ntc_temp_map', 'start_pack_histchgcap', 'end_pack_histchgcap',
                'start_pack_histchargeenergy',
                'end_pack_histchargeenergy', 'start_pack_histdischgcap', 'end_pack_histdischgcap', 'start_pack_histdischargeenergy',
                'end_pack_histdischargeenergy',
                'real_start_max_voltage', 'real_start_min_voltage', 'real_end_max_voltage', 'real_end_min_voltage', 'chg_remain_time',
                F.round('chg_energy', 1).alias('chg_energy'),
                'day_type_end', 'start_totalodometer', 'start_cdtotalodometer', 'is_user_vehicle', 'veh_series_no', 'is_socfullchgcorr',
                'max_shunttemp', 'max_bstrlytemp', 'max_dcnegrlytemp', 'max_dcposrlytemp', 'max_chargenegtemp', 'max_chargepostemp',
                'max_fusetemp', 'dsp_soc_start', 'dsp_soc_end',
                'ipc_soc_twenty_time',
                F.round('resscur_avg', 2).alias('resscur_avg'), 'resscur_max',
                'batt_bal_dur', 'hpc_chrg_dur', 'not_hpc_chrg_dur',
                'hpc_cooling_dur', 'hpc_cooling_num', 'hpc_heating_dur', 'hpc_heating_num',
                'not_hpc_cooling_dur', 'not_hpc_cooling_num', 'not_hpc_heating_dur', 'not_hpc_heating_num', 'bms_realtimepower_min',
                'frtacincartemp_start',
                'ressmaxtempbycomp_start', 'ressmaxtempbycomp_end', 'max_ressmaxtempbycomp','start_bmssyssocpct','end_bmssyssocpct'
                ) \
        .distinct()
    chrg_type_df = spark.sql(f'''
                select
                        distinct 
                        vin,
                        time_start,
                        time_end,
                        dcchrgdevmaxoutvol,
                        dcchrgdevmaxoutcur,
                        dcchrgpower,
                        new_type type
                from batt_dw.dwd_vehicle_bms_x_charging_pcile_type
                where dt = '{start_date}'
                and vin in (
                 select
            distinct vin from batt_dw.dw_vom_battery_basic_df  
            where dt = '{start_date}'
            and veh_series_no not like 'W0%'
                )

                union all

                select 
                        distinct 
                        vin,
                        time_start,
                        time_end,
                        dcchrgdevmaxoutvol,
                        dcchrgdevmaxoutcur,
                        dcchrgdevmaxoutvol *dcchrgdevmaxoutcur /1000 dcchrgpower,
                        type
                from batt_dw.dwd_vehicle_bms_charging_pcile_type
                where dt = '{start_date}'
                  and vin in (
                 select
            distinct vin from batt_dw.dw_vom_battery_basic_df  
            where dt = '{start_date}'
            and veh_series_no  like 'W0%'
                )
            ''')
    ret = res.join(chrg_type_df, ['vin', 'time_start', 'time_end'], 'left') \
        .select('vin', 'time_start', 'time_end', 'charge_type', 'city_name', 'province_name',
                'real_charging_start_time', 'real_charging_end_time', 'realsoh', 'resssoh',
                'start_bmssysmax_soc', 'start_bmssysmin_soc', 'end_bmssysmax_soc', 'end_bmssysmin_soc',
                'real_soc_start', 'real_soc_end', 'start_ocv_min_soc', 'start_ocv_max_soc',
                'real_soc_minus', 'max_volt_minus', 'real_start_ressmin_temp', 'real_start_ressmax_temp',
                'real_end_ressmin_temp', 'real_end_ressmax_temp', 'start_avg_temp',
                'end_avg_temp', 'max_temp_minus', 'start_external_temp', 'gun_in_start_time', 'gun_out_end_time',
                'end_external_temp', 'ipc_soc_eighty_time', 'ipc_soc_onehundred_time',
                'max_pack_max_temp', 'max_pack_max_temp_time', 'max_diff_ntc_temp_map', 'start_pack_histchgcap',
                'end_pack_histchgcap', 'start_pack_histchargeenergy',
                'end_pack_histchargeenergy', 'start_pack_histdischgcap', 'end_pack_histdischgcap',
                'start_pack_histdischargeenergy', 'end_pack_histdischargeenergy',
                'real_start_max_voltage', 'real_start_min_voltage', 'real_end_max_voltage', 'real_end_min_voltage',
                'chg_remain_time', 'chg_energy',
                'day_type_end', 'start_totalodometer', 'start_cdtotalodometer', 'is_user_vehicle', 'veh_series_no',
                'is_socfullchgcorr',
                'max_shunttemp', 'max_bstrlytemp', 'max_dcnegrlytemp', 'max_dcposrlytemp', 'max_chargenegtemp',
                'max_chargepostemp', 'max_fusetemp', 'dsp_soc_start', 'dsp_soc_end',
                'ipc_soc_twenty_time',
                'resscur_avg', 'resscur_max',
                'batt_bal_dur', 'hpc_chrg_dur', 'not_hpc_chrg_dur',
                'hpc_cooling_dur', 'hpc_cooling_num', 'hpc_heating_dur', 'hpc_heating_num',
                'not_hpc_cooling_dur', 'not_hpc_cooling_num', 'not_hpc_heating_dur', 'not_hpc_heating_num',
                'dcchrgdevmaxoutvol', 'dcchrgdevmaxoutcur', 'dcchrgpower', 'type', 'bms_realtimepower_min', 'frtacincartemp_start',
                'ressmaxtempbycomp_start', 'ressmaxtempbycomp_end', 'max_ressmaxtempbycomp','start_bmssyssocpct','end_bmssyssocpct'
                )
    # ret.show()
    ret.repartition(10).createOrReplaceTempView('res')
    spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")
    spark.sql("ALTER TABLE batt_dw.dws_vehicle_signal_x01_bc_f_batt_charge_cycle_di DROP IF EXISTS PARTITION (dt='%s')" % start_date)
    spark.sql("""
                    INSERT OVERWRITE TABLE batt_dw.dws_vehicle_signal_x01_bc_f_batt_charge_cycle_di PARTITION (dt = '%s')
                    SELECT
                        *
                        FROM res
                  """ % start_date)


this_is_sys_main()
