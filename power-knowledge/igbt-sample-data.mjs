// I03 engineer-facing teaching sample; manufacturer provenance in docs/IGBT-sample-sources.md.
export const igbtSample = {
  "id": "I03",
  "title": "场截止型 IGBT",
  "aliases": [
    "Field-Stop Insulated Gate Bipolar Transistor",
    "FS-IGBT",
    "场截止绝缘栅双极型晶体管",
    "沟槽栅场截止 IGBT",
    "Trench Gate Field-Stop（TGFS）"
  ],
  "hero": {
    "lead": "为什么一个由栅压控制的器件，关断后集电极电流却还没有立即降到零？答案就在 IGBT 的漂移区。",
    "oneSentence": "场截止型 IGBT 用背面的场截止层组织高压电场，并利用电子、空穴共同导电降低漂移区压降；常与沟槽栅组合，但关断仍要清除存储少子。",
    "tags": [
      "硅双极功率开关",
      "门压控制",
      "背面场截止",
      "少子存储",
      "单向 IGBT + 可选反并二极管"
    ],
    "highlights": [
      {
        "title": "同为高压器件，IGBT 为什么压降低？",
        "body": "MOS 沟道带来的电子与集电极注入的空穴在漂移区建立电导调制，显著增加载流子浓度。它不是单纯靠一个很小的 RDS(on)。"
      },
      {
        "title": "场截止层做了什么？",
        "body": "在漂移区下方安排一个 n 型场截止层，让电场在到达后侧集电极结之前衰减，允许较薄漂移区并改善损耗取舍；它不负责形成栅极沟道。"
      },
      {
        "title": "为什么关断有拖尾？",
        "body": "关掉 MOS 沟道只切断新注入途径，之前存储的空穴还需要被扫出或复合。此时 VCE 可能已升高，剩余电流仍耗能。"
      }
    ]
  },
  "applications": [
    {
      "title": "光伏逆变器",
      "role": "中高压功率桥的主开关；导通压降、关断能量与续流能力一起决定适用性。"
    },
    {
      "title": "储能 PCS 与 UPS",
      "role": "交流侧 PWM 逆变/整流桥臂，按实际反并联二极管和母线电压选择。"
    },
    {
      "title": "工业电机变频器",
      "role": "适中开关频率下承载较大电流，关注温度下的导通压降、开关鲁棒性。"
    },
    {
      "title": "高压 PFC 与焊接电源",
      "role": "部分高速 FS 系列用于开关级；需要原厂给出与电流等级、频率和换流条件匹配的动态特性。"
    }
  ],
  "appearance": {
    "name": "STGW40H120DF2",
    "part": "STGW40H120DF2",
    "manufacturer": "STMicroelectronics（意法半导体）",
    "pins": [
      {
        "pin": "1",
        "name": "G / Gate（栅极）",
        "meaning": "绝缘栅电压控制沟道；正常稳态几乎无直流栅电流，开关瞬态需要栅电荷。"
      },
      {
        "pin": "2 + TAB",
        "name": "C / Collector（集电极）",
        "meaning": "正向传统电流进入端；裸露背部金属与 C 同电位，不应假定绝缘。"
      },
      {
        "pin": "3",
        "name": "E / Emitter（发射极）",
        "meaning": "正向传统电流流出端；栅压以 E 为基准。该三引脚型号没有独立 Kelvin E。"
      }
    ],
    "package": "TO-247；同手册 STGWA40H120DF2 为 TO-247 long leads，不能直接视为同焊接尺寸。",
    "note": "该代表型号的原厂符号明确有反并联快速恢复二极管，二极管阴极接 C、阳极接 E。原厂未声明为单芯片 RC-IGBT，不能从符号推断二极管与 IGBT 是否同一硅片。封装示意与封装 3D 不是内部真实芯片。",
    "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
    "locator": "DS9298 Rev.6, 2025-02, p.1、p.11–14"
  },
  "structure": {
    "lead": "从上往下看：发射极与绝缘栅 → p 体区和 n+ 发射区 → 高压 n− 漂移区 → n 型场截止层 → p 型注入集电极。图为典型沟槽 FS 结构族示意，不代表该型号的真实截面或尺寸。",
    "dimensions": [
      {
        "axis": "纵向耐压结构",
        "choice": "PT / NPT / FS",
        "meaning": "解决电场在哪里终止、漂移区多厚、背面如何注入。FS 改的是晶圆纵向结构。"
      },
      {
        "axis": "栅极几何形状",
        "choice": "Planar / Trench（平面 / 沟槽）",
        "meaning": "解决反型沟道沿表面还是槽侧壁形成。沟槽和场截止是两个独立维度，可以组合。"
      },
      {
        "axis": "反向能力",
        "choice": "普通 IGBT / RC / RB",
        "meaning": "解决反向是没有额定通路、通过同片二极管导通，还是能阻断高反压。不能从前两个维度直接推出。"
      }
    ],
    "regions": [
      {
        "id": "gate",
        "title": "栅电极 + 栅氧",
        "description": "绝缘的门极通过电场作用使 p 区表面反型。本征沟槽栅沿侧壁建立 n 型沟道。门极没有承担主电流。",
        "impact": "控制开通/关断及门电荷；沟槽结构需同时关注栅电容和槽底电场。"
      },
      {
        "id": "emitter",
        "title": "n+ 发射区及 p 体区",
        "description": "正门压时，n+ 发射区电子经过反型沟道注入 n− 区。E 端金属也与 p 体区接触。",
        "impact": "既是电子注入入口，又有助减小体区局部电阻引发的寄生 PNPN 闩锁风险。"
      },
      {
        "id": "drift",
        "title": "n− 漂移区",
        "description": "关断时主 PN 结耗尽，这一低掺杂区支撑高正向阻断电压。通态时空穴和电子浓度同时升高。",
        "impact": "决定耐压、电导调制、漂移区通态压降与载流子存储。"
      },
      {
        "id": "fs",
        "title": "n 型场截止层（Field-stop）",
        "description": "在漂移区和背面的 p 型集电极之间加入适当掺杂的 n 区，使正向阻断电场在靠近集电极的一端迅速衰减。",
        "impact": "允许相对于经典 NPT 减薄低掺杂漂移区，兼顾耐压、导通压降及存储电荷。"
      },
      {
        "id": "collector",
        "title": "p 型集电极注入层",
        "description": "从背面供给空穴，电子形成的 MOS 通路驱动双极载流过程；背面注入强度可与层厚、寿命联合优化。",
        "impact": "注入较强时漂移区导通压降可较低，但关断需要处理更多存储电荷。"
      },
      {
        "id": "edge",
        "title": "芯片边缘终端",
        "description": "控制耗尽区域边缘的场强集中，避免主结以外局部过早击穿。",
        "impact": "决定阻断和动态鲁棒性；精确终端、层厚、掺杂为该型号未公开的工艺信息。"
      }
    ],
    "diagram": {
      "source": "https://www.infineon.com/assets/row/public/documents/24/42/infineon---an2003-03---switching-behaviour-and-optimal-driving-of-igbt3-modules.pdf",
      "locator": "AN2003-03, p.1 Fig.1.1 右列 Trench + Field-stop；另 APT0408 p.5 正向阻断电场比较",
      "caption": "通用结构族示意：FS 层在 n− 漂移区后侧，沟槽栅在 E 侧。示意不按比例，不能作为 STGW40H120DF2 实测芯片剖面。"
    },
    "proof": {
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "DS9298 Rev.6 p.1 Description",
      "text": "具体代表料号的原厂首页明确声明 trench gate field-stop，并说明 H 系列的通态与开关取舍。未披露精确芯片剖面。"
    }
  },
  "states": [
    {
      "id": "off",
      "label": "01 · 正向阻断",
      "headline": "栅未开启，漂移区承担高压",
      "body": "C 相对 E 为正，VGE 处于关断状态。主 PN 结反偏，耗尽区域从 p 体区–n− 漂移区结向下扩展，在背面 FS 层衰减。少量漏电并不是导电沟道。",
      "current": "IC≈漏电；正向电压由耗尽区支撑",
      "gate": "低于开启条件",
      "carrier": "无持续外部注入；耗尽区缺少自由载流子",
      "key": "FS 层让电场在后侧受控衰减，不是把电流从栅极绕走。",
      "source": "https://www.microchip.com/content/dam/mchp/documents/PSDS/ApplicationNotes/ApplicationNotes/APT0408.pdf",
      "locator": "APT0408 p.5 Construction；AN2003-03 p.1"
    },
    {
      "id": "on",
      "label": "02 · 开通过程",
      "headline": "先有 MOS 沟道，再有双极注入",
      "body": "VGE 上升到有效条件，E 侧 n+ 区电子进入漂移区。随后 p 集电极注入空穴，漂移区载流子浓度升高，VCE 降低。集电极电压主要变化时可观察到 Miller 平台；感性换流时还可能叠加对侧二极管恢复电流。",
      "current": "传统电流 C→E 开始增大",
      "gate": "门电荷增加、进入平台后继续到驱动电平",
      "carrier": "电子由 E→C；空穴由 C→E",
      "key": "平台表示 C-E 电压动态与栅-集电极耦合，不是 VGE(th) 或驱动结束。",
      "source": "https://www.infineon.com/assets/row/public/documents/24/42/infineon---an2003-03---switching-behaviour-and-optimal-driving-of-igbt3-modules.pdf",
      "locator": "AN2003-03 p.2；DS9298 p.7 Fig.14"
    },
    {
      "id": "conduct",
      "label": "03 · 正向导通",
      "headline": "电子 + 空穴共同导电",
      "body": "栅维持开启，来自 E 的电子与来自 C 的空穴在低掺杂漂移区存储，使电导增加。正向通态仍存在结压降及沟道/漂移区压降，并非 MOSFET 型纯欧姆导电。",
      "current": "传统电流 C→E",
      "gate": "有效的通态门压；原厂样品表使用 +15 V",
      "carrier": "持续电子和空穴注入，漂移区电导调制",
      "key": "VCE(sat) 随 IC、VGE、Tj 变动，不是固定 2.1 V。",
      "source": "https://www.microchip.com/content/dam/mchp/documents/PSDS/ApplicationNotes/ApplicationNotes/APT0408.pdf",
      "locator": "APT0408 p.2–3；DS9298 p.3 Table 3"
    },
    {
      "id": "turnoff",
      "label": "04 · 关断与拖尾",
      "headline": "沟道消失不等于空穴立即消失",
      "body": "VGE 下降，经 Miller 阶段后沟道关闭，电流换至外部续流路径。此前存储在漂移区的少子仍通过复合及电场扫出逐渐减少；VCE 可能已处于高电压，IC 尾部造成 Eoff。",
      "current": "IC 向零下降但可能留有同向尾电流",
      "gate": "门电荷被移除",
      "carrier": "残余少子扫出/复合；电场恢复",
      "key": "FS 可以降低存储负担，但不能从‘场截止’推导为零拖尾或 Eoff 为零。",
      "source": "https://www.microchip.com/content/dam/mchp/documents/PSDS/ApplicationNotes/ApplicationNotes/APT0408.pdf",
      "locator": "APT0408 p.6；AN2003-03 p.3 Fig.2.2.3；DS9298 p.4 Table 5 注2"
    },
    {
      "id": "reverse",
      "label": "反向路径（有 FWD 的型号）",
      "headline": "反向电流走反并二极管",
      "body": "E 电位高于 C 到足以正偏反并联二极管时，E→C 续流不依靠 IGBT MOS 沟道。换流转为二极管阻断时，可能出现反向恢复电流。反偏只要形成二极管正向导通，就不能期待 G 拉低恢复双向阻断。",
      "current": "传统电流 E→C，由 FWD 承担",
      "gate": "不能凭 G 开关命令控制普通反并二极管",
      "carrier": "二极管 PN 结部位有注入与存储；随后恢复",
      "key": "裸 IGBT 不等于 MOSFET 的固有反向通路；RC 同片集成、RB 逆阻是独立技术。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "DS9298 p.1 符号、p.4 Table 6、p.8 Fig.22–24"
    }
  ],
  "parameters": [
    {
      "symbol": "VCES / V(BR)CES",
      "name": "集电极-发射极阻断/击穿电压",
      "unit": "V",
      "meaning": "正向关断时可支撑的 C 相对 E 电压；测试漏电边界与最大额定是两项读法。",
      "read": "先看正向额定，再确认击穿测量的 VGE、IC 和温度。工作尖峰与低温变化也要留出实际边界。",
      "point": "VCES=1200 V（绝对额定，VGE=0）；V(BR)CES 最小1200 V（VGE=0，IC=2mA，Tj25℃）。",
      "warning": "1200 V 不是建议连续母线，也不是负 VCE 的反向阻断保证。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.2 Table 1；p.3 Table 3；p.6 Fig.12"
    },
    {
      "symbol": "IC / ICP",
      "name": "连续/脉冲集电极电流",
      "unit": "A",
      "meaning": "结温、壳温和脉冲持续条件决定器件可承受的集电极电流。",
      "read": "同一个型号 TC25℃ 与 TC100℃ 的额定不同。脉冲值还受结温及 SOA 限制；读实际封装热路径。",
      "point": "连续80 A@TC25℃；40 A@TC100℃；脉冲160 A（受 Tmax 限制）。",
      "warning": "40 A 等级不表示任何环境都能长期通40A；160 A 也不是无限持续。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.2 Table 1 & footnote；p.5 Fig.2"
    },
    {
      "symbol": "VGE",
      "name": "门极-发射极电压",
      "unit": "V",
      "meaning": "栅极绝缘层所承受的电压，也是建立 MOS 沟道的控制量。",
      "read": "稳态栅极极限、短时脉冲极限和各电气参数测试所用门压分开阅读；测量的 E 端是实际参考。",
      "point": "连续绝对极限±20 V；±30 V 仅 tp≤10µs、D≤0.01 的瞬态极限。通态表使用 +15 V。",
      "warning": "极限不能作为常规驱动目标，+15 V 是此数据表条件而非对所有 IGBT 的指令。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.2 Table 1；p.3 Table 3"
    },
    {
      "symbol": "VGE(th)",
      "name": "栅极阈值",
      "unit": "V",
      "meaning": "规定极小集电极电流下开始形成有效导电沟道的栅压。",
      "read": "读测试电流。此表 IC=1mA、VCE=VGE；曲线 Fig.11 用 IC=2mA，因此二者条件并不完全相同。",
      "point": "5/6/7 V（最小/典型/最大，Tj25℃）。",
      "warning": "6 V 典型阈值不是满载驱动电压，也不等于 Miller 平台。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.3 Table 3；p.6 Fig.11"
    },
    {
      "symbol": "VCE(sat)",
      "name": "集电极-发射极饱和压降",
      "unit": "V",
      "meaning": "通态含结压降、沟道、漂移区等贡献。与注入效率、温度、电流密度及栅极驱动有关。",
      "read": "先比较同一 VGE、IC、Tj 的典型和最大。正温度系数有利于特定工作点静态并联，但不能保证所有电流区及动态均流。",
      "point": "IC40 A、VGE15 V：2.1 V典型/2.6 V最大@25℃；2.4 V典型@125℃；2.5 V典型@175℃。",
      "warning": "不能始终用2.1 V，125℃与175℃未列最大值，更不能用典型外推保证。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.3 Table 3；p.5 Fig.5–6"
    },
    {
      "symbol": "Qg / Qgc",
      "name": "总栅电荷 / 栅-集电极电荷",
      "unit": "nC",
      "meaning": "完整门压摆幅所需的门电荷；Qgc 代表集电极电压转移的主要耦合阶段。",
      "read": "看相同 VCE、IC、VGE 摆幅的门电荷曲线，Miller 平台可帮助理解开关过程。",
      "point": "Qg158 nC、Qge17 nC、Qgc85 nC，均典型；VCC960V、IC40A、0→15V、Tj25℃。",
      "warning": "不把 Qgc 当全部 Qg；也不把小信号 Cies 一直当成全电压固定电容。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.3 Table 4；p.7 Fig.13–14"
    },
    {
      "symbol": "Cies / Coes / Cres",
      "name": "输入 / 输出 / 反向传输电容",
      "unit": "pF",
      "meaning": "器件小信号门极、集电极与发射极之间的电容关系，反传电容参与 Miller 耦合。",
      "read": "电容随集电极偏置变化；先核对频率、VGE、VCE，不能使用唯一常数描述整段过渡。",
      "point": "3200/220/80 pF，典型，VCE25V、VGE0V、1MHz、Tj25℃。",
      "warning": "Cres 带来的门压抬升并不等价于门氧直接击穿，原因需要分辨。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.3 Table 4；p.7 Fig.13"
    },
    {
      "symbol": "Eon / Eoff",
      "name": "开通/关断能量",
      "unit": "mJ",
      "meaning": "某次开关事件中集电极电流和电压重叠造成的芯片耗散，关断尾电流也会贡献。",
      "read": "核实 VCC、IC、门阻、门压和温度，再看测试拓扑及脚注。原厂此例 Eon 已含二极管反向恢复导致的开通损耗，Eoff 包含尾电流。",
      "point": "VCE600V、IC40A、Rg10Ω、VGE15V：1.00/1.32 mJ@25℃，1.81/2.46 mJ@175℃，均典型。",
      "warning": "不要将这些数值不分条件重复用于所有频率、母线或 ZVS 条件，也不能重复计入已包含的恢复分量。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.4 Table 5 footnotes 1–2；p.7 Fig.15–18"
    },
    {
      "symbol": "VF / IF",
      "name": "反并二极管压降与电流",
      "unit": "V / A",
      "meaning": "反向 E→C 续流由二极管 PN 结承担，相应电流、导通及热限制不是 IGBT 通态参数。",
      "read": "分别读静态表、二极管热阻、温度与电流条件。",
      "point": "IF40A 下 VF3.9 V典型/4.9 V最大@25℃，3.05 V典型@125℃、2.8 V典型@175℃。",
      "warning": "反向导电不是双向门控；二极管 VF 与 IGBT VCE(sat) 的温度变化也不同。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.2 Table 1–2；p.3 Table 3"
    },
    {
      "symbol": "trr / Qrr / Irrm",
      "name": "二极管恢复时间 / 电荷 / 峰值电流",
      "unit": "ns / µC / A",
      "meaning": "从 IF 正向导通转到反向阻断时，存储载流子清除产生反向恢复电流；不是 IGBT 关断尾电流。",
      "read": "必须核对 IF、VR、di/dt、温度、对侧栅压及试验定义。可相同 trr 但不同 Qrr 和峰值。",
      "point": "IF40A、VR600V、500A/µs、VGE15V：25℃ 488ns/2.59µC/11.6A；175℃ 484ns/4.5µC/18.6A；均典型。",
      "warning": "恢复时间相近不表示损耗与峰值应力相近。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.4 Table 6；p.8 Fig.22–24"
    },
    {
      "symbol": "RthJC / ZthJC",
      "name": "结-壳热阻 / 瞬态热阻抗",
      "unit": "K/W",
      "meaning": "前者表示稳态结到规定壳面的热传递，后者反映脉冲热传递；两颗功能芯片或区域数据分别看。",
      "read": "本型号 IGBT 与 FWD 有不同 RthJC。图26/27 K 轴归一化、脉宽与占空不同，不能把 K 当热阻值。",
      "point": "RthJC IGBT 0.32 °C/W、二极管1.3 °C/W（原厂热数据，表未区分Typ/Max）。",
      "warning": "不等于已装散热器的结-环境热阻，不能把 IGBT 的数据直接套 FWD。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.2 Table 2；p.9 Fig.26–27"
    },
    {
      "symbol": "SOA / tSC",
      "name": "安全工作区 / 短路耐受时间",
      "unit": "V / A / µs",
      "meaning": "SOA 限制电压、电流、脉宽、温度组合；短路耐受另规定初始温度、门压和母线。",
      "read": "此手册 Fig.8 是单脉冲正偏 FBSOA，非关断 RBSOA；Fig.19 tSC 是典型趋势；保证值在 Table5。",
      "point": "tSC 最小5µs，VCE600V、VGE15V、Tj150℃；Fig.8 单脉冲、TC25℃、Tj≤175℃、VGE15V。",
      "warning": "不能用 FBSOA 替代 RBSOA/SCSOA；5µs 是有限条件保证，非允许重复短路。独立 RBSOA 未找到。",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.4 Table 5；p.6 Fig.8；p.8 Fig.19"
    }
  ],
  "equivalent": {
    "lead": "理解 IGBT 时，不要只把 MOSFET 与 BJT 画成两个串联的黑盒。简化功能等效是：一个 N 沟道 MOSFET 通过内部漂移区控制宽基区 PNP 的基极。",
    "components": [
      {
        "id": "nmos",
        "label": "N 沟道 MOSFET",
        "role": "G=外部G，S=外部E，D=内部节点 B；建立或关闭电子注入。"
      },
      {
        "id": "pnp",
        "label": "宽基区 PNP",
        "role": "PNP 发射极接外部C（p 型背面），PNP 集电极接外部E（p 体区）；基极接内部节点 B=n− 漂移区。注意物理外部 C/E 命名和 PNP 内部 E/C 相反。"
      },
      {
        "id": "storage",
        "label": "漂移区载流子存储",
        "role": "该简化图只能说明门控双极导电关系；动态 Eoff 仍取决于少子扫出/复合，不能把 PNP 当瞬时理想开关。"
      },
      {
        "id": "fwd",
        "label": "反并联快恢复二极管（该型号有）",
        "role": "阴极接外部C，阳极接外部E，反向传统电流 E→C；作为独立功能支路，不属于 MOS 控制 PNP 的内在等效。"
      }
    ],
    "notes": [
      "这不是两颗分立 MOSFET + BJT 的量产内部电路或 SPICE 模型，只是原厂公开的功能等效。",
      "真实器件还含非线性 Cge/Cgc/Cce、分布电荷、寄生电感与 PNPN 闩锁结构。另见 onsemi AN7511 Fig.16。"
    ],
    "source": "https://www.microchip.com/content/dam/mchp/documents/PSDS/ApplicationNotes/ApplicationNotes/APT0408.pdf",
    "locator": "APT0408 (2004-11-29) p.2 Simple model；DS9298 p.1 具体型号反并二极管"
  },
  "failures": [
    {
      "title": "关断过压 / 局部击穿",
      "sign": "VCE 尖峰、C-E 漏电升高或永久短路",
      "mechanism": "关断 di/dt 在杂散电感产生过冲，叠加阻断本身的电场。超过器件条件边界会导致终端或元胞局部失效。",
      "location": "漂移区、边缘终端与功率回路",
      "source": "https://www.infineon.com/assets/row/public/documents/24/42/infineon---an2003-03---switching-behaviour-and-optimal-driving-of-igbt3-modules.pdf",
      "locator": "AN2003-03 p.5 §2.3"
    },
    {
      "title": "Miller 误导通",
      "sign": "关断门极电压异常抬升、意外桥臂耗散",
      "mechanism": "对侧开关引起的集电极电压变化经 Cgc 向 G 注入电流，在驱动回路形成门压，可能越过开启条件。",
      "location": "栅极电容、门极回流及共发射极路径",
      "source": "https://www.st.com/resource/en/application_note/cd00200596-l6393-half-bridge-gate-driver-stmicroelectronics.pdf",
      "locator": "AN2785 Doc ID 14785 Rev1 p.32–33, Fig.24"
    },
    {
      "title": "短路电热损坏",
      "sign": "短路后 VCE 或漏电异常",
      "mechanism": "短路时 C-E 同时承受高电压和门控大电流，局部瞬态温升严重；器件的指定 tSC 不随工作点任意保持。",
      "location": "元胞、电流汇聚区、金属化",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "DS9298 p.4 Table5；p.8 Fig.19"
    },
    {
      "title": "寄生 PNPN 闩锁",
      "sign": "栅压已关但失去电流控制",
      "mechanism": "p 体区的分布电阻上压降可能触发寄生 npn，与本征 pnp 形成再生反馈。普通关断尾电流本身不能证明闩锁。",
      "location": "p 体区、发射极接触与寄生 PNPN",
      "source": "https://www.onsemi.com/download/application-notes/pdf/an-7511.pdf",
      "locator": "AN7511 Rev.A1 Fig.16（历史工艺原理，不是该料号的闩锁额定）"
    },
    {
      "title": "热循环疲劳",
      "sign": "长期循环后互连损伤、通态压降或热阻增加",
      "mechanism": "芯片、金属互连、焊层等异质材料反复经历温差，可能发生键合或焊层疲劳。具体失效模式取决于分立/模块封装，不能假设本型号寿命。",
      "location": "芯片互连、焊层、封装散热路径",
      "source": "https://www.infineon.com/gated/infineon-pcim-2009-substrate-solder-joints-ed-v1-0-en_09a9f4e5-8d56-4820-b748-b7f76c7cce78",
      "locator": "原厂 PCIM 论文摘要：bond wire lift-off / substrate solder delamination；正文需登录，未引用未读数据"
    }
  ],
  "compare": {
    "headers": [
      "分类维度",
      "结构/类型",
      "阻断与控制特征",
      "工程关注"
    ],
    "rows": [
      [
        "纵向",
        "PT　穿通型",
        "历史外延 n− 漂移区 + n+ 缓冲；电场到缓冲层",
        "强注入及寿命调节的通态/拖尾取舍"
      ],
      [
        "纵向",
        "NPT　非穿通",
        "经典较厚 n− 漂移区，电场在 n− 内衰减",
        "背面注入和厚漂移层；可能低幅长尾"
      ],
      [
        "纵向",
        "FS　场截止",
        "较薄漂移区+后侧 n 型 FS，电场在后侧受控衰减",
        "薄片、可控注入改进折中，仍有少子"
      ],
      [
        "栅极",
        "Planar / Trench",
        "表面沟道 / 槽侧壁沟道；可与上三类按工艺组合",
        "元胞密度、栅氧场强及动态电容"
      ],
      [
        "反向",
        "普通 IGBT + FWD / RC / RB",
        "反并二极管、同片逆导、明确逆阻是不同能力",
        "续流恢复与反向阻断各看独立规格"
      ]
    ],
    "source": "https://www.microchip.com/content/dam/mchp/documents/PSDS/ApplicationNotes/ApplicationNotes/APT0408.pdf",
    "locator": "APT0408 p.4–6；AN2003-03 p.1；ST TGFS 技术页"
  },
  "models": [
    {
      "manufacturer": "STMicroelectronics",
      "part": "STGW40H120DF2",
      "package": "TO-247（3引脚，Tab=C）",
      "proof": "DS9298 Rev.6 p.1 产品标题及 Description 明确声明 trench gate field-stop。原厂首页和封装图可核对外观与引脚；未给此型号芯片真实剖面。",
      "specs": [
        {
          "name": "VCES",
          "value": "1200 V",
          "kind": "绝对最大额定",
          "conditions": "VGE=0 V",
          "locator": "p.2 Table 1"
        },
        {
          "name": "IC",
          "value": "80 A / 40 A",
          "kind": "绝对最大额定",
          "conditions": "连续；TC25/100℃",
          "locator": "p.2 Table 1"
        },
        {
          "name": "TJ",
          "value": "−55…175 ℃",
          "kind": "绝对额定温度范围",
          "conditions": "工作结温；非环境温度",
          "locator": "p.2 Table 1"
        },
        {
          "name": "VGE",
          "value": "±20 V",
          "kind": "绝对最大额定",
          "conditions": "非正常推荐值；短脉冲另有限制",
          "locator": "p.2 Table 1"
        },
        {
          "name": "VCE(sat)",
          "value": "2.1 / 2.6 V",
          "kind": "典型 / 最大",
          "conditions": "VGE15V、IC40A、TJ25℃",
          "locator": "p.3 Table 3"
        },
        {
          "name": "Qg",
          "value": "158 nC",
          "kind": "典型",
          "conditions": "VCC960V、IC40A、VGE0→15V、TJ25℃",
          "locator": "p.3 Table 4"
        },
        {
          "name": "Eon / Eoff",
          "value": "1.00 / 1.32 mJ",
          "kind": "典型",
          "conditions": "VCE600V、IC40A、Rg10Ω、VGE15V、TJ25℃；含脚注",
          "locator": "p.4 Table 5"
        },
        {
          "name": "tSC",
          "value": "5 µs",
          "kind": "最小保证",
          "conditions": "VCE600V、VGE15V、TJ150℃",
          "locator": "p.4 Table 5"
        },
        {
          "name": "RthJC",
          "value": "0.32 / 1.3 °C/W",
          "kind": "原厂热数据（未区分典型/最大）",
          "conditions": "IGBT / 反并二极管，各自结到壳",
          "locator": "p.2 Table 2"
        }
      ],
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.1–4；p.5–9 特性曲线；p.11–14 封装",
      "revision": "DS9298 Rev.6，2025-02"
    }
  ],
  "references": [
    {
      "title": "STGW40H120DF2 / STGWA40H120DF2 数据手册",
      "url": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "manufacturer": "STMicroelectronics",
      "revision": "DS9298 Rev.6，2025-02",
      "locator": "p.1–4、5–9、11–14",
      "scope": "原厂具体型号的结构声明、端口、定量参数和特性图。图中读点只用于理解，不代替原厂手册。"
    },
    {
      "title": "Trench gate field-stop 技术说明",
      "url": "https://www.st.com/content/st_com/en/about/innovation-and-technology/trench-gate-field-stop.html",
      "source": "https://www.st.com/content/st_com/en/about/innovation-and-technology/trench-gate-field-stop.html",
      "manufacturer": "STMicroelectronics",
      "revision": "在线技术页（未列版次）",
      "locator": "Improving IGBT efficiency / technology",
      "scope": "沟槽栅与背面场截止如何分别改变通态密度与阻断电场。"
    },
    {
      "title": "IGBT Technical Overview",
      "url": "https://www.microchip.com/content/dam/mchp/documents/PSDS/ApplicationNotes/ApplicationNotes/APT0408.pdf",
      "source": "https://www.microchip.com/content/dam/mchp/documents/PSDS/ApplicationNotes/ApplicationNotes/APT0408.pdf",
      "manufacturer": "APT（现 Microchip）",
      "revision": "APT0408，2004-11-29",
      "locator": "p.2、p.4–6",
      "scope": "原厂公开的简化 MOS+PNP 等效、PT/NPT/FS 结构及关断尾流对比。历史工艺族图不是 ST 型号内部实拍。"
    },
    {
      "title": "Switching behavior and optimal driving of IGBT³ modules",
      "url": "https://www.infineon.com/assets/row/public/documents/24/42/infineon---an2003-03---switching-behaviour-and-optimal-driving-of-igbt3-modules.pdf",
      "source": "https://www.infineon.com/assets/row/public/documents/24/42/infineon---an2003-03---switching-behaviour-and-optimal-driving-of-igbt3-modules.pdf",
      "manufacturer": "eupec / Infineon",
      "revision": "AN2003-03，2003-04-08",
      "locator": "p.1 Fig.1.1；p.2–3；p.5 §2.3",
      "scope": "沟槽场截止的家族剖面，开通、Miller 过程及关断过冲物理。"
    },
    {
      "title": "L6393 half bridge gate driver",
      "url": "https://www.st.com/resource/en/application_note/cd00200596-l6393-half-bridge-gate-driver-stmicroelectronics.pdf",
      "source": "https://www.st.com/resource/en/application_note/cd00200596-l6393-half-bridge-gate-driver-stmicroelectronics.pdf",
      "manufacturer": "STMicroelectronics",
      "revision": "AN2785, Doc ID 14785 Rev.1",
      "locator": "p.32–33 Fig.24",
      "scope": "反向传输电容导致的误导通机理；不作为本型号推荐驱动电路。"
    },
    {
      "title": "Application Note 7511",
      "url": "https://www.onsemi.com/download/application-notes/pdf/an-7511.pdf",
      "source": "https://www.onsemi.com/download/application-notes/pdf/an-7511.pdf",
      "manufacturer": "Fairchild（现 onsemi）",
      "revision": "Rev.A1，2002",
      "locator": "Fig.16",
      "scope": "寄生 PNPN 闩锁等效，历史结构原理，不能把文中额定套于现代型号。"
    },
    {
      "title": "Reliability of Substrate Solder Joints ...",
      "url": "https://www.infineon.com/gated/infineon-pcim-2009-substrate-solder-joints-ed-v1-0-en_09a9f4e5-8d56-4820-b748-b7f76c7cce78",
      "source": "https://www.infineon.com/gated/infineon-pcim-2009-substrate-solder-joints-ed-v1-0-en_09a9f4e5-8d56-4820-b748-b7f76c7cce78",
      "manufacturer": "Infineon",
      "revision": "PCIM 2009，页面更新2011-01-31",
      "locator": "公开摘要；全文需登录",
      "scope": "说明模块的键合线脱离与基板焊层疲劳；未引用需要登录的定量内容，不是分立 ST 型号寿命证据。"
    }
  ],
  "gaps": [
    "STGW40H120DF2 的真实芯片剖面、层厚、掺杂、栅氧和终端工艺、实际 SPICE 内部存储参数未公开。页面剖面只表示通用沟槽栅 FS。",
    "原厂数据手册中的正偏 FBSOA 为单脉冲范围，未找到独立 RBSOA 曲线或完整短路 SOA 图；不补虚构曲线。",
    "VCE(sat) 在125℃与175℃只有典型值，无给定最大保证；5µs tSC 仅在表中有限条件成立。",
    "公开原厂图未取得可转载授权，页面仅给原文链接、页码，并以自行重新绘制的少量读点帮助阅读。没有复制原厂图像、标志或伪造显微实拍。",
    "该型号未有已核实的内部 3D、真实芯片 3D 或独立失效统计；封装外观模型仅用于识别。"
  ],
  "related": [
    "I01",
    "I02",
    "I04",
    "I05",
    "P01",
    "P02",
    "P08",
    "S01",
    "D02",
    "D03"
  ],
  "curves": [
    {
      "id": "output",
      "title": "输出特性：同一温度下，门压决定可供电流",
      "xLabel": "Collector-emitter voltage VCE (V)",
      "yLabel": "Collector current IC (A)",
      "xScale": "linear",
      "yScale": "linear",
      "dataType": "B · 原厂图手工近似取点",
      "sourceType": "B · 原厂图手工近似取点",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.5 Fig.3, Output characteristics (TJ=25°C)",
      "conditions": "TJ=25℃；VGE=9 V 和 15 V；读取原厂曲线的可见区段",
      "series": [
        {
          "label": "VGE=15 V（近似）",
          "points": [
            [
              2,
              25
            ],
            [
              2.5,
              60
            ],
            [
              3,
              95
            ],
            [
              3.5,
              135
            ]
          ],
          "dataType": "B · 近似读点",
          "sourceType": "B · 近似读点"
        },
        {
          "label": "VGE=9 V（近似）",
          "points": [
            [
              2,
              19
            ],
            [
              2.5,
              38
            ],
            [
              3,
              53
            ],
            [
              4,
              60
            ],
            [
              5,
              61
            ],
            [
              6,
              61
            ]
          ],
          "dataType": "B · 近似读点",
          "sourceType": "B · 近似读点"
        }
      ],
      "reading": "将 C-E 低压区放大看：同样的 IC，较低门压往往需要更高 VCE，门压不足可使可供集电极电流很快进入平台。与 VGE(th)=6 V 的微电流定义区分。",
      "limitation": "稀疏点由 Fig.3 人工按坐标估读，约5A级不确定度，仅表示曲线趋势；没有实测全域数据，未对端点外推。输出曲线不是 FBSOA。"
    },
    {
      "id": "vcesat-temp",
      "title": "导通压降的温度系数：看指定电流点",
      "xLabel": "Junction temperature TJ (°C)",
      "yLabel": "VCE(sat) (V)",
      "xScale": "linear",
      "yScale": "linear",
      "dataType": "A · 原厂表数据",
      "sourceType": "A · 原厂表数据",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.3 Table 3；对应 p.5 Fig.5, VCE(sat) vs. junction temperature",
      "conditions": "IC=40 A，VGE=15 V",
      "series": [
        {
          "label": "典型值（表3）",
          "points": [
            [
              25,
              2.1
            ],
            [
              125,
              2.4
            ],
            [
              175,
              2.5
            ]
          ],
          "dataType": "A · 原厂表典型",
          "sourceType": "A · 原厂表典型"
        },
        {
          "label": "最大值（仅25℃）",
          "points": [
            [
              25,
              2.6
            ]
          ],
          "dataType": "A · 原厂表最大",
          "sourceType": "A · 原厂表最大",
          "markerOnly": true
        }
      ],
      "reading": "该型号在指定40A工况具有正的通态压降温度趋势；但高温时通态压降增大本身就是热负担。静态正系数并不保证整个电流域、动态、实际并联都均流。",
      "limitation": "表中原始离散点，不是整条保证曲线；连线只表示点间阅读，不插值保证。125/175℃最大值未列，不能拿典型当最坏。"
    },
    {
      "id": "vcesat-current",
      "title": "VCE(sat) 与集电极电流：同一 IC 比较不同结温",
      "xLabel": "Collector current IC (A)",
      "yLabel": "VCE(sat) (V)",
      "xScale": "linear",
      "yScale": "linear",
      "dataType": "B · 原厂图手工近似取点",
      "sourceType": "B · 原厂图手工近似取点",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "DS9298 Rev.6 p.5 Fig.6, VCE(sat) vs. collector current",
      "conditions": "VGE=15 V；TJ=−40℃、25℃、175℃；依据原厂可见范围稀疏人工读图。",
      "series": [
        {
          "label": "TJ=−40℃（近似）",
          "points": [
            [
              30,
              1.9
            ],
            [
              60,
              2.2
            ],
            [
              90,
              2.5
            ],
            [
              120,
              2.8
            ],
            [
              150,
              3.15
            ]
          ],
          "dataType": "B · 典型曲线近似"
        },
        {
          "label": "TJ=25℃（近似）",
          "points": [
            [
              30,
              2
            ],
            [
              60,
              2.4
            ],
            [
              90,
              2.8
            ],
            [
              120,
              3.2
            ],
            [
              150,
              3.65
            ]
          ],
          "dataType": "B · 典型曲线近似"
        },
        {
          "label": "TJ=175℃（近似）",
          "points": [
            [
              30,
              2.3
            ],
            [
              60,
              3.1
            ],
            [
              90,
              3.9
            ],
            [
              120,
              4.65
            ],
            [
              150,
              5.35
            ]
          ],
          "dataType": "B · 典型曲线近似"
        }
      ],
      "reading": "横轴为 IC、纵轴为 VCE(sat)，在某个电流垂直读不同温度曲线。图中高电流处热温线电压更高；低电流区温度系数不能直接由高电流趋势推定。与图5（横轴 TJ、不同 IC）互补。",
      "limitation": "人工估读的典型点约±0.15 V，不是原厂精确点阵、保证曲线或高电流连续额定。150 A 等横坐标是特性测试区段，不能因此认定连续 IC 允许该值。"
    },
    {
      "id": "gatecharge",
      "title": "门电荷曲线：从沟道建立到 Miller 平台",
      "xLabel": "Gate charge Qg (nC)",
      "yLabel": "Gate-emitter voltage VGE (V)",
      "xScale": "linear",
      "yScale": "linear",
      "dataType": "B + A · 原厂图近似 + 表格标点",
      "sourceType": "B + A · 原厂图近似 + 表格标点",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.7 Fig.14；p.3 Table 4",
      "conditions": "Fig.14: VCC=960 V、IC=40 A、IG=1 mA；Table4 总 Qg 的 VGE=0→15V，默认 Tj25℃",
      "series": [
        {
          "label": "Fig.14 典型近似读点",
          "points": [
            [
              0,
              0
            ],
            [
              18,
              8.2
            ],
            [
              45,
              8.2
            ],
            [
              75,
              8.2
            ],
            [
              102,
              8.2
            ],
            [
              120,
              10.5
            ],
            [
              150,
              14.2
            ],
            [
              158,
              15
            ]
          ],
          "dataType": "B · 近似",
          "sourceType": "B · 近似"
        },
        {
          "label": "表4 总栅电荷158 nC",
          "points": [
            [
              158,
              15
            ]
          ],
          "dataType": "A · 原厂表典型",
          "sourceType": "A · 原厂表典型",
          "markerOnly": true
        }
      ],
      "reading": "起始斜坡对应门压上升；约8V平台对应 VCE 主要转移，平台后的电荷使门压继续抬升。原厂 Qg=158 nC、Qgc=85 nC，是不同定义。",
      "limitation": "平台高度、起止电荷为约0.5V/数nC分辨率手工读图；最后按表4另标一个典型总电荷点。不可把此 VCC 与 IC 的曲线用于任意工况，不从图估最大 Qg。"
    },
    {
      "id": "energy-temp",
      "title": "开关能量与温度：Eoff 为什么不消失",
      "xLabel": "Junction temperature TJ (°C)",
      "yLabel": "Switching energy E (mJ)",
      "xScale": "linear",
      "yScale": "linear",
      "dataType": "A + B · 端点原厂表；中间值原厂图近似",
      "sourceType": "A + B · 端点原厂表；中间值原厂图近似",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.4 Table 5；p.7 Fig.17",
      "conditions": "VCC/原厂表VCE=600 V、IC=40 A、VGE=15 V、Rg=10 Ω",
      "series": [
        {
          "label": "Eon 图17（近似）",
          "points": [
            [
              25,
              1
            ],
            [
              50,
              1.13
            ],
            [
              100,
              1.4
            ],
            [
              150,
              1.68
            ],
            [
              175,
              1.8
            ]
          ],
          "dataType": "B · 近似",
          "sourceType": "B · 近似"
        },
        {
          "label": "Eoff 图17（近似）",
          "points": [
            [
              25,
              1.32
            ],
            [
              50,
              1.51
            ],
            [
              100,
              1.89
            ],
            [
              150,
              2.27
            ],
            [
              175,
              2.46
            ]
          ],
          "dataType": "B · 近似",
          "sourceType": "B · 近似"
        },
        {
          "label": "Eon 表5（典型点）",
          "points": [
            [
              25,
              1
            ],
            [
              175,
              1.81
            ]
          ],
          "dataType": "A · 原厂表典型",
          "sourceType": "A · 原厂表典型",
          "markerOnly": true
        },
        {
          "label": "Eoff 表5（典型点）",
          "points": [
            [
              25,
              1.32
            ],
            [
              175,
              2.46
            ]
          ],
          "dataType": "A · 原厂表典型",
          "sourceType": "A · 原厂表典型",
          "markerOnly": true
        }
      ],
      "reading": "常温和高温都存在关断能量；在同样电流、电压、门阻下升温后本型号 Eoff 明显增加。Table5 脚注1表明 Eon 含二极管恢复，脚注2说明 Eoff 含集电极尾流。",
      "limitation": "A 系列独立保留表格离散值；B 系列为 Fig.17 约0.05mJ级读图，二者不能充当不同型号在不同工况下的横向结论。原厂未给该表动态能量最大值。"
    },
    {
      "id": "diode-recovery",
      "title": "反向恢复电荷：trr 不是唯一重点",
      "xLabel": "Diode current slope di/dt (A/µs)",
      "yLabel": "Reverse recovery charge Qrr (µC)",
      "xScale": "linear",
      "yScale": "linear",
      "dataType": "B · 原厂图手工近似取点",
      "sourceType": "B · 原厂图手工近似取点",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.8 Fig.24；并读 p.4 Table 6",
      "conditions": "TJ=175℃、IF=40 A、VCC=600 V、VGE=15 V。原图 Qrr 轴 nC，本图仅换成 µC",
      "series": [
        {
          "label": "175℃ Fig.24（近似）",
          "points": [
            [
              200,
              4.32
            ],
            [
              400,
              4.43
            ],
            [
              800,
              5.16
            ],
            [
              1000,
              5.4
            ],
            [
              1200,
              5.18
            ],
            [
              1600,
              4.64
            ],
            [
              2000,
              4.32
            ]
          ],
          "dataType": "B · 近似",
          "sourceType": "B · 近似"
        }
      ],
      "reading": "原图的 Qrr 随 di/dt 并非简单线性或单调，体现恢复过程的工况依赖。表6 在500 A/µs下，25℃与175℃的 trr 近似（488 / 484 ns），而 Qrr=2.59 / 4.5 µC、Irrm=11.6 / 18.6 A。",
      "limitation": "近似读点的 Qrr 约0.1–0.15 µC 不确定度；图的横轴从原厂可见范围选取。表6另含25℃与175℃的数据，不能将其逐点与不同斜率的图等同。"
    },
    {
      "id": "diode-vf-temp",
      "title": "反并联二极管的正向压降：与 IGBT 趋势不同",
      "xLabel": "Junction temperature TJ (°C)",
      "yLabel": "Forward voltage VF (V)",
      "xScale": "linear",
      "yScale": "linear",
      "dataType": "A · 原厂表数据",
      "sourceType": "A · 原厂表数据",
      "source": "https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf",
      "locator": "p.3 Table 3, Forward on-voltage",
      "conditions": "IF=40 A；表中的静态电压为二极管支路",
      "series": [
        {
          "label": "二极管 VF 典型",
          "points": [
            [
              25,
              3.9
            ],
            [
              125,
              3.05
            ],
            [
              175,
              2.8
            ]
          ],
          "dataType": "A · 原厂表典型",
          "sourceType": "A · 原厂表典型"
        },
        {
          "label": "二极管 VF 最大（仅25℃）",
          "points": [
            [
              25,
              4.9
            ]
          ],
          "dataType": "A · 原厂表最大",
          "sourceType": "A · 原厂表最大",
          "markerOnly": true
        }
      ],
      "reading": "与 IGBT 40A、15V 下 VCE(sat) 的温度趋势相反，本例续流二极管典型 VF 随结温升高而降低。这也是不能用 IGBT 的压降模型代替二极管的原因。",
      "limitation": "表3 只有这三个典型点，以及25℃的最大值；连线仅用于阅读，未列的高温最大值不推断。"
    }
  ],
  "keyTakeaways": [
    "绝缘栅控制的是载流子注入；门关断后残留的少子仍在漂移区。",
    "场截止层是纵向耐压结构，沟槽栅是元胞的几何形状；二者独立。",
    "通态 VCE(sat)、温度下 Eoff、反并联二极管恢复和热阻并列观察。",
    "原厂典型数据及图形近似点帮助理解；绝对额定与保证条件才是相应边界。"
  ],
  "advantages": [
    "与经典 NPT 相比，场截止层使纵向低掺杂漂移区可薄型化，给损耗设计更大工艺余地。",
    "高压大电流工况下的通态压降与开关损耗可针对具体频率折中；部分产品的工作点温度系数有利于静态均流。",
    "门控开关兼具 MOS 高输入阻抗与双极导电能力。"
  ],
  "limitations": [
    "并非无尾流开关；高温和高频下需要看实际 Eoff 及换流。",
    "在较低电流和很高开关频率时，结压降和少子存储可能使其不占优，不能对所有器件排名。",
    "反向导通及逆阻不是 FS 固有能力，按实际 FWD、RC 或 RB 结构和额定。"
  ],
  "strengths": [
    "与经典 NPT 相比，场截止层使纵向低掺杂漂移区可薄型化，给损耗设计更大工艺余地。",
    "高压大电流工况下的通态压降与开关损耗可针对具体频率折中；部分产品的工作点温度系数有利于静态均流。",
    "门控开关兼具 MOS 高输入阻抗与双极导电能力。"
  ]
};
export default igbtSample;
