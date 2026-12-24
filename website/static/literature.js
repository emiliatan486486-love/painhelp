/* =====================================================================
   循证文献库（Verified Peer-Reviewed Literature Library）
   全部 21 篇文献的标题、作者、期刊、年份、PMID 与 DOI 均经 PubMed 核验。
   用于帮助患者与家属用可靠医学证据替代网络焦虑与偏方。
   ===================================================================== */

const LITERATURE_CATEGORIES = [
  { id: 'all', label: '全部文献' },
  { id: 'mechanism', label: '疼痛机制与新定义' },
  { id: 'frontier', label: '前沿疗法 RCT（PRT / EAET）' },
  { id: 'psych', label: 'CBT · 正念 · 疼痛教育' },
  { id: 'headache', label: '慢性头痛与 MOH' },
  { id: 'lifestyle', label: '睡眠 · 运动 · 生活节律' }
];

const LITERATURE_PAPERS = [
  /* -------- 1. 疼痛机制与新定义 -------- */
  {
    id: 'raja-2020-iasp',
    cat: 'mechanism',
    tier: '国际共识',
    tierClass: 'lit-tier-consensus',
    year: 2020,
    journal: 'PAIN',
    authors: 'Raja SN, Carr DB, Cohen M, et al. (IASP Presidential Task Force)',
    titleZh: '国际疼痛研究学会（IASP）2020 修订版疼痛定义：概念、挑战与共识',
    titleEn: 'The revised International Association for the Study of Pain definition of pain: concepts, challenges, and compromises',
    pmid: '32694387',
    doi: '10.1097/j.pain.0000000000001939',
    sample: '国际疼痛学会官方修订共识（41 年来首次更新）',
    finding: '正式将疼痛定义为「与实际或潜在组织损伤相关的、或类似于此的不愉快感觉和情感体验」，并在附注中明确指出：疼痛永远是个人体验，受生物、心理和社会因素不同程度影响；伤害感受（nociception）不等于疼痛；一个人无法用言语表达并不代表他不疼。',
    takeaway: '官方医学定义本身就推翻了「检查没查出损伤 = 没病/装病」的偏见。你的痛感不需要靠一张异常的拍片报告来证明真实性。',
    relatedArticle: '疼痛是什么'
  },
  {
    id: 'fitzcharles-2021-lancet',
    cat: 'mechanism',
    tier: 'The Lancet 综述',
    tierClass: 'lit-tier-top',
    year: 2021,
    journal: 'The Lancet',
    authors: 'Fitzcharles MA, Cohen SP, Clauw DJ, Littlejohn G, Usui C, Häuser W',
    titleZh: '伤害可塑性疼痛（Nociplastic Pain）：理解常见慢性疼痛疾病的新框架',
    titleEn: 'Nociplastic pain: towards an understanding of prevalent pain conditions',
    pmid: '34062144',
    doi: '10.1016/S0140-6736(21)00392-5',
    sample: '《柳叶刀》慢性疼痛系列权威临床综述',
    finding: '系统阐明了 IASP 第三类疼痛机制——「伤害可塑性疼痛」：尽管没有明确的组织损伤或躯体感觉神经病变证据，但中枢神经系统的痛觉处理已经发生改变。慢性原发性头痛、纤维肌痛、肠易激、部分慢性腰背痛均常以该机制为主，且常伴随疲劳、睡眠障碍、情绪波动与感官超敏。',
    takeaway: '「检查正常却长期剧痛」并不是无名怪病，在《柳叶刀》与现代疼痛医学里它有正式名字（伤害可塑性疼痛），且一线治疗核心是非药物神经调节与心理行为干预，而非盲目吃强效止痛药或反复做手术。',
    relatedArticle: '疼痛再处理与前沿疗法'
  },
  {
    id: 'woolf-2011-cs',
    cat: 'mechanism',
    tier: '经典奠基',
    tierClass: 'lit-tier-mech',
    year: 2011,
    journal: 'PAIN',
    authors: 'Woolf CJ',
    titleZh: '中枢敏化：对疼痛诊断与治疗的深远启示',
    titleEn: 'Central sensitization: implications for the diagnosis and treatment of pain',
    pmid: '20961685',
    doi: '10.1016/j.pain.2010.09.030',
    sample: '中枢敏化领域奠基人 Clifford Woolf 经典综述',
    finding: '详述了脊髓与中枢神经系统如何通过突触可塑性进入高反应状态：导致痛觉过敏（轻刺激剧痛）、异常性疼痛（原本无痛的触碰或风吹也痛）以及疼痛范围扩散，使疼痛彻底脱离外周组织损伤的实时比例。',
    takeaway: '疼痛越久越广、越怕风怕光怕吵，不是「意志脆弱」，而是神经系统的音量旋钮被卡在高位。因为这是神经可塑性写进去的，所以也能通过持续的安全输入再调回来。',
    relatedArticle: '中枢敏化'
  },
  {
    id: 'bingel-2011-stm',
    cat: 'mechanism',
    tier: '脑成像实验',
    tierClass: 'lit-tier-mech',
    year: 2011,
    journal: 'Science Translational Medicine',
    authors: 'Bingel U, Wanigasekera V, Wiech K, Ni Mhuircheartaigh R, Lee MC, Ploner M, Tracey I',
    titleZh: '治疗预期对药物疗效的决定性影响：瑞芬太尼镇痛脑成像研究',
    titleEn: 'The effect of treatment expectation on drug efficacy: imaging the analgesic benefit of the opioid remifentanil',
    pmid: '21325618',
    doi: '10.1126/scitranslmed.3001244',
    sample: '牛津大学 Irene Tracey 团队 fMRI 控制实验',
    finding: '在全程静注相同剂量强效镇痛药瑞芬太尼的条件下，正向预期让镇痛效果直接翻倍，而负向预期（「停药且疼痛可能加重」的告知）几乎完全抵消了强效阿片药物的镇痛作用；fMRI 证实正向预期激活了前扣带皮层与脑干下行抑制网络，负向预期则激活了海马等焦虑/威胁相关通路。',
    takeaway: '这正是《疼痛的真相》第 4 章引用的经典实验：预期不是空想，它能直接打开或关闭大脑的内源性止痛闸门。远离恐吓式网查与「我好不了了」的自我暗示，是在生理层面帮自己止痛。',
    relatedArticle: '疼痛是什么'
  },
  {
    id: 'buchel-2014-neuron',
    cat: 'mechanism',
    tier: '理论综述',
    tierClass: 'lit-tier-mech',
    year: 2014,
    journal: 'Neuron',
    authors: 'Büchel C, Geuter S, Sprenger C, Eippert F',
    titleZh: '从预测编码视角理解安慰剂镇痛与疼痛加工',
    titleEn: 'Placebo analgesia: a predictive coding perspective',
    pmid: '24656247',
    doi: '10.1016/j.neuron.2014.02.042',
    sample: '《Neuron》神经科学预测加工核心论文',
    finding: '提出大脑并非被动接收外周伤害信号的「接收器」，而是一个按贝叶斯预测编码运作的推理系统：最终痛感由「自上而下的先验预期」与「自下而上的感觉输入」按精确度权重整合而成，并在脊髓至脑干的下行调控通路中实际改写信号强度。',
    takeaway: '去本站「疼痛科学实验室」拖动滑块体验的正是这个模型：当你持续给大脑输入新的安全预测证据（理解机制、规律活动、减少恐惧），大脑的预测模型就会逐步更新。',
    relatedArticle: '疼痛是什么'
  },
  {
    id: 'wiech-2016-science',
    cat: 'mechanism',
    tier: 'Science 综述',
    tierClass: 'lit-tier-top',
    year: 2016,
    journal: 'Science',
    authors: 'Wiech K',
    titleZh: '解构疼痛体验：认知过程如何重塑痛觉感知',
    titleEn: 'Deconstructing the sensation of pain: the influence of cognitive processes on pain perception',
    pmid: '27811269',
    doi: '10.1126/science.aaf8934',
    sample: '《Science》特邀神经科学综述',
    finding: '综述了注意力、预期、控制感、情绪评估与先前学习如何通过前额叶—脑岛—前扣带—脑干下行环路主动塑造痛觉体验，指出认知干预作用于真实的神经决策回路，而非事后「安慰自己」。',
    takeaway: '「转移注意力」「提升掌控感」「改变对疼痛的灾难化评估」全部都有清晰的神经解剖学通路，它们是真实可用的生理调节旋钮。',
    relatedArticle: '疼痛与情绪'
  },

  /* -------- 2. 前沿疗法 RCT（PRT / EAET） -------- */
  {
    id: 'ashar-2022-prt',
    cat: 'frontier',
    tier: 'JAMA Psychiatry RCT',
    tierClass: 'lit-tier-rct',
    year: 2022,
    journal: 'JAMA Psychiatry',
    authors: 'Ashar YK, Gordon A, Schubiner H, Uipi C, Knight K, Anderson Z, Carlisle J, Polisky L, Geuter S, Kragel PA, Dimidjian S, Lumley MA, Wager TD',
    titleZh: '疼痛再处理疗法（PRT）对比安慰剂与常规护理治疗慢性背痛：随机对照试验',
    titleEn: 'Effect of Pain Reprocessing Therapy vs Placebo and Usual Care for Patients With Chronic Back Pain: A Randomized Clinical Trial',
    pmid: '34586357',
    doi: '10.1001/jamapsychiatry.2021.2669',
    sample: '151 名原发性慢性背痛成人（PRT 组 50 人，4 周 8 次干预）',
    finding: '接受 4 周疼痛再处理疗法（帮助患者理解疼痛源于大脑误报而非组织损伤，并在安全感中进行「躯体追踪」）后，PRT 组有 66%（33/50）达到完全无痛或几乎无痛（0–1/10 分），远高于开放标签安慰剂组（20%）和常规护理组（10%）；fMRI 显示前脑岛与前扣带皮层对疼痛的威胁反应显著下降。',
    takeaway: '这是非器质性/原发性慢性疼痛领域最具里程碑意义的临床试验之一：当疼痛主要由大脑警报误报驱动时，系统性地重新训练大脑「识别安全」可以带来大幅且可被脑成像证实的缓解。',
    relatedArticle: '疼痛再处理与前沿疗法'
  },
  {
    id: 'ashar-2025-prt-5y',
    cat: 'frontier',
    tier: 'JAMA Psychiatry 5年随访',
    tierClass: 'lit-tier-rct',
    year: 2025,
    journal: 'JAMA Psychiatry',
    authors: 'Ashar YK, Low EL, Knight K, Schubiner H, Gordon A, LeRoux A, Lumley MA, Wager TD',
    titleZh: '疼痛再处理疗法（PRT）五年长期随访结果：疗效是否持久？',
    titleEn: 'Pain Reprocessing Therapy vs Placebo and Usual Care for Patients With Chronic Back Pain: 5-Year Follow-Up of a Randomized Clinical Trial',
    pmid: '40736996',
    doi: '10.1001/jamapsychiatry.2025.1844',
    sample: '原 RCT 151 人中 113 人完成 5 年长期随访（随访率 75%）',
    finding: '治疗结束整整 5 年后，PRT 组仍有 55%（21/38）保持完全无痛或几乎无痛（对比安慰剂组 26%、常规护理组 36%），且疼痛干扰度与疼痛信念的改善长期维持。',
    takeaway: '证明了大脑重新学会「安全」并不是短暂的心理暗示或蜜月期，而是能够持续数年的稳固神经可塑性重塑。',
    relatedArticle: '疼痛再处理与前沿疗法'
  },
  {
    id: 'yarns-2024-eaet',
    cat: 'frontier',
    tier: 'JAMA Network Open RCT',
    tierClass: 'lit-tier-rct',
    year: 2024,
    journal: 'JAMA Network Open',
    authors: 'Yarns BC, Jackson NJ, Alas A, Melrose RJ, Lumley MA, Sultzer DL',
    titleZh: '情绪意识与表达疗法（EAET）对比 CBT 治疗慢性疼痛：随机临床试验',
    titleEn: 'Emotional Awareness and Expression Therapy vs Cognitive Behavioral Therapy for Chronic Pain in Older Veterans: A Randomized Clinical Trial',
    pmid: '38869899',
    doi: '10.1001/jamanetworkopen.2024.15842',
    sample: '126 名慢性肌肉骨骼疼痛患者（EAET 组 66 人 vs CBT 组 60 人）',
    finding: '在直接头对头对比中，聚焦「压抑情绪、人际冲突与创伤压力如何驱动神经敏化」的 EAET 在治疗结束（第 10 周）和 6 个月随访时减轻疼痛强度的效果均显著优于传统 CBT：治疗结束时 EAET 组有 63% 实现临床显著减痛（≥30%），CBT 组为 17%，且抑郁焦虑改善也更明显。',
    takeaway: '如果你长期习惯压抑委屈、讨好别人、从不表达愤怒或悲伤，情绪本身就可能是维持慢性疼痛的燃料。处理情绪和人际压力不是「跑题」，而是直击靶心。',
    relatedArticle: '疼痛再处理与前沿疗法'
  },
  {
    id: 'lumley-2017-eaet',
    cat: 'frontier',
    tier: 'PAIN 临床试验',
    tierClass: 'lit-tier-rct',
    year: 2017,
    journal: 'PAIN',
    authors: 'Lumley MA, Schubiner H, Lockhart NA, Kidwell KM, Harte SE, Clauw DJ, Williams DA',
    titleZh: '情绪意识与表达疗法、CBT 与疼痛教育治疗纤维肌痛的整群随机对照试验',
    titleEn: 'Emotional awareness and expression therapy, cognitive behavioral therapy, and education for fibromyalgia: a cluster-randomized controlled trial',
    pmid: '28938268',
    doi: '10.1097/j.pain.0000000000001036',
    sample: '230 名纤维肌痛患者，6 个月随访',
    finding: '在典型的中枢敏化疾病（纤维肌痛）中，EAET 在降低广泛疼痛、提升整体改善率和功能恢复方面优于纯教育组，并在多项次要痛感指标上表现优于常规 CBT。',
    takeaway: '对于检查正常但全身或头颈反复弥漫性疼痛的患者，结合情绪觉察与安全表达是一条值得与正规心理咨询师共同探索的路径。',
    relatedArticle: '疼痛与情绪'
  },

  /* -------- 3. CBT · 正念 · 疼痛教育 -------- */
  {
    id: 'williams-2020-cochrane',
    cat: 'psych',
    tier: 'Cochrane 系统综述',
    tierClass: 'lit-tier-top',
    year: 2020,
    journal: 'Cochrane Database of Systematic Reviews',
    authors: 'Williams ACC, Fisher E, Hearn L, Eccleston C',
    titleZh: '成人慢性疼痛心理治疗的 Cochrane 系统综述（75 项 RCT 汇总）',
    titleEn: 'Psychological therapies for the management of chronic pain (excluding headache) in adults',
    pmid: '32794606',
    doi: '10.1002/14651858.CD007407.pub4',
    sample: '纳入 75 项 RCT（其中 CBT 占 59 项、超 5,000 名受试者）',
    finding: '循证医学金标准 Cochrane 综述证实：与常规护理或等待组相比，CBT 在减轻疼痛强度、降低失能程度和缓解心理痛苦方面均具有统计学显著且长期可维持的获益（效应量属轻度但稳健），且几乎无不良反应。',
    takeaway: '坦诚而稳妥的证据：传统 CBT 不是「一针见效的魔法」，但它是全球指南公认最稳健、最安全、最持久的基石工具，帮你一步步夺回生活主动权。',
    relatedArticle: '认知行为疗法'
  },
  {
    id: 'cherkin-2016-jama',
    cat: 'psych',
    tier: 'JAMA RCT',
    tierClass: 'lit-tier-rct',
    year: 2016,
    journal: 'JAMA',
    authors: 'Cherkin DC, Sherman KJ, Balderson BH, Cook AJ, Anderson ML, Hawkes RJ, Hansen KE, Turner JA',
    titleZh: '正念减压（MBSR）对比 CBT 与常规护理治疗慢性腰痛：JAMA 大型试验',
    titleEn: 'Effect of Mindfulness-Based Stress Reduction vs Cognitive Behavioral Therapy or Usual Care on Back Pain and Functional Limitations in Adults With Chronic Low Back Pain: A Randomized Clinical Trial',
    pmid: '27002445',
    doi: '10.1001/jama.2016.2323',
    sample: '342 名慢性腰痛成人，随访至 52 周',
    finding: '在第 26 周时，功能受限获得临床显著改善（≥30%）的比例在 MBSR 组达到 61%、CBT 组达到 58%，均显著高于常规护理组的 44%；且两组在减轻疼痛困扰度上同样优于常规护理，改善持续至第 52 周。',
    takeaway: '正念减压和 CBT 旗鼓相当，而且效果可持续一年以上。你可以按自己更顺手的方式二选一或结合着练——本站的「八周伴行计划」正是把两者融在了一起。',
    relatedArticle: '正念练习'
  },
  {
    id: 'zeidan-2015-jneurosci',
    cat: 'psych',
    tier: '脑成像机制',
    tierClass: 'lit-tier-mech',
    year: 2015,
    journal: 'The Journal of Neuroscience',
    authors: 'Zeidan F, Emerson NM, Farris SR, Ray JN, Jung Y, McHaffie JG, Coghill RC',
    titleZh: '正念冥想止痛采用与安慰剂完全不同的独立神经机制',
    titleEn: 'Mindfulness Meditation-Based Pain Relief Employs Different Neural Mechanisms Than Placebo and Sham Mindfulness Meditation-Induced Analgesia',
    pmid: '26586819',
    doi: '10.1523/JNEUROSCI.2542-15.2015',
    sample: '75 名健康受试者，动脉自旋标记 fMRI 对比 4 组干预',
    finding: '正念冥想减轻疼痛强度和不愉快感的幅度显著超过安慰剂乳膏和「假正念呼吸」；脑成像显示正念激活了与认知评估和感官门控相关的眶额叶、前扣带和前脑岛，并抑制了丘脑痛觉传递，证明正念镇痛绝非心理安慰剂。',
    takeaway: '下次有人说「正念就是心理安慰」，你可以直接拿出这篇神经科学顶刊：它走的是完全独立的大脑神经通路。',
    relatedArticle: '正念练习'
  },
  {
    id: 'watson-2019-pne',
    cat: 'psych',
    tier: '荟萃分析',
    tierClass: 'lit-tier-top',
    year: 2019,
    journal: 'The Journal of Pain',
    authors: 'Watson JA, Ryan CG, Cooper L, Ellington D, Whittle R, Lavender M, Dixon J, Atkinson G, Cooper K, Martin DJ',
    titleZh: '疼痛神经科学教育（PNE）治疗成人慢性骨骼肌疼痛：混合方法系统综述与荟萃分析',
    titleEn: 'Pain Neuroscience Education for Adults With Chronic Musculoskeletal Pain: A Mixed-Methods Systematic Review and Meta-Analysis',
    pmid: '30831273',
    doi: '10.1016/j.jpain.2019.02.011',
    sample: '12 项定量 RCT（755 人）+ 4 项定性研究（50 人）',
    finding: '汇总分析显示，单纯阅读/听课形式的疼痛神经科学教育本身对直接疼痛强度的即时降幅有限，但在降低「运动恐惧（kinesiophobia）」与中期「疼痛灾难化」方面具有明确临床意义，且当与温和运动/康复结合时整体疗效最佳。',
    takeaway: '很诚实的提醒：光看科普文章本身是拆掉恐惧的钥匙，但真正带来持久改变的，是「懂原理 + 带着新认知去睡眠、运动、正念和生活」。',
    relatedArticle: '中枢敏化'
  },

  /* -------- 4. 慢性头痛与 MOH -------- */
  {
    id: 'ichd3-2018',
    cat: 'headache',
    tier: '国际诊断标准',
    tierClass: 'lit-tier-consensus',
    year: 2018,
    journal: 'Cephalalgia',
    authors: 'Headache Classification Committee of the International Headache Society (IHS)',
    titleZh: '国际头痛疾病分类第 3 版（ICHD-3）：全球头痛诊断金标准',
    titleEn: 'The International Classification of Headache Disorders, 3rd edition',
    pmid: '29368949',
    doi: '10.1177/0333102417738202',
    sample: '国际头痛学会（IHS）官方诊断标准全集',
    finding: '明确界定了紧张型头痛、偏头痛（每月 ≥15 天且至少 8 天符合偏头痛特征为慢性偏头痛）、丛集性头痛、新发每日持续头痛（NDPH）以及药物过度使用性头痛（MOH：单纯止痛药 ≥15 天/月，或曲普坦/复方止痛药/阿片类 ≥10 天/月，持续 >3 个月）的临床诊断标准。',
    takeaway: '就诊神经内科前记好 4 周头痛日记（发作天数、部位、伴随畏光/恶心、每月止痛药天数），医生对照 ICHD-3 标准就能更精准地帮你定型。',
    relatedArticle: '慢性头痛'
  },
  {
    id: 'ashina-2021-lancet-migraine',
    cat: 'headache',
    tier: 'The Lancet 综述',
    tierClass: 'lit-tier-top',
    year: 2021,
    journal: 'The Lancet',
    authors: 'Ashina M, Katsarava Z, Do TP, Buse DC, Pozo-Rosich P, Özge A, Krymchantowski AV, Lebedeva ER, Ravishankar K, Yu S, Sacco S, Ashina S, Younis S, Steiner TJ, Lipton RB',
    titleZh: '偏头痛的流行病学与医疗照护体系：《柳叶刀》偏头痛专题',
    titleEn: 'Migraine: epidemiology and systems of care',
    pmid: '33773163',
    doi: '10.1016/S0140-6736(20)32160-7',
    sample: '《柳叶刀》全球偏头痛负担与诊疗体系重磅综述',
    finding: '偏头痛是全球 50 岁以下人群致残的首要原因之一，却长期存在严重的诊断不足与规范预防性治疗不足；强调规范分型、早期合理急性期止痛、及时启动预防性治疗以及非药物管理相结合的分级照护体系。',
    takeaway: '如果你长期被反复头痛折磨却一直只靠临时扛或乱吃止痛片，请一定要去大医院的神经内科或头痛专病门诊做规范评估——这是高度常见且有系统疗法可循的医学问题。',
    relatedArticle: '慢性头痛'
  },
  {
    id: 'diener-2019-moh',
    cat: 'headache',
    tier: 'Lancet Neurology 综述',
    tierClass: 'lit-tier-top',
    year: 2019,
    journal: 'The Lancet Neurology',
    authors: 'Diener HC, Dodick D, Evers S, Holle D, Jensen RH, Lipton RB, Porreca F, Silberstein S, Schwedt T',
    titleZh: '药物过度使用性头痛（MOH）的病理机制、预防与规范治疗',
    titleEn: 'Pathophysiology, prevention, and treatment of medication overuse headache',
    pmid: '31451239',
    doi: '10.1016/S1474-4422(19)30146-2',
    sample: '《柳叶刀·神经病学》MOH 权威临床指南综述',
    finding: '指出长期高频服用急性止痛药（尤其复方止痛药、曲普坦、阿片类）会反向诱导三叉神经痛觉通路中枢敏化，使原本间歇性头痛演变为几乎天天痛；核心治疗策略是患者教育 + 医生指导下的规范减停过度用药 + 联合预防性药物与行为干预。',
    takeaway: '本站疼痛日记把「每月用药 ≤10 天」做成醒目的安全水位条，正是基于这篇临床指南。如果发现自己已经超标，千万不要自行硬停，带日记找神经内科医生制定平稳方案。',
    relatedArticle: '药物治疗须知'
  },
  {
    id: 'wells-2021-jamaim',
    cat: 'headache',
    tier: 'JAMA Intern Med RCT',
    tierClass: 'lit-tier-rct',
    year: 2021,
    journal: 'JAMA Internal Medicine',
    authors: 'Wells RE, O’Connell N, Pierce CR, Estave P, Penzien DB, Loder E, Zeidan F, Houle TT',
    titleZh: '正念减压（MBSR）对比头痛教育治疗成人偏头痛：随机临床试验',
    titleEn: 'Effectiveness of Mindfulness Meditation vs Headache Education for Adults With Migraine: A Randomized Clinical Trial',
    pmid: '33315046',
    doi: '10.1001/jamainternmed.2020.7090',
    sample: '89 名成人偏头痛患者（每月 4–20 天偏头痛），随访 36 周',
    finding: 'MBSR 组和头痛教育组都减少了每月偏头痛天数（两组天数降幅接近），但 MBSR 在降低头痛致残程度、提升生活质量、缓解抑郁情绪、减少疼痛灾难化以及提高自我效能感方面均显著且持久地优于单纯头痛教育，甚至在实验性冷热痛测试中也降低了痛感评价。',
    takeaway: '哪怕头痛天数一时没有归零，正念减压也能大幅减轻「头痛毁掉生活和情绪」的杀伤力——先拿回生活质量，往往也是发作频率慢慢下降的起点。',
    relatedArticle: '慢性头痛'
  },

  /* -------- 5. 睡眠 · 运动 · 生活节律 -------- */
  {
    id: 'finan-2013-sleep',
    cat: 'lifestyle',
    tier: '经典权威综述',
    tierClass: 'lit-tier-top',
    year: 2013,
    journal: 'The Journal of Pain',
    authors: 'Finan PH, Goodin BR, Smith MT',
    titleZh: '睡眠与疼痛的双向关系：最新证据与神经机制',
    titleEn: 'The association of sleep and pain: an update and a path forward',
    pmid: '24290442',
    doi: '10.1016/j.jpain.2013.08.007',
    sample: '纵向队列与实验性睡眠剥夺研究系统综述',
    finding: '整合大量纵向追踪与实验室研究后得出关键结论：睡眠与疼痛虽是双向恶化，但「睡眠障碍预测次日及未来慢性疼痛恶化」的因果力度明显强于「疼痛预测睡眠变差」；机制涉及内源性阿片下行抑制受损、多巴胺奖赏减弱及系统性轻度炎症升高。',
    takeaway: '把睡眠当成一线的「止痛治疗」来认真对待！就算今天还在疼，先把起床时间固定下来、稳住睡眠节律，常常比多吃一片止痛药更治本。',
    relatedArticle: '运动与作息'
  },
  {
    id: 'selvanathan-2021-cbti',
    cat: 'lifestyle',
    tier: '系统综述与荟萃分析',
    tierClass: 'lit-tier-top',
    year: 2021,
    journal: 'Sleep Medicine Reviews',
    authors: 'Selvanathan J, Pham C, Nagappa M, Peng PWH, Englesakis M, Espie CA, Morin CM, Chung F',
    titleZh: '失眠认知行为疗法（CBT-I）治疗慢性疼痛伴失眠：RCT 系统综述与荟萃分析',
    titleEn: 'Cognitive behavioral therapy for insomnia in patients with chronic pain — A systematic review and meta-analysis of randomized controlled trials',
    pmid: '33610967',
    doi: '10.1016/j.smrv.2021.101460',
    sample: '汇总 12 项慢性非癌痛伴失眠患者 CBT-I 随机对照试验',
    finding: 'CBT-I 不仅大幅改善了慢性疼痛患者的失眠严重度、睡眠效率与入睡时长，而且睡眠改善同步带来了疼痛强度、疼痛干扰度、疲劳以及抑郁焦虑症状的统计学显著减轻。',
    takeaway: '用本站「自助工作台 → 睡眠效率」测一下自己的在床睡眠效率，按 CBT-I 原则固定起床、减少白天补觉与躺床焦虑，就是在给大脑重新充入镇痛能量。',
    relatedArticle: '运动与作息'
  },
  {
    id: 'geneen-2017-cochrane',
    cat: 'lifestyle',
    tier: 'Cochrane 综述概述',
    tierClass: 'lit-tier-top',
    year: 2017,
    journal: 'Cochrane Database of Systematic Reviews',
    authors: 'Geneen LJ, Moore RA, Clarke C, Martin D, Colvin LA, Smith BH',
    titleZh: '身体活动与运动治疗成人慢性疼痛：Cochrane 系统综述总览',
    titleEn: 'Physical activity and exercise for chronic pain in adults: an overview of Cochrane Reviews',
    pmid: '28436583',
    doi: '10.1002/14651858.CD011279.pub3',
    sample: '汇总 21 篇 Cochrane 系统综述、381 项研究、超 37,000 名受试者',
    finding: '证据总体表明，有氧运动、力量训练、伸展与身心运动（如太极、瑜伽）对慢性疼痛患者总体安全且极少引起严重不良事件，能够改善疼痛严重度、躯体功能与整体生活质量，且循序渐进的温和坚持优于高强度突击。',
    takeaway: '不用一上来就跑 5 公里。从每天 10–15 分钟温和快走、伸展或太极开始，持续几周让大脑积累「动了也很安全」的体验，就是天然且零副作用的内源性止痛药。',
    relatedArticle: '运动与作息'
  }
];

let litActiveCat = 'all';
let litQuery = '';

function initLiteraturePage() {
  const catWrap = document.getElementById('litCats');
  if (catWrap && !catWrap.dataset.done) {
    catWrap.innerHTML = LITERATURE_CATEGORIES.map(c => {
      const count = c.id === 'all'
        ? LITERATURE_PAPERS.length
        : LITERATURE_PAPERS.filter(p => p.cat === c.id).length;
      return `<button class="chip-btn ${c.id === litActiveCat ? 'active' : ''}" data-lit-cat="${c.id}" onclick="setLitCategory('${c.id}')">${c.label} (${count})</button>`;
    }).join('');
    catWrap.dataset.done = '1';
  }
  renderLiteratureList();
}

function setLitCategory(cat) {
  litActiveCat = cat;
  document.querySelectorAll('[data-lit-cat]').forEach(b => {
    b.classList.toggle('active', b.dataset.litCat === cat);
  });
  renderLiteratureList();
}

function filterLiterature(val) {
  litQuery = (val || '').trim().toLowerCase();
  renderLiteratureList();
}

function focusLiteraturePaper(paperId) {
  litActiveCat = 'all';
  litQuery = '';
  const input = document.getElementById('litSearchInput');
  if (input) input.value = '';
  openPage('literature');
  setLitCategory('all');
  requestAnimationFrame(() => {
    const card = document.getElementById('lit-card-' + paperId);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.add('lit-highlight');
      setTimeout(() => card.classList.remove('lit-highlight'), 2200);
    }
  });
}

function copyLitCitation(paperId) {
  const p = LITERATURE_PAPERS.find(x => x.id === paperId);
  if (!p) return;
  const cite = `${p.authors} (${p.year}). ${p.titleEn}. ${p.journal}. https://doi.org/${p.doi} (PMID: ${p.pmid})`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(cite).then(() => showToast('已复制标准文献引用 ✓')).catch(() => showToast('复制失败，请手动选中复制'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = cite;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('已复制标准文献引用 ✓');
  }
}

function renderLiteratureList() {
  const wrap = document.getElementById('litList');
  const stat = document.getElementById('litCountStat');
  if (!wrap) return;

  const list = LITERATURE_PAPERS.filter(p => {
    if (litActiveCat !== 'all' && p.cat !== litActiveCat) return false;
    if (!litQuery) return true;
    const hay = `${p.titleZh} ${p.titleEn} ${p.authors} ${p.journal} ${p.year} ${p.pmid} ${p.doi} ${p.finding} ${p.takeaway} ${p.tier}`.toLowerCase();
    return hay.includes(litQuery);
  });

  if (stat) stat.textContent = `共 ${list.length} / ${LITERATURE_PAPERS.length} 篇 PubMed 核验文献`;

  if (!list.length) {
    wrap.innerHTML = '<div class="callout"><p style="margin:0">没有找到匹配的文献，试试换个关键词（如「偏头痛」「PRT」「睡眠」「CBT」「Lancet」）。</p></div>';
    return;
  }

  wrap.innerHTML = list.map(p => `
    <article class="lit-card" id="lit-card-${p.id}">
      <div class="lit-card-top">
        <span class="lit-tier ${p.tierClass}">${p.tier}</span>
        <span class="lit-journal">${escapeHtml(p.journal)} · ${p.year}</span>
        <span class="lit-pmid">PMID: ${p.pmid}</span>
      </div>
      <h3 class="lit-title-zh">${escapeHtml(p.titleZh)}</h3>
      <div class="lit-title-en">${escapeHtml(p.titleEn)}</div>
      <div class="lit-authors">${escapeHtml(p.authors)}</div>
      <div class="lit-sample"><b>研究概况：</b>${escapeHtml(p.sample)}</div>
      <p class="lit-finding"><b>核心发现：</b>${escapeHtml(p.finding)}</p>
      <div class="lit-takeaway">
        <b>给病友的启示：</b>${escapeHtml(p.takeaway)}
      </div>
      <div class="lit-actions">
        <a class="lit-ext-btn" href="https://pubmed.ncbi.nlm.nih.gov/${p.pmid}/" target="_blank" rel="noopener noreferrer">PubMed 原文摘要 ↗</a>
        <a class="lit-ext-btn" href="https://doi.org/${p.doi}" target="_blank" rel="noopener noreferrer">DOI ↗</a>
        <button type="button" class="lit-ext-btn" onclick="copyLitCitation('${p.id}')">复制引用</button>
        ${p.relatedArticle ? `<a class="lit-rel-link" href="#" data-page="article" data-id="${p.relatedArticle}">配套阅读《${p.relatedArticle}》→</a>` : ''}
      </div>
    </article>
  `).join('');
}
