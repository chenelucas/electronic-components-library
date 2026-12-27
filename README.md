# 电子器件知识库 V1.3.0（正式版）

V1.3.0 基于已发布 V1.2.0 完整内容，保留单一 180 个器件 ID、13 个基础类别，11 类封装仅为跨类索引。保留 V1.2.0 历史基准。

本轮目标是全库知识、资料和图解。先核验 I03、D05、P02、EX09、V03 五样板，扩展到全库。保留原有实验室、计算、MOSFET、电阻、电容、3D、收藏、历史、搜索及导出功能，不新设测试、计算、仿真、交互实验或应用案例。实物照片、原厂资料以及定性教学图分别计数；未公开或不可合法复用的资料记录缺口，不伪造。

## 本地启动及审核

在目录中执行：

    python -m http.server 8000 --bind 127.0.0.1

浏览器打开 http://127.0.0.1:8000/ 。五个样板入口：#I03、#D05、#P02、#EX09、#V03。功率封装示例 #package-QDPAK，完整度/缺口 #quality。不要直接双击原站 index.html（使用 ES 模块和本地数据文件）。独立审核 HTML 由 scripts/build-v13-offline-review.mjs 生成，适用于支持 gzip 解压的现代浏览器，专注本轮器件知识和图解，不等同完整站点（旧计算及实验在完整站点）。

- 逐器件核心问题：docs/V1.3-core-questions.jsonl
- 进度与真实资源：docs/V1.3-PROGRESS.json、.md、.csv
- 原厂稀疏表点/读图：knowledge-v13/verified-curve-points.json；新增开放实物照许可详见 docs/V1.3-photo-license.json
- 原始基础数据保持在 data/<ID>.json，专项增量在 knowledge-v13/data/<ID>.json；effective.mjs 只合并有效资料呈现，不改写原始指标与历史来源。
- 独立封装补充：knowledge-v13/packages-supplement.json。

## 旧版历史说明

# 电子器件知识库 V1.2.0（历史发布记录，已上线）

本轮新增 36 个非 Si MOSFET 的静态百科资料与 11 类功率封装说明（原九类中模块进一步细分），保留 V1.1.0 MOSFET 及既有工具。不新增测试、计算、仿真或实验。查看[逐项资料与缺失清单](docs/V1.2-power-knowledge.md)；V1.2.0 已正式发布。


增量升级：功率半导体目录、M01–M07 Si MOSFET 专项交互详情，含结构、等效、参数、曲线、双脉冲与10组工程计算。[升级说明](docs/V1.1-升级说明.md) · [缺失数据清单](docs/缺失数据说明.md) · [原厂资料核验](docs/V1.1-资料核验.md) · [测试记录](docs/V1.1-验收记录.md)。

[打开已发布器件库](https://chenelucas.github.io/electronic-components-library/) · [工程实验室](https://chenelucas.github.io/electronic-components-library/#labs)

收录 13 类 180 项器件，标题下列出应用场景，支持按用途搜索与对比。提供 12 个交互实验和 14 个设计计算器。封装外观模型可旋转和分组查看，内部结构资料与缺口单独列出。仿真和计算初始值为教学假设，具体选型请核对原厂规格书。

电阻类的 17 个条目增加交互结构图、取值说明与排查方法，共用 13 种特性计算模型。可从[厚膜贴片电阻](https://chenelucas.github.io/electronic-components-library/#RE04)查看原厂温度降额线，或从[采样电阻](https://chenelucas.github.io/electronic-components-library/#H01)对比两线与四线读数。图示为教学简图，模型假设与原厂资料在各工具下方列出。

电容按[陶瓷](https://chenelucas.github.io/electronic-components-library/#CC03)、[电解](https://chenelucas.github.io/electronic-components-library/#C02)、[薄膜](https://chenelucas.github.io/electronic-components-library/#CF02)、[安规](https://chenelucas.github.io/electronic-components-library/#CF05)分组。双电层超级电容保留独立入口。15 个条目提供交互图解、原厂资料和共用的 14 种特性计算。X、Y 按认证用途归类，支路计算不替代整机安全试验。

本仓库为静态发布目录。照片、剖面、动画、GLB 封装的署名、原始链接及许可见 [ASSETS.json](ASSETS.json) 与 [SOURCES.json](SOURCES.json)。个人收藏、浏览历史和导入草稿保存在浏览器本地。
