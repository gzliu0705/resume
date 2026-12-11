# WENTWORTH LIU

Open to London opportunities · gzliu0705@gmail.com · linkedin.com/in/wentworth-liu-4a4a02413

**Data Scientist | Battery Intelligence | Applied ML, Statistical Modelling & Decision Science**

## SUMMARY

Data Scientist in battery intelligence combining statistical inference, applied ML and engineering to turn complex problems into decisions teams can use. Leads projects from problem framing through modelling, deployment and adoption. At Li Auto, built battery-longevity, safety-risk and feature systems with engineering and after-sales teams; at ByteDance, delivered marketing measurement tools. Brings computational materials research and AI-assisted product delivery experience.

## EXPERIENCE

### Li Auto | Jul 2024 – Present

*Data Scientist, Battery Intelligence Department*

- **Battery Longevity & OTA Strategy — End-to-End Analytics Lead**  
  Led battery-longevity analysis to identify actionable degradation drivers and evaluate cohort-targeted OTA interventions within user-experience constraints. Six-month matched-cohort and within-vehicle counterfactual evaluations supported a *projection* of tens of millions of RMB in avoided warranty costs for one vehicle model. Used confounder control, propensity-score matching with balance diagnostics, ATT and dose-response estimation; recursively projected early-life state-of-health (SOH) trajectories to identify warranty-risk cohorts. Partnered with BMS, cell-design, performance and after-sales teams to simulate feasible interventions and evaluate staged rollout, feeding observed effects back into warranty-horizon models and informing cell-design boundary testing.
- **Safety Risk Ranking & MLOps — 0-to-1 Technical Lead**  
  Built an explainable relative-risk system to prioritise rare thermal-runaway investigations under extreme class imbalance. In a retrospective review, 93% of evaluated vehicles that later failed appeared in the top 2% of an earlier monthly ranking—investigation coverage. Applied Mann–Whitney screening and correlation-cluster redundancy control to Feature Store inputs; built directional CDF-based scoring with decomposable contributions and corrected cross-platform scaling artefacts. Productionised monthly Docker-packaged training/scoring with data-quality gates, replay and publication checks, APIs, monitoring and case-driven refresh.
- **Offline Feature Store — 0-to-1 Technical Lead**  
  Built a department-wide offline Feature Store to replace fragmented feature development and inconsistent definitions. Standardised 1.5k+ vehicle-cycle behaviour features, cutting development time by approximately 85% and reducing duplicated computation and storage. Implemented a Git-managed YAML registry with metadata and lineage, schema-driven PySpark ETL with temporal alignment and cross-signal aggregation, ingestion checks, backfills, monitoring and API exports for reproducible analysis, training and batch scoring.
- **Risk Analysis Workbench — Product & Delivery Owner**  
  Built a cloud-deployed workbench with AI coding assistance to turn risk scores into investigation evidence for battery and after-sales teams. Cohort benchmarks, vehicle replay, feature explanations and historical-failure comparisons made high-risk patterns easier to inspect. Owned product design, architecture, code review, testing and acceptance; used Web/API/asynchronous workers, StarRocks analytics, access controls and versioned outputs for reproducible investigations.
- **After-Sales NLP Classification — Model & Workflow Delivery**  
  Built a confidence-aware system to replace routine manual classification of 50k+ noisy after-sales work orders across 30+ categories, retaining expert review for uncertain cases. Automated over 93% of labelled samples, raising accuracy from 83% to 96% in three months (weighted F1 >0.90) and replacing roughly 12 manual hours weekly. Co-designed the label taxonomy with after-sales experts, evaluated expert terms using keyword-level F1, engineered domain-informed TF-IDF features and trained a Random Forest classifier with weekly retraining on verified labels.

### ByteDance | May 2023 – Sep 2023

*Data Analytics*

- **Fanqie IP Popularity Model — Model & Dashboard Owner**  
  Built a daily model to inform which IPs warranted continued promotion. Reached approximately 60% internal adoption; a business retrospective recorded approximately 40% higher anchor-tracked app downloads across team-promoted videos in the month after marketing adjusted priorities versus the preceding month—an observational comparison, not a causal model effect. Integrated consumption, dissemination and search signals through automated ETL and data-quality monitoring; combined PCA-derived statistical weights with business-agreed AHP weights and cloud-deployed the dashboard.
- **Qishui Music Acquisition Targeting — Acquisition Diagnostics**  
  Diagnosed falling anchor-linked new-user activations as audience saturation in video-led acquisition. Marketing shifted promotion from saturated to higher-potential content verticals. Used funnel-stage analysis and cross-product audience matching to compare installed-user penetration with anchor-linked new-user activation rates by vertical.

## EDUCATION

### Nanjing University | Sep 2021 – Jun 2024

MSc Computational Materials Science. Built an open-source Python 3D Fermi-surface analysis tool using marching cubes and HDBSCAN. Published first-principles materials research in *Physical Review B* (2024, first author), and co-first-author research in *Physical Review Materials* (2023); named inventor on a related patent granted in 2025.

### Nanjing University | Sep 2017 – Jul 2021

BSc Materials Science & Engineering. GPA 4.6/5.0; top 1%; National Scholarship; Outstanding Graduate; Jiangsu Province Outstanding Student; MCM/ICM 2020 Honorable Mention (team captain).

## SKILLS

**Programming:** Python; SQL; PySpark; Git; Docker.  
**Battery modelling:** Data-driven SOH/degradation forecasting; strategy simulation; OTA evaluation; safety risk ranking.  
**Methods:** Statistical modelling; causal inference / PSM / ATT; feature engineering; Random Forest; NLP; HDBSCAN.  
**Delivery:** AI-assisted development; MLOps; APIs; feature stores; data validation; reproducibility; model monitoring.  
**Languages:** English (TOEFL 104); Mandarin/Cantonese (Native); Japanese (JLPT N1).
