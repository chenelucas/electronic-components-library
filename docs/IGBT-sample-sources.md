# I03 场截止型 IGBT 样板 · 原厂证据与数据口径

本样板唯一代表型号 STGW40H120DF2。结构教学图、功能等效图与具体料号的原厂数值分层使用。候选 V1.3 未发布，不把工程教学资料当实际器件设计工具。

## 原始资料与核验边界

### 1. STGW40H120DF2 / STGWA40H120DF2 数据手册

- 原厂：STMicroelectronics
- 版次：DS9298 Rev.6，2025-02
- 原文：https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf
- 位置：p.1–4、5–9、11–14
- 可使用范围：原厂具体型号的结构声明、端口、定量参数和特性图。图中读点只用于理解，不代替原厂手册。

### 2. Trench gate field-stop 技术说明

- 原厂：STMicroelectronics
- 版次：在线技术页（未列版次）
- 原文：https://www.st.com/content/st_com/en/about/innovation-and-technology/trench-gate-field-stop.html
- 位置：Improving IGBT efficiency / technology
- 可使用范围：沟槽栅与背面场截止如何分别改变通态密度与阻断电场。

### 3. IGBT Technical Overview

- 原厂：APT（现 Microchip）
- 版次：APT0408，2004-11-29
- 原文：https://www.microchip.com/content/dam/mchp/documents/PSDS/ApplicationNotes/ApplicationNotes/APT0408.pdf
- 位置：p.2、p.4–6
- 可使用范围：原厂公开的简化 MOS+PNP 等效、PT/NPT/FS 结构及关断尾流对比。历史工艺族图不是 ST 型号内部实拍。

### 4. Switching behavior and optimal driving of IGBT³ modules

- 原厂：eupec / Infineon
- 版次：AN2003-03，2003-04-08
- 原文：https://www.infineon.com/assets/row/public/documents/24/42/infineon---an2003-03---switching-behaviour-and-optimal-driving-of-igbt3-modules.pdf
- 位置：p.1 Fig.1.1；p.2–3；p.5 §2.3
- 可使用范围：沟槽场截止的家族剖面，开通、Miller 过程及关断过冲物理。

### 5. L6393 half bridge gate driver

- 原厂：STMicroelectronics
- 版次：AN2785, Doc ID 14785 Rev.1
- 原文：https://www.st.com/resource/en/application_note/cd00200596-l6393-half-bridge-gate-driver-stmicroelectronics.pdf
- 位置：p.32–33 Fig.24
- 可使用范围：反向传输电容导致的误导通机理；不作为本型号推荐驱动电路。

### 6. Application Note 7511

- 原厂：Fairchild（现 onsemi）
- 版次：Rev.A1，2002
- 原文：https://www.onsemi.com/download/application-notes/pdf/an-7511.pdf
- 位置：Fig.16
- 可使用范围：寄生 PNPN 闩锁等效，历史结构原理，不能把文中额定套于现代型号。

### 7. Reliability of Substrate Solder Joints ...

- 原厂：Infineon
- 版次：PCIM 2009，页面更新2011-01-31
- 原文：https://www.infineon.com/gated/infineon-pcim-2009-substrate-solder-joints-ed-v1-0-en_09a9f4e5-8d56-4820-b748-b7f76c7cce78
- 位置：公开摘要；全文需登录
- 可使用范围：说明模块的键合线脱离与基板焊层疲劳；未引用需要登录的定量内容，不是分立 ST 型号寿命证据。

实际读取：DS9298 16页原厂 PDF 文字及图像，目视检查 p.1、p.3、p.4、p.5、p.7、p.8、p.9；p.6 FBSOA 条件及图号通过原文搜索确认。APT0408 目视检查 p.2、p.5、p.6；AN2003-03 阅读 p.1–5 结构与开关段；ST 技术页、AN2785 p.32–33、AN7511 Fig.16 阅读原厂正文。最后一份 Infineon 模块失效论文只读公开摘要，全文需登录，没有引用未读取数据。

### 核心物理关系

- FS 层是背侧 n 型掺杂纵向场截止结构，调节高压耗尽场分布，使漂移区可能减薄。沟槽栅是前侧栅极形状，两者互相独立。eupec 结构图只代表技术族，不是 ST 型号实拍；ST 手册首页直接确认 STGW40H120DF2 的技术组合，确切工艺参数不披露。
- APT0408 第2页明确给出简化的门控 N-MOS + 宽基区 PNP。连接为 G→NMOS G，外部 E→NMOS S/PNP collector，外部 C→PNP emitter，内部 B→NMOS D/PNP base。ST型号电路符号另外有反并联二极管，阴极C、阳极E；原厂未证明该料号为 RC 单片结构，不能推断。
- 关断尾流来自漂移区存储少子被扫出/复合，不是栅极静态电流。反并联二极管恢复与 IGBT 关断尾流是不同机理。DS9298 Table 5 明确 Eon 含二极管反向恢复影响、Eoff 含集电极尾电流；Table 6 为二极管独立参数。

## 六组曲线数据来源

A = 根据原厂表中离散测量条件记录，区分 Typ/Min/Max。图表展示连接线只是辅助阅读，没有未列温度的最大值，也没有从表点推算保证值。

B = 人工根据 PDF 图的轴格线估读少量典型点，以重绘图表呈现，并非厂家发布的精确点阵，也不是拟合、仿真或测量结果。所有 B 系列标注误差和条件。混合图中 A 表点与 B 图点分系列，A 锚点使用 markerOnly。没有任何曲线图像文件被复制，也没有假造原厂结构图。各图可从原厂 PDF 相应页查回。

### 输出特性：同一温度下，门压决定可供电流

- 轴：Collector-emitter voltage VCE (V) / Collector current IC (A)
- 原厂位置：p.5 Fig.3, Output characteristics (TJ=25°C)
- 条件：TJ=25℃；VGE=9 V 和 15 V；读取原厂曲线的可见区段
- 数据类型：B · 原厂图手工近似取点
  - VGE=15 V（近似）（B · 近似读点）：[2, 25]、[2.5, 60]、[3, 95]、[3.5, 135]
  - VGE=9 V（近似）（B · 近似读点）：[2, 19]、[2.5, 38]、[3, 53]、[4, 60]、[5, 61]、[6, 61]
- 口径：稀疏点由 Fig.3 人工按坐标估读，约5A级不确定度，仅表示曲线趋势；没有实测全域数据，未对端点外推。输出曲线不是 FBSOA。

### 导通压降的温度系数：看指定电流点

- 轴：Junction temperature TJ (°C) / VCE(sat) (V)
- 原厂位置：p.3 Table 3；对应 p.5 Fig.5, VCE(sat) vs. junction temperature
- 条件：IC=40 A，VGE=15 V
- 数据类型：A · 原厂表数据
  - 典型值（表3）（A · 原厂表典型）：[25, 2.1]、[125, 2.4]、[175, 2.5]
  - 最大值（仅25℃）（A · 原厂表最大）：[25, 2.6]
- 口径：表中原始离散点，不是整条保证曲线；连线只表示点间阅读，不插值保证。125/175℃最大值未列，不能拿典型当最坏。

### 门电荷曲线：从沟道建立到 Miller 平台

- 轴：Gate charge Qg (nC) / Gate-emitter voltage VGE (V)
- 原厂位置：p.7 Fig.14；p.3 Table 4
- 条件：Fig.14: VCC=960 V、IC=40 A、IG=1 mA；Table4 总 Qg 的 VGE=0→15V，默认 Tj25℃
- 数据类型：B + A · 原厂图近似 + 表格标点
  - Fig.14 典型近似读点（B · 近似）：[0, 0]、[18, 8.2]、[45, 8.2]、[75, 8.2]、[102, 8.2]、[120, 10.5]、[150, 14.2]、[158, 15]
  - 表4 总栅电荷158 nC（A · 原厂表典型）：[158, 15]
- 口径：平台高度、起止电荷为约0.5V/数nC分辨率手工读图；最后按表4另标一个典型总电荷点。不可把此 VCC 与 IC 的曲线用于任意工况，不从图估最大 Qg。

### 开关能量与温度：Eoff 为什么不消失

- 轴：Junction temperature TJ (°C) / Switching energy E (mJ)
- 原厂位置：p.4 Table 5；p.7 Fig.17
- 条件：VCC/原厂表VCE=600 V、IC=40 A、VGE=15 V、Rg=10 Ω
- 数据类型：A + B · 端点原厂表；中间值原厂图近似
  - Eon 图17（近似）（B · 近似）：[25, 1]、[50, 1.13]、[100, 1.4]、[150, 1.68]、[175, 1.8]
  - Eoff 图17（近似）（B · 近似）：[25, 1.32]、[50, 1.51]、[100, 1.89]、[150, 2.27]、[175, 2.46]
  - Eon 表5（典型点）（A · 原厂表典型）：[25, 1]、[175, 1.81]
  - Eoff 表5（典型点）（A · 原厂表典型）：[25, 1.32]、[175, 2.46]
- 口径：A 系列独立保留表格离散值；B 系列为 Fig.17 约0.05mJ级读图，二者不能充当不同型号在不同工况下的横向结论。原厂未给该表动态能量最大值。

### 反向恢复电荷：trr 不是唯一重点

- 轴：Diode current slope di/dt (A/µs) / Reverse recovery charge Qrr (µC)
- 原厂位置：p.8 Fig.24；并读 p.4 Table 6
- 条件：TJ=175℃、IF=40 A、VCC=600 V、VGE=15 V。原图 Qrr 轴 nC，本图仅换成 µC
- 数据类型：B · 原厂图手工近似取点
  - 175℃ Fig.24（近似）（B · 近似）：[200, 4.32]、[400, 4.43]、[800, 5.16]、[1000, 5.4]、[1200, 5.18]、[1600, 4.64]、[2000, 4.32]
- 口径：近似读点的 Qrr 约0.1–0.15 µC 不确定度；图的横轴从原厂可见范围选取。表6另含25℃与175℃的数据，不能将其逐点与不同斜率的图等同。

### 反并联二极管的正向压降：与 IGBT 趋势不同

- 轴：Junction temperature TJ (°C) / Forward voltage VF (V)
- 原厂位置：p.3 Table 3, Forward on-voltage
- 条件：IF=40 A；表中的静态电压为二极管支路
- 数据类型：A · 原厂表数据
  - 二极管 VF 典型（A · 原厂表典型）：[25, 3.9]、[125, 3.05]、[175, 2.8]
  - 二极管 VF 最大（仅25℃）（A · 原厂表最大）：[25, 4.9]
- 口径：表3 只有这三个典型点，以及25℃的最大值；连线仅用于阅读，未列的高温最大值不推断。

## 仍缺失

- STGW40H120DF2 的真实芯片剖面、层厚、掺杂、栅氧和终端工艺、实际 SPICE 内部存储参数未公开。页面剖面只表示通用沟槽栅 FS。
- 原厂数据手册中的正偏 FBSOA 为单脉冲范围，未找到独立 RBSOA 曲线或完整短路 SOA 图；不补虚构曲线。
- VCE(sat) 在125℃与175℃只有典型值，无给定最大保证；5µs tSC 仅在表中有限条件成立。
- 公开原厂图未取得可转载授权，页面仅给原文链接、页码，并以自行重新绘制的少量读点帮助阅读。没有复制原厂图像、标志或伪造显微实拍。
- 该型号未有已核实的内部 3D、真实芯片 3D 或独立失效统计；封装外观模型仅用于识别。

原厂资料保持外部链接，不将品牌图片、资料整页或图像当作已授权下载可再分发的素材；新绘制少量数值读图含出处及近似性说明。未请求设计计算、实验、仿真或硬件验证，不以样板证明型号的实测性能。
