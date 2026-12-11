from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.types import MapType, StringType, DoubleType, LongType

spark.conf.set('hive.exec.dynamic.partition.mode', 'nostrict')
spark.conf.set("spark.sql.sources.partitionOverwriteMode", "dynamic")
spark.conf.set("hive.exec.dynamic.partition", "true")
start_date = spark.conf.get('spark.args.start_date')

src_table = 'batt_dw.dim_x_soc_cur_event_ver2_di'
trg_table = 'batt_dw.dws_vehicle_x_signal_dist'
df_src = spark.table(src_table).filter(
    (F.col("dt") >= F.trunc(F.lit(start_date), "MM")) &
    (F.col("dt") <= F.last_day(F.lit(start_date)))
)

signal_configs = {
    "RESSAvgTemp": {
        "dist_prefix": "temp_",
        "scalar_mapping": {
            "avg_temp": "avg_temp"
        }
    },
    "RESSRealSOC": {
        "dist_prefix": "soc_",
        "scalar_mapping": {
            "avg_soc": "avg_soc"
        }
    },
    "RESSCur": {
        "dist_prefix": "cur_",
        "scalar_mapping": {
            "avg_cur": "avg_cur",
            "max_cur": "max_cur",
            "min_cur": "min_cur",
            "plus_cur": "plus_cur",
            "minus_cur": "minus_cur"
        }
    }
}

common_cols = ["vin", "start_time", "end_time", "event", "dt"]

result_dfs = []

for sig_name, config in signal_configs.items():
    dist_prefix = config.get("dist_prefix")
    scalar_mapping = config.get("scalar_mapping", {})

    scalar_map_args = []
    for map_key, source_col in scalar_mapping.items():
        if source_col in df_src.columns:
            scalar_map_args.append(F.lit(map_key))
            scalar_map_args.append(F.col(source_col).cast(DoubleType()))
    
    if scalar_map_args:
        scalar_map_expr = F.create_map(*scalar_map_args)
    else:
        scalar_map_expr = F.create_map().cast("map<string,double>")
    
    dist_map_args = []
    scalar_source_cols = scalar_mapping.values()

    if dist_prefix:
        potential_dist_cols = [
            c for c in df_src.columns
            if c.startswith(dist_prefix) and c not in scalar_source_cols
        ]

        for c in potential_dist_cols:
            dist_map_args.append(F.lit(c))
            dist_map_args.append(F.col(c).cast(LongType()))
    
    if dist_map_args:
        dist_map_expr = F.create_map(*dist_map_args)
    else:
        dist_map_expr = F.create_map().cast("map<string,bigint>")
    
    if not scalar_map_args and not dist_map_args:
        continue
    
    select_exprs = [F.col(c) for c in common_cols]
    select_exprs.append(scalar_map_expr.alias("scalar_map"))
    select_exprs.append(dist_map_expr.alias("dist_map"))
    select_exprs.append(F.lit(sig_name).alias("sig_name"))

    result_dfs.append(df_src.select(*select_exprs))

if result_dfs:
    df_res = result_dfs[0]
    for i in range(1, len(result_dfs)):
        df_res = df_res.unionByName(result_dfs[i])
    
    # df_res.createOrReplaceTempView("df_res_temp")

    # partitions = df_res.select("dt", "sig_name").distinct().collect()

    # # 删除对应的分区
    # for row in partitions:
    #     dt_val = row['dt']
    #     sig_name_val = row['sig_name']
    #     spark.sql(f"""
    #         ALTER TABLE {trg_table} 
    #         DROP IF EXISTS PARTITION (dt='{dt_val}', sig_name='{sig_name_val}')
    #     """)

    # 3. 写入逻辑
    # 注意：这里的 if 必须和上面的 df_res 保持同样的缩进级别
    # if spark.catalog.tableExists(trg_table):
        # print(f"检测到表 {trg_table} 已存在，正在执行动态分区覆盖 (insertInto)...")
        
    # 获取目标表的列顺序
    target_columns = spark.table(trg_table).columns
    
    # 按照目标表的列顺序重新排列 DataFrame
    df_sorted = df_res.select(target_columns)
    
    # 使用 insertInto 写入
    df_sorted.write.mode("overwrite").insertInto(trg_table)
        
#     else:
#         # 注意：这里的 else 必须和上面的 if spark.catalog... 严格对齐
#         print(f"表 {trg_table} 不存在，正在创建新表 (saveAsTable)...")
        
#         # 表不存在时，直接使用 saveAsTable 创建表
#         df_res.write \
#             .mode("overwrite") \
#             .format("parquet") \
#             .partitionBy("dt", "sig_name") \
#             .saveAsTable(trg_table)

#     print("作业执行完成。")
# else:
#     print("未处理任何数据 (result_dfs 为空)。")
