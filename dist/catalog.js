// Keep IDs stable. Bookmarks and saved clubs use them.
const clubs = [
  ...schoolDirectory,
  {
    id: "jazz-band",
    name: "Jazz Band",
    category: "Arts",
    description: "Jazz ensemble",
    question: "Which instruments have openings this term?",
    keywords: "jazz music instruments band improvisation",
    source: "https://www.wlsash.org.cn/campus-life/cca",
    checked: "2026-11-23",
  },
  {
    id: "drama-troupe",
    name: "Drama Troupe",
    category: "Arts",
    description: "Theatre ensemble",
    question: "Can students get involved backstage as well as on stage?",
    keywords: "theatre theater acting stage backstage drama",
    source: "https://www.wlsash.org.cn/campus-life/cca",
    checked: "2026-11-23",
  },
  {
    id: "chinese-folk-orchestra",
    name: "Chinese Folk Orchestra",
    category: "Arts",
    description: "Traditional Chinese music",
    question: "Which instruments should a new player bring?",
    keywords: "folk chinese traditional instruments music orchestra",
    source: "https://www.wlsash.org.cn/campus-life/cca",
    checked: "2026-11-23",
  },
  {
    id: "symphony-orchestra",
    name: "Symphony Orchestra",
    category: "Arts",
    description: "Orchestral music",
    question: "Which sections are taking new players?",
    keywords: "classical orchestra symphony instruments strings music",
    source: "https://www.wlsash.org.cn/campus-life/cca",
    checked: "2026-11-23",
  },
  {
    id: "science-explorers",
    name: "Science Explorers",
    category: "STEM",
    description:
      "Run a paper bridge test and compare which folds hold the most weight.",
    activities: [
      "Give each team the same sheet of paper",
      "Load each bridge with coins until it bends",
      "Sketch one change and test it again",
    ],
    goodFor: "A first meeting needs paper, coins and two stacks of books.",
  },
  {
    id: "creative-studio",
    name: "Creative Studio",
    category: "Arts",
    description:
      "Pick a corner of campus and make a one-page zine about what you notice.",
    activities: [
      "Draw or photograph three details",
      "Fold a sheet of paper into a booklet",
      "Swap zines and talk through one page",
    ],
    goodFor: "A phone camera or pencil is enough to join in.",
  },
  {
    id: "community-action",
    name: "Community Action",
    category: "Service",
    description:
      "Design a book swap for students with textbooks they no longer use.",
    activities: [
      "Ask classmates which books they need",
      "Sketch a sorting system for the table",
      "Try the swap with one class first",
    ],
    goodFor:
      "A small group can test the idea before asking the school about a larger swap.",
  },
  {
    id: "debate-dialogue",
    name: "Debate & Dialogue",
    category: "Ideas",
    description:
      "Take a school question and argue both sides before choosing a position.",
    activities: [
      "Choose a question, such as whether homework needs deadlines",
      "Give each side a minute to make its case",
      "Switch sides and try the other argument",
    ],
    goodFor:
      "Pairs work well for a first meeting. One person speaks while the other keeps time.",
  },
  {
    id: "coding-circle",
    name: "Coding Circle",
    category: "STEM",
    description:
      "Build a lunch picker that suggests a dish when someone presses a button.",
    activities: [
      "Agree on five dishes for the list",
      "Make a button choose one at random",
      "Trade screens and try a classmate’s version",
    ],
    goodFor:
      "Someone can sketch the screen while someone else writes the code.",
  },
  {
    id: "music-collective",
    name: "Music Collective",
    category: "Arts",
    description:
      "Choose a short tune and arrange it for whichever instruments people bring.",
    activities: [
      "Play or hum the melody once",
      "Find a rhythm everyone can keep",
      "Try a second version with a different lead",
    ],
    goodFor: "Singing or keeping time is enough to take part.",
  },
];

// Short profile copy edited from the September directory. The CSV retains the original wording.
const profileSummaries = {
  "cca-10":
    "FruitSip Lab works on recipes for fruit tea and milk tea. The club also plans to make drinks for campus events, learn about the drinks industry and take part in community service.",
  "cca-20":
    "NutriTrace starts with traditional Chinese foods and asks how their ingredients affect the body.",
  "cca-21":
    "Members study how technology affects society. They use workshops, fieldwork and independent research to write reports and explain their findings to a wider audience.",
  "cca-40":
    "Sleep, memory, procrastination and habits are the club’s starting points. Members discuss these questions and try small experiments.",
  "cca-42":
    "Members bring in ideas from fashion, makeup, film and photography and share what catches their eye.",
  "cca-53":
    "Plant scents, handmade products and campus ecology are the subjects here. Members draw on chemistry, biology and design to explore how scents and sustainable practices could fit into campus life.",
  "cca-72":
    "Members give talks and swap resources on maths beyond the exam syllabus, including its connections to data science, game theory and philosophy.",
};
