# 数据表 : batt_dw.dim_xw_soc_slice_event_sig_di
# 中文描述 : X/W平台基于循环与SOC切片信号表
# 版本 : 0.1
# 日期 : 2025-05-16
# 开发者 : liuguanzhang
# 是否需要每天调度：是

# 获取事件开始与结束数据
## pysaprk代码调试
from pyspark.sql import SparkSession
import pyspark.sql.functions as F
from pyspark.sql.window import Window
from ilad_pyspark import pivot_df

def sig_data(spark, start_date):
    sig = f'''
        select
            vin,
            val_start_time,
            val_end_time,
            sig_name,
            sig_val
        from
            batt_dw.dwd_vehicle_bms_sig_val_bound_dynamic_di
        where
            dt between date_sub('{start_date}', 1) and '{start_date}'
            and sig_name in ('RESSAvgTemp', 'RESSRealSOC',
            --    'RESSCur',
                  'RESSMaxTemp',
            --    'RESSMinTemp', 'CellMinVolt', 
                'CellMaxVolt'
                )
            and val_start_time < val_end_time
            and vin in (
                select distinct
                    vin
                from
                    batt_dw.dw_vom_battery_basic_df
                where
                    dt = '{start_date}'
                    and veh_series_no not like 'M%'
            )
            and (
                (sig_name = 'RESSAvgTemp' and sig_val != 215)
                or (sig_name = 'RESSRealSOC' and sig_val != 102.3)
            --    or (sig_name = 'RESSCur')
                or (sig_name = 'RESSMaxTemp' and sig_val != 215)
            --    or (sig_name = 'RESSMinTemp' and sig_val != 215)
            --    or (sig_name = 'CellMinVolt' and sig_val>0 and sig_val<5)
                or (sig_name = 'CellMaxVolt' and sig_val>0 and sig_val<5)
            )
            -- AND vin = 'HLX33B123R1633528'
    '''
    df_sig = spark.sql(sig)
    return df_sig

def event_data(spark, start_date):
    event = f'''
        SELECT
            vin,
            cast(power_start_time as bigint) start_time,
            cast(power_end_time as bigint) end_time,
            'dchg' as event
        FROM
            batt_dw.dws_vehicle_signal_x01_bps_driving_event_di
        WHERE
            dt = '{start_date}'
            -- AND vin = 'HLX33B123R1633528'
        UNION
        select
            vin,
            cast(time_start as bigint) start_time,
            cast(time_end as bigint) end_time,
            charge_type as event
        FROM
            batt_dw.dws_vehicle_signal_x01_bc_f_batt_charge_cycle_di
        WHERE
            dt = '{start_date}'
            -- AND vin = 'HLX33B123R1633528'
    '''

    df_event = spark.sql(event)
    return df_event

def this_is_sys_main():
    spark.sparkContext.setLogLevel("ERROR")
    start_date = spark.conf.get('spark.args.start_date')
    df_sig = sig_data(spark, start_date)
    df_event = event_data(spark, start_date)

    # # 合并SOC信号与循环事件
    # df_soc_sig = df_sig.filter(F.col("sig_name") == 'RESSRealSOC')

    # df_soc_event_sig = df_event.join(df_soc_sig, on="vin", how="inner").filter(
    #     (F.col("val_start_time") <= F.col("end_time")) &
    #     (F.col("val_end_time") >= F.col("start_time"))
    # ).drop('sig_name') \
    # .withColumnRenamed("sig_val", "soc") \
    # .withColumnRenamed("val_start_time", "soc_start_time") \
    # .withColumnRenamed("val_end_time", "soc_end_time")

    # print("df_soc_event_sig这里成功了吗？")
    # print(df_soc_event_sig.columns)

    # # 合并其他信号与SOC信号事件
    # soc_sig_lst = ["RESSAvgTemp", "RESSMaxTemp", "RESSMinTemp", "CellMinVolt", "CellMaxVolt", "RESSCur"]
    # df_joined = df_soc_event_sig.alias('sb').join(
    #     df_sig.alias('s'),
    #     on = [
    #         F.col('sb.vin') == F.col('s.vin'),
    #         F.col('sb.soc_end_time') >= F.col('s.val_start_time'),
    #         F.col('sb.soc_start_time') <= F.col('s.val_end_time'),
    #         F.col('s.sig_name').isin(soc_sig_lst)
    #     ],
    #     how = 'left'
    # )

    # print("df_joined这里成功了吗？")
    # print(df_joined.columns)

    # # 处理信号时间窗口问题
    # agg_exprs = []
    # soc_sig_name = ['temp', 'max_temp', 'min_temp', 'min_volt', 'max_volt', 'cur']
    # for i in range(len(soc_sig_lst)):
    #     agg_exprs.extend([
    #         F.max(F.when(F.col("sig_name") == soc_sig_lst[i], F.col("sig_val"))).alias(soc_sig_name[i]),
    #         F.greatest(
    #             F.first('soc_start_time'),
    #             F.min(F.when(F.col('sig_name') == soc_sig_lst[i], F.col('val_start_time')))
    #         ).alias(f'{soc_sig_name[i]}_start_time'),
    #         F.least(
    #             F.first('soc_end_time'),
    #             F.max(F.when(F.col('sig_name') == soc_sig_lst[i], F.col('val_end_time')))
    #         ).alias(f'{soc_sig_name[i]}_end_time')
    #     ])

    # result_df = df_joined \
    #                 .groupBy('sb.vin', 'start_time', 'end_time', 'event', 'soc', 'soc_start_time', 'soc_end_time') \
    #                 .agg(*agg_exprs)

    df_event_sig = df_event.join(df_sig, on="vin", how="inner").filter(
        (F.col("val_start_time") <= F.col("end_time")) &
        (F.col("val_end_time") >= F.col("start_time"))
    ).select('vin', 'start_time', 'end_time', 'event', 'val_start_time', 'val_end_time', 'sig_name', 'sig_val')

    result_df = pivot_df(df_event_sig, ['vin', 'event', 'start_time', 'end_time'], ['RESSAvgTemp', 'RESSRealSOC',
                    #  'RESSCur',
                     'RESSMaxTemp',
                    #  'RESSMinTemp', 'CellMinVolt',
                     'CellMaxVolt']) \
                    .filter(F.col('RESSRealSOC').isNotNull()) \
                    .select('vin', 'start_time', 'end_time', 'event', 
                        F.col('val_start_time').alias('soc_start_time'),
                        F.col('val_end_time').alias('soc_end_time'),
                        F.col('RESSAvgTemp').alias('temp'),
                        F.col('RESSRealSOC').alias('soc'),
                        # F.col('RESSCur').alias('cur'),
                        F.col('RESSMaxTemp').alias('max_temp'),
                        # F.col('RESSMinTemp').alias('min_temp'),
                        # F.col('CellMinVolt').alias('min_volt'),
                        F.col('CellMaxVolt').alias('max_volt'),
                        # 'volt_minus',
                        # 'temp_minus'
                    )
                    # .withColumn('volt_minus', F.col('CellMaxVolt') - F.col('CellMinVolt')) \
                    # .withColumn('temp_minus', F.col('RESSMaxTemp') - F.col('RESSMinTemp')) \

    # # 处理SOC信号事件内各信号值聚合
    # agg_exprs = []
    # for i in range(len(soc_sig_lst)):
    #     agg_exprs.append(
    #         (F.sum(F.col(soc_sig_name[i]) * (F.col(f'{soc_sig_name[i]}_end_time') - F.col(f'{soc_sig_name[i]}_start_time'))) / 
    #         F.sum(F.col(f'{soc_sig_name[i]}_end_time') - F.col(f'{soc_sig_name[i]}_start_time'))).alias(soc_sig_name[i])
    #     )
    # df_proccess = result_df.groupBy(
    #     'vin', 'start_time', 'end_time', 'event', 'soc', 'soc_start_time', 'soc_end_time'
    # ).agg(*agg_exprs) \
    # .withColumn("volt_minus", F.col("max_volt") - F.col("min_volt")) \
    # .withColumn("temp_minus", F.col("max_temp") - F.col("min_temp"))


    # 选取循环开始、结束数据值
    window_spec = Window.partitionBy(
        'vin', 'start_time', 'end_time', 'event'
    )

    df_with_earliest  = result_df.withColumn(
        'is_earliest_after_start',
        F.when(
            F.col('soc_start_time') >= F.col('start_time'),
            F.row_number().over(window_spec.orderBy('soc_start_time')) 
        ).otherwise(None)
    )

    df_with_latest = df_with_earliest.withColumn(
        'is_latest_before_end',
        F.when(
            F.col('soc_start_time') <= F.col('end_time'),
            F.row_number().over(window_spec.orderBy(F.desc('soc_start_time'))) 
        ).otherwise(None)
    )

    df_point = df_with_latest \
                .filter(
                        (F.col("is_earliest_after_start") == 1) |
                        (F.col("is_latest_before_end") == 1)
                    )                 

    # 处理开始、中间和结束事件的信号值，横展拓展为竖向
    soc_sig_name_res = ['temp', 'max_temp',
        #  'min_temp', 'min_volt', 
         'max_volt',
        #   'cur',
        #   'volt_minus', 'temp_minus'
          ]
    ## 中间
    expr = ', '.join([f"'{x}', {x}" for x in soc_sig_name_res])
    expr = "stack("+str(len(soc_sig_name_res))+", " + expr + ") as (sig_name, sig_val)"
    df_transformed = result_df.select(
        'vin', 'start_time', 'end_time', 'event', 'soc',
        'soc_start_time', 'soc_end_time',
        F.expr(expr)
    )
    df_transformed = df_transformed.withColumn("pos", F.lit('process'))
    ## 开始
    df_transformed_start = df_point.filter(F.col("is_earliest_after_start") == 1).select(
        'vin', 'start_time', 'end_time', 'event', 'soc',
        F.expr(expr)
    )
    df_transformed_start = df_transformed_start.withColumn("pos", F.lit('start'))
    ## 结束
    df_transformed_end = df_point.filter(F.col("is_latest_before_end") == 1).select(
        'vin', 'start_time', 'end_time', 'event', 'soc',
        F.expr(expr)
    )
    df_transformed_end = df_transformed_end.withColumn("pos", F.lit('end'))

    # 数据汇总，按soc分区统计数据
    ## 中间
    df_process_with_bins = df_transformed.withColumn(
        "soc_bin",
        F.floor(F.col("soc") / 5) * 5
    ).withColumn(
        "soc_bin_label",
        F.concat(F.lit("soc_"), F.col("soc_bin"), F.lit("_"), F.col("soc_bin") + 5)
    )

    df_process_with_time_diff = df_process_with_bins.withColumn(
        "time_diff",
        F.col("soc_end_time") - F.col("soc_start_time")
    )

    df_process_res_time = df_process_with_time_diff.groupBy(
        "vin", "start_time", "end_time", "event", "soc_bin", "soc_bin_label", "pos", "soc_start_time", "soc_end_time"
    ).agg(
        F.max(F.col("time_diff")).alias("total_time")
    ).groupBy(
        "vin", "start_time", "end_time", "event", "soc_bin", "soc_bin_label", "pos"
    ).agg(
        F.sum(F.col("total_time")).alias("total_time")
    ).orderBy(
        "soc_bin"
    ).withColumn(
        'sig_name', F.lit('time')
    ).select(
        'vin', 'start_time', 'end_time', 'event', 'soc_bin_label', 'sig_name', 'pos', 'total_time'
    )

    df_process_res = df_process_with_time_diff.groupBy(
        "vin", "start_time", "end_time", "event", "soc_bin", "soc_bin_label", "sig_name", "pos"
    ).agg(
        F.sum(F.when(F.col("sig_val").isNotNull(), F.col("sig_val") * F.col("time_diff")).otherwise(0)).alias("weighted_sum"),
        F.sum(F.when(F.col("sig_val").isNotNull(), F.col("time_diff")).otherwise(0)).alias("total_time"),
        F.count("*").alias("record_count")
    ).withColumn(
        "time_weighted_avg",
        F.col("weighted_sum") / F.col("total_time")
    ).orderBy(
        "soc_bin", "sig_name"
    ).select(
        'vin', 'start_time', 'end_time', 'event', 'soc_bin_label', 'sig_name', 'pos', 'time_weighted_avg'
    ).union(
        df_process_res_time
    )
    ## 开始、结束
    df_transformed_pt = df_transformed_start.union(df_transformed_end)
    df_pt_with_bins = df_transformed_pt.withColumn(
        "soc_bin",
        F.floor(F.col("soc") / 5) * 5
    ).withColumn(
        "soc_bin_label",
        F.concat(F.lit("soc_"), F.col("soc_bin"), F.lit("_"), F.col("soc_bin") + 5)
    )

    df_pt_res = df_pt_with_bins.groupBy(
        "vin", "start_time", "end_time", "event", "soc_bin", "soc_bin_label", "sig_name", "pos"
    ).agg(
        F.avg(F.col("sig_val")).alias("sig_val_avg")
    ).orderBy(
        "soc_bin", "sig_name"
    ).select(
        'vin', 'start_time', 'end_time', 'event', 'soc_bin_label', 'sig_name', 'pos', 'sig_val_avg'
    )
    ## 合并
    df_res = df_pt_res.union(df_process_res)
    pivot_cols = [f'soc_{x}_{x+5}' for x in range(0,100,5)]
    df_pivot = df_res.groupBy("vin", "start_time", "end_time", "event", "sig_name", "pos") \
                     .pivot("soc_bin_label", pivot_cols) \
                     .agg(F.first("sig_val_avg"))
    
    # 写表
    table_name = "batt_dw.dim_xw_soc_slice_event_sig_di"
    spark.conf.set('hive.exec.dynamic.partition.mode', 'nostrict')
    ## 首次覆盖写，后续是动态写
    df_res.repartition(40).createOrReplaceTempView("df_res")
    spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")
    for sig in soc_sig_name_res + ['time']:
        spark.sql(f"ALTER TABLE batt_dw.dim_xw_soc_slice_event_sig_di DROP IF EXISTS PARTITION (dt='{start_date}', sig_name='{sig}')")
    spark.sql(f"""
                INSERT overwrite TABLE {table_name}
                SELECT
                    vin,
                    start_time,
                    end_time,
                    event,
                    pos,
                    soc_bin_label,
                    sig_val_avg,
                    '{start_date}' dt,
                    sig_name
                FROM df_res
            """)


this_is_sys_main()