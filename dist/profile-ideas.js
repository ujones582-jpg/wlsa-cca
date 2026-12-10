// Proposed activities keyed by directory ID. Club descriptions come from directory.js.
const profileIdeas = {
  "cca-1": {
    english:
      "Pick a song or scene from a musical and try it with a small cast. Compare how blocking, vocal delivery and timing change the scene.",
    chinese:
      "选一首音乐剧歌曲或一段场景，由小组试演，比较走位、演唱方式和节奏怎样改变舞台效果。",
  },
  "cca-2": {
    english:
      "Take a short scene from script to stage. Try two versions with different movement and pacing, then discuss which works better for an audience.",
    chinese:
      "把一段短戏搬上舞台，尝试两种不同的走位和节奏，再讨论哪一种更能打动观众。",
  },
  "cca-3": {
    english:
      "Play a short game, then set up one turning point on the board and see what a different move would have changed.",
    chinese: "下一盘短棋，再摆出其中一个关键局面，看看换一种走法会怎样。",
  },
  "cca-4": {
    english:
      "Choose a short K-pop performance clip and break down the formation changes. Try a few counts together and compare interpretations.",
    chinese:
      "选一段 K-pop 舞台表演，拆解队形变化，一起练习几个八拍，再比较彼此的理解。",
  },
  "cca-5": {
    english:
      "Write a short verse over the same beat and try it at two speeds. Listen for how rhyme and pauses change the delivery.",
    chinese:
      "用同一段节拍写一小段词，以两种速度试唱，听听押韵和停顿怎样改变表达。",
  },
  "cca-6": {
    english:
      "Start with an everyday question, such as why some products become status symbols. Compare what prices, social networks and peer groups each explain.",
    chinese:
      "从身边的现象出发，比如为什么某些商品会成为身份象征，比较价格、社会关系和同伴群体各自能解释什么。",
  },
  "cca-7": {
    english:
      "Compare the wing shapes of two aircraft or build paper gliders and record how a single design change affects flight.",
    chinese:
      "比较两种飞机的机翼造型，或制作纸滑翔机，记录一处设计改动对飞行的影响。",
  },
  "cca-8": {
    summary: [
      "The Chinese Painting Club focuses on traditional Chinese brush and ink painting, including brushwork, ink tones and composition.",
      "中国画社以传统水墨画为主题，关注笔法、墨色和构图。",
    ],
    english:
      "Work from a small subject like bamboo or a branch. Try different ink concentrations and see where leaving the paper blank improves the composition.",
    chinese:
      "以竹子或枝条等小题材入手，试用不同浓淡的墨，观察哪些地方留白更能衬托构图。",
  },
  "cca-9": {
    english:
      "Compare a few characters in Wang Xizhi’s running script, then practise the transitions between strokes with a brush.",
    chinese: "选几个王羲之行书中的字对照临摹，练习笔画之间的起落与衔接。",
  },
  "cca-11": {
    english:
      "Choose a short route and try keeping an even pace. Compare how the route and pace feel across runs.",
    chinese: "选一条短路线练习匀速跑，比较几次跑步中的配速与体感。",
  },
  "cca-13": {
    english:
      "Start with a puzzle and compare two ways to solve it in code. Use a few test cases to see when one approach works better.",
    chinese:
      "从一道题开始，用代码比较两种解法，再用几组测试数据找出各自适合的情形。",
  },
  "cca-14": {
    english:
      "Bring one difficult topic from class, explain it to a partner and trade practice questions for the next revision session.",
    chinese:
      "带来一个课堂上难懂的知识点，向同伴讲解，再交换练习题供下次复习使用。",
  },
  "cca-16": {
    english:
      "Observe which animals use a campus green space, then compare how shelter, food and season might explain what you see.",
    chinese:
      "观察校园绿地里有哪些动物，再讨论遮蔽物、食物和季节怎样影响观察结果。",
  },
  "cca-17": {
    english:
      "Take one invention and trace the problem it addressed, the tools available at the time and what changed after people adopted it.",
    chinese:
      "选一项发明，追溯它要解决的问题、当时可用的工具，以及它被采用后带来的变化。",
  },
  "cca-19": {
    english:
      "Practise a short conversation in Korean, then use a scene or song lyric to see how word choice changes with context.",
    chinese:
      "练习一小段韩语对话，再借助影视片段或歌词，观察词语怎样随语境变化。",
  },
  "cca-22": {
    english:
      "Use the campus store as a starting point to explore how product choices, display and feedback shape what a shop offers.",
    chinese:
      "从校园商店出发，探讨选品、陈列和顾客反馈怎样影响一家店所售卖的商品。",
  },
  "cca-23": {
    english:
      "Compare the visual style of an early 3D game with a later one. Then make a small low-poly object to see the trade-offs firsthand.",
    chinese:
      "比较早期与后来的 3D 游戏画面，再动手制作一个低多边形模型，体会造型与细节之间的取舍。",
  },
  "cca-24": {
    english:
      "Learn a tabletop game, play a round and discuss the decision that mattered most. Try changing one rule to see what happens.",
    chinese:
      "学会一款桌游后玩一局，讨论哪个决定最关键，再改动一条规则看看结果有什么不同。",
  },
  "cca-25": {
    english:
      "Use short rallies to work on placement and consistency, then try putting both into practice in a set of points.",
    chinese: "通过短回合练习落点和稳定性，再打一组计分回合，把两项技巧用起来。",
  },
  "cca-26": {
    english:
      "Build or finish a small scale model and compare how paint, weathering and details change the impression of size.",
    chinese:
      "制作或完善一个小比例模型，比较涂装、旧化和细节怎样影响观者对尺寸的感受。",
  },
  "cca-27": {
    english:
      "Practise a serve and a soft shot near the net, then try using both in a doubles point.",
    chinese: "练习发球和网前轻击，再试着把两种打法用到双打的一分中。",
  },
  "cca-30": {
    english:
      "Prototype a robot for a simple course, then test its drive or sensors and record what changes after each adjustment.",
    chinese:
      "为一条简单赛道搭建机器人原型，测试驱动或传感器，记录每次调整后的变化。",
  },
  "cca-31": {
    english:
      "Pick a song, decide who covers each part and compare two arrangements in rehearsal.",
    chinese: "挑一首歌，商量各声部的分工，在排练中比较两种编曲。",
  },
  "cca-32": {
    english:
      "Give teams a fictional budget and a small business idea. Compare their cost assumptions and discuss what could make the plan work.",
    chinese:
      "给小组一个虚拟预算与创业题目，比较成本假设，讨论哪些条件能让方案成立。",
  },
  "cca-33": {
    english:
      "Read a mystery and mark when the writer first gives the reader enough evidence to solve it. Compare clues and red herrings.",
    chinese:
      "读一篇推理小说，标出作者最早给足破案线索的位置，再比较有用线索与误导信息。",
  },
  "cca-34": {
    english:
      "Practise a new stitch on a small swatch and compare how yarn or needle size changes the result.",
    chinese: "在小样上练习一种新针法，比较换线或换针号后织物会有什么变化。",
  },
  "cca-35": {
    english:
      "Solve an IOLC-style language puzzle by spotting patterns in an unfamiliar language and testing your rule on a new example.",
    chinese:
      "尝试一道 IOLC 风格的语言学题，从陌生语言中找规律，再用新例子检验自己的推断。",
  },
  "cca-36": {
    english:
      "Work out how to sort reusable uniforms by size and condition, then design a simple student-to-student exchange.",
    chinese:
      "讨论怎样按尺码和成色整理可再利用的校服，并设计一套便于学生交换的办法。",
  },
  "cca-37": {
    english:
      "Use supervised scenarios to discuss recognising an emergency, asking for help and explaining clearly what happened.",
    chinese:
      "在有指导的情景演练中，讨论如何识别紧急情况、寻求帮助，并清楚说明发生了什么。",
  },
  "cca-38": {
    english:
      "Plan an alumni conversation around questions current students want answered, such as choosing subjects or adjusting to life after graduation.",
    chinese:
      "围绕在校生真正关心的问题策划一次校友交流，例如怎样选课，或怎样适应毕业后的生活。",
  },
  "cca-39": {
    english:
      "Keep an observation record for a planted tank. Compare how light, plant placement and visible growth change the aquascape over time.",
    chinese:
      "给种植水箱做观察记录，比较光线、植物位置和生长情况怎样逐步改变水景。",
  },
  "cca-41": {
    english:
      "Use examples from perception or learning to discuss what a study can tell us about the brain and how it reached that conclusion.",
    chinese:
      "从感知或学习的例子出发，讨论一项研究能告诉我们哪些有关大脑的信息，以及它如何得出结论。",
  },
  "cca-43": {
    english:
      "Read an anonymised case or psychology paper and discuss what its evidence supports. Distinguish published findings from speculation about motives.",
    chinese:
      "阅读匿名案例或心理学论文，讨论证据能支持怎样的说法，并区分研究结论与对动机的推测。",
  },
  "cca-44": {
    english:
      "Prepare a short English debate, practise rebuttals and give feedback on how clearly each side uses its evidence.",
    chinese:
      "准备一场英语短辩论，练习反驳，并就双方如何清楚地使用证据给出反馈。",
  },
  "cca-45": {
    english:
      "Work through an AP Chemistry problem together and explain which concept justifies each step, using a classroom demonstration when appropriate.",
    chinese:
      "一起分析一道 AP 化学题，说明每一步依据的知识点，并在适合时结合课堂演示。",
  },
  "cca-46": {
    english:
      "Prototype a small AI-assisted project, test it on examples where it might fail and discuss how to check its output.",
    chinese:
      "制作一个小型 AI 应用原型，用可能出错的例子测试，再讨论如何核验输出。",
  },
  "cca-47": {
    english:
      "Try a short guided attention exercise and compare what helps you regain focus during a busy school day.",
    chinese:
      "尝试一段简短的注意力练习，交流在忙碌的上学日里哪些做法有助于重新集中注意力。",
  },
  "cca-48": {
    english:
      "Prepare a short debate in Chinese. Build an argument from sources, practise cross-examination and review whether your replies address the other side’s points.",
    chinese: "围绕一个辩题查资料、准备中文论证，练习质询与回应，并复盘攻防。",
  },
  "cca-49": {
    english:
      "Read a short piece before the seminar, bring one question and build the discussion around passages members can point to.",
    chinese:
      "研讨前读一篇短文，每人带一个问题，以能指明出处的段落为依据展开讨论。",
  },
  "cca-52": {
    english:
      "Cut the same footage into two short sequences and compare how timing, transitions and sound change the story.",
    chinese: "把同一段素材剪成两个短版本，比较节奏、转场和声音怎样改变叙事。",
  },
  "cca-54": {
    english:
      "Plan a DEBRA-related awareness activity using materials approved by the school and the charity. Decide what students should learn and how they can help.",
    chinese:
      "参考学校和慈善机构认可的资料，策划与 DEBRA 有关的宣传活动，明确希望同学了解什么、可以怎样参与。",
  },
  "cca-55": {
    english:
      "Find a campus story, interview people who were there and check dates and details before editing a short report.",
    chinese:
      "从校园找一个新闻选题，采访亲历者，核实日期和细节后编辑成一篇短报道。",
  },
  "cca-56": {
    english:
      "Play a GeoGuessr round and explain how signs, road markings and the landscape helped you narrow down the location.",
    chinese:
      "玩一轮 GeoGuessr，再解释如何利用文字标识、道路标线和地貌逐步缩小地点范围。",
  },
  "cca-58": {
    english:
      "Use a supervised classroom demonstration to explore a biochemistry question, then compare results and write down what the evidence shows.",
    chinese:
      "在教师指导下通过课堂演示研究一个生物化学问题，再比较结果，记录证据能说明什么。",
  },
  "cca-60": {
    english:
      "Pick a definition such as convergence and test it against a borderline example. Compare proofs and explain where each assumption matters.",
    chinese:
      "选取收敛等概念，用一个容易混淆的例子检验定义，比较证明并说明各项假设何时起作用。",
  },
  "cca-61": {
    english:
      "Choose a problem beyond the regular syllabus, then present two approaches and compare the insight each one gives.",
    chinese:
      "选一道超出常规课纲的数学题，展示两种解法，并比较它们分别揭示了什么。",
  },
  "cca-63": {
    english:
      "Represent a country in a mock UN committee, negotiate with other delegates and write a resolution that can win their support.",
    chinese:
      "在模拟联合国委员会中代表一个国家，与其他代表磋商，并起草能争取支持的决议。",
  },
  "cca-65": {
    english:
      "Plan a short piece of media from pitch to edit. Assign roles for writing, visual work and the final cut.",
    chinese: "从提案到剪辑策划一个短媒体作品，分配文案、视觉制作和后期工作。",
  },
  "cca-66": {
    english:
      "Read a play scene and try two ways of staging it. Discuss how each choice changes what the audience understands.",
    chinese:
      "读一段剧本并尝试两种舞台处理，讨论不同选择如何改变观众对场景的理解。",
  },
  "cca-67": {
    english:
      "Play a scripted mystery and compare notes afterward. Decide which clues were fair and which made it too easy or too hard.",
    chinese:
      "玩一场剧本杀并在结束后交换笔记，讨论哪些线索公平，哪些让推理变得太容易或太难。",
  },
  "cca-70": {
    english:
      "Compare two cycling routes by distance, terrain and stopping points. Discuss pacing and group ride etiquette.",
    chinese: "从距离、地形和停靠点比较两条骑行路线，讨论配速与集体骑行礼仪。",
  },
  "cca-73": {
    english:
      "Choose a theme related to women’s experiences and explore it through a short piece of writing, visual work or discussion.",
    chinese: "选一个与女性经验有关的主题，用短文、视觉作品或讨论呈现不同观点。",
  },
  "cca-74": {
    english:
      "Play small-sided basketball games and work on spacing, passing and making the next decision under pressure.",
    chinese:
      "通过小场篮球对抗练习空间站位、传球，以及受到防守压力时怎样做下一步决定。",
  },
  "cca-75": {
    english:
      "Compare two primary sources about the same event. Ask who made them, for whom, and how those answers affect what you can conclude.",
    chinese:
      "比较同一事件的两份一手史料，追问作者、读者与写作目的，并讨论这些信息怎样影响结论。",
  },
  "cca-76": {
    english:
      "Build a trading-card deck around one strategy, then play a test match and review which cards helped the plan work.",
    chinese:
      "围绕一种策略组一套集换式卡牌，打一局测试，再复盘哪些牌真正推动了计划。",
  },
  "cca-77": {
    english:
      "Keep a rally going, practise placing the ball on different parts of the table and try the new placement in a short match.",
    chinese: "练习连续对拉和不同落点的控制，再在一场短赛中试用新的落点。",
  },
  "cca-78": {
    english:
      "Pick a Formula 1 race and compare the teams’ pit-stop decisions against tyre wear, race position and safety-car timing.",
    chinese:
      "选一场 F1 比赛，结合轮胎磨损、赛道位置和安全车出现的时机，比较各队的进站决定。",
  },
  "cca-79": {
    english:
      "Choose a sports performance question, collect simple practice data and see whether the numbers match what players felt on court.",
    chinese:
      "选一个运动表现问题，记录简单的训练数据，再比较数据与队员在场上的实际感受。",
  },
  "cca-80": {
    english:
      "Pick a school issue students experience directly, gather different viewpoints and decide which conclusions the responses actually support.",
    chinese:
      "选一个学生亲身遇到的校园议题，收集不同看法，再判断这些回应能支持哪些结论。",
  },
  "cca-81": {
    english:
      "Find a small problem students run into, sketch a digital solution and let a few classmates try the prototype before revising it.",
    chinese:
      "找一个同学经常遇到的小问题，画出数字产品方案，请几位同学试用原型后再修改。",
  },
  "cca-83": {
    english:
      "Compare sources on cultural life in the Yuan dynasty and discuss how language, trade and travel connected communities.",
    chinese:
      "对照有关元代文化生活的材料，讨论语言、贸易和往来怎样连接不同群体。",
  },
  "cca-84": {
    english:
      "Record everyday sounds with permission and arrange them into a short sound piece. Play it back and discuss what the arrangement makes listeners notice.",
    chinese:
      "在获得许可后录下日常声音，编成一段短声音作品，回听并讨论编排让听众注意到了什么。",
  },
  "cca-87": {
    english:
      "Compare museum labels or archival sources on a military-history topic and discuss how different sources describe the same event.",
    chinese:
      "选一个军事史主题，对照博物馆说明与档案材料，讨论不同来源如何描述同一事件。",
  },
  "cca-88": {
    english:
      "Use a dataset to explore an economic question, then check whether the graph or model supports the first explanation you had in mind.",
    chinese:
      "用一组数据研究一个经济问题，再检查图表或模型是否真的支持最初的解释。",
  },
  "cca-89": {
    english:
      "Photograph one subject from several angles, then select and sequence a few frames to tell the story.",
    chinese: "从几个角度拍摄同一个主题，再通过选片与排序讲出一个完整的小故事。",
  },
  "cca-90": {
    english:
      "Develop a small portfolio around a topic and compare how captions, layout and platform choices change how your work is understood.",
    chinese:
      "围绕一个主题做小型作品集，比较配文、排版与平台选择如何改变读者对作品的理解。",
  },
  "cca-92": {
    english:
      "Play a simple strategic game, write down the payoffs and see how decisions change when players can communicate or repeat the game.",
    chinese:
      "玩一个简单的策略游戏，列出收益，观察允许交流或重复博弈后决策会怎样变化。",
  },
  "cca-93": {
    english:
      "Practise fielding, throwing and batting, then apply those skills in a short game situation.",
    chinese: "练习接球、传球与击球，再把这些技术用到简短的实战情境中。",
  },
  "cca-94": {
    english:
      "Choose a campus sustainability problem, measure it on a small scale and test whether a proposed change makes a difference.",
    chinese:
      "选一个校园可持续发展问题，做小规模记录与测量，再检验提出的改动是否有效。",
  },
  "cca-97": {
    english:
      "Trace a familiar product from materials to delivery. Compare what happens to cost and availability when one part of the chain is disrupted.",
    chinese:
      "追踪一种熟悉商品从原料到交付的流程，比较供应链某一环中断时成本和供应会怎样变化。",
  },
  "cca-98": {
    english:
      "Research a specific animal welfare issue and plan a school-approved project with practical steps students can take.",
    chinese:
      "调查一项具体的动物福利议题，再策划一个经学校认可、同学能够实际参与的项目。",
  },
  "cca-99": {
    english:
      "Learn a useful sewing technique by repairing or altering a piece of fabric. Compare finishes that suit different uses.",
    chinese:
      "通过修补或改造一块布料练习实用缝纫技巧，比较哪些收边方式适合不同用途。",
  },
  "cca-100": {
    english:
      "Choose an anime-inspired dance clip, break down a short sequence and practise the timing together.",
    chinese: "选一段动漫相关舞蹈，拆解一小段动作，一起练习节拍与配合。",
  },
  "cca-101": {
    english:
      "Run the same virtual circuit twice, then compare lap data and driving lines to see where time was gained or lost.",
    chinese:
      "在同一条虚拟赛道上跑两次，比较圈速数据与行车路线，找出时间节省或损失在哪些路段。",
  },
};
