export type ExamSection = {
  name: string;
  questions: string;
  detail?: string;
};

export type SyllabusGroup = {
  category: string;
  topics: string[];
};

export type TentativeDate = {
  label: string;
  window: string;
};

export type ExamInfo = {
  slug: string;
  shortName: string;
  // The name students search for, when it differs from the official short
  // name (MAH-CET is searched as "MBA CET"). Used in the exam page's heading
  // and metadata; shortName stays the compact label used elsewhere.
  seoName?: string;
  fullName: string;
  conductedBy: string;
  about: string;
  pattern: {
    mode: string;
    duration: string;
    totalQuestions: string;
    markingScheme: string;
    sections: ExamSection[];
  };
  syllabus: SyllabusGroup[];
  topColleges: string[];
  tentativeDates: TentativeDate[];
  // Set once the conducting body has announced this cycle's dates; the page
  // then shows them as announced dates instead of typical windows.
  datesAnnouncement?: string;
  // Undergraduate entrance exams are listed in their own group, apart from
  // the MBA/PGDM exams.
  level?: "undergraduate";
};

export const exams: ExamInfo[] = [
  {
    slug: "mah-cet",
    shortName: "MAH-CET",
    seoName: "MBA CET (MAH-CET)",
    fullName: "Maharashtra Common Entrance Test (MBA/MMS/PGDM/PGCM)",
    conductedBy: "State CET Cell, Maharashtra",
    about:
      "MAH-CET (MBA/MMS) is the state-level entrance test for admission to MBA/MMS programs at management institutes across Maharashtra, including the Jamnalal Bajaj Institute, Sydenham, and PUMBA. From 2027 the same test also covers PGDM and PGCM admissions, and it has been shortened to 150 questions in 120 minutes (down from 200 questions in 150 minutes). It's a computer-based test built around speed and accuracy across four sections, with no negative marking - which changes the risk calculus compared to national exams like CAT.",
    pattern: {
      mode: "Computer-based test (CBT), English only",
      duration: "120 minutes",
      totalQuestions: "150 MCQs (five options each)",
      markingScheme: "+1 per correct answer (150 marks in all), no negative marking",
      sections: [
        { name: "Logical Reasoning", questions: "60 questions", detail: "Largest section by weight" },
        { name: "Abstract Reasoning", questions: "10 questions" },
        { name: "Quantitative Aptitude", questions: "40 questions" },
        { name: "Verbal Ability / Reading Comprehension", questions: "40 questions" },
      ],
    },
    syllabus: [
      {
        category: "Logical & Abstract Reasoning",
        topics: [
          "Critical reasoning and assumptions",
          "Coding-decoding",
          "Blood relations and direction sense",
          "Seating arrangement and puzzles",
          "Series completion and pattern recognition",
          "Syllogisms and statement-conclusion",
        ],
      },
      {
        category: "Quantitative Aptitude",
        topics: [
          "Arithmetic (percentages, ratio, profit & loss, time-speed-distance)",
          "Algebra and equations",
          "Number systems",
          "Geometry and mensuration",
          "Data interpretation (tables, graphs, charts)",
          "Data sufficiency",
        ],
      },
      {
        category: "Verbal Ability & Reading Comprehension",
        topics: [
          "Reading comprehension passages",
          "Para jumbles and para completion",
          "Fill in the blanks and vocabulary",
          "Sentence correction and grammar",
          "Synonyms, antonyms, and analogies",
        ],
      },
    ],
    topColleges: [
      "Jamnalal Bajaj Institute of Management Studies (JBIMS), Mumbai",
      "Sydenham Institute of Management Studies (SIMSREE), Mumbai",
      "Department of Management Sciences (PUMBA), Pune",
      "K J Somaiya Institute of Management, Mumbai",
      "Welingkar Institute of Management (WeSchool), Mumbai",
      "N L Dalmia Institute of Management Studies, Mumbai",
      "Vishwakarma Institute of Management, Pune",
      "IES Management College and Research Centre, Mumbai",
      "SIES College of Management Studies, Mumbai",
      "Government College of Engineering, Amravati (Dept. of Management)",
    ],
    tentativeDates: [
      { label: "Exam day - attempt 1 (compulsory)", window: "28-30 January 2027" },
      { label: "Exam day - attempt 2 (optional)", window: "1-3 April 2027" },
      { label: "Which score counts", window: "If you take both attempts, the one with the higher percentile is used for admission" },
      { label: "Registration", window: "Dates not announced yet - watch cetcell.mahacet.org" },
    ],
    datesAnnouncement:
      "Announced by the State CET Cell, Maharashtra, in its press release of 16 November 2026. The CET Cell calls this schedule provisional, so check cetcell.mahacet.org for the final timetable.",
  },
  {
    slug: "cat",
    shortName: "CAT",
    fullName: "Common Admission Test",
    conductedBy: "Indian Institutes of Management (IIMs), on rotation",
    about:
      "CAT is India's most competitive MBA entrance exam, used for admission to the IIMs and accepted by hundreds of other B-schools. It tests data interpretation and logical reasoning as a standalone section, alongside quant and verbal, under strict sectional time limits - you can't borrow time from one section to finish another.",
    pattern: {
      mode: "Computer-based test (CBT), sectional timing enforced",
      duration: "120 minutes (40 minutes per section)",
      totalQuestions: "68 questions (MCQ + Type-In-The-Answer/TITA)",
      markingScheme: "+3 for correct, -1 for wrong MCQ answers, no negative marking on TITA",
      sections: [
        { name: "Verbal Ability & Reading Comprehension (VARC)", questions: "24 questions" },
        { name: "Data Interpretation & Logical Reasoning (DILR)", questions: "22 questions" },
        { name: "Quantitative Ability (QA)", questions: "22 questions" },
      ],
    },
    syllabus: [
      {
        category: "Verbal Ability & Reading Comprehension",
        topics: [
          "Long and short reading comprehension passages",
          "Para jumbles",
          "Para summary",
          "Odd sentence out",
          "Critical reasoning within passages",
        ],
      },
      {
        category: "Data Interpretation & Logical Reasoning",
        topics: [
          "Tables, bar/line/pie charts, caselets",
          "Set-based puzzles (arrangement, scheduling, grouping)",
          "Games and tournaments",
          "Network and route diagrams",
          "Data sufficiency-style reasoning",
        ],
      },
      {
        category: "Quantitative Ability",
        topics: [
          "Arithmetic (percentages, averages, ratio-proportion, time-work, TSD)",
          "Algebra (equations, inequalities, functions)",
          "Number systems",
          "Geometry and mensuration",
          "Permutation, combination & probability",
          "Logarithms, indices, and surds",
        ],
      },
    ],
    topColleges: [
      "IIM Ahmedabad",
      "IIM Bangalore",
      "IIM Calcutta",
      "IIM Lucknow",
      "IIM Kozhikode",
      "IIM Indore",
      "Faculty of Management Studies (FMS), Delhi",
      "SP Jain Institute of Management and Research (SPJIMR), Mumbai",
      "MDI Gurgaon",
      "IIM Shillong",
    ],
    tentativeDates: [
      { label: "Registration opens", window: "Early August" },
      { label: "Registration closes", window: "Mid-September" },
      { label: "Exam day", window: "Last Sunday of November" },
      { label: "Result", window: "Early January" },
    ],
  },
  {
    slug: "mat",
    shortName: "MAT",
    fullName: "Management Aptitude Test",
    conductedBy: "All India Management Association (AIMA)",
    about:
      "MAT is unique for running four times a year and offering both a paper-based and computer-based mode, making it a flexible option accepted by a wide range of B-schools. Since May 2024 it has used a shorter format: 150 questions in 120 minutes across five sections of 30 questions each.",
    pattern: {
      mode: "Paper-based (PBT) or computer-based (CBT) - candidate's choice, or both",
      duration: "120 minutes",
      totalQuestions: "150 questions",
      markingScheme: "+1 for correct, -0.25 for wrong answer",
      sections: [
        { name: "Language Comprehension", questions: "30 questions" },
        { name: "Intelligence & Critical Reasoning", questions: "30 questions" },
        { name: "Mathematical Skills", questions: "30 questions" },
        { name: "Data Analysis & Sufficiency", questions: "30 questions" },
        { name: "Economic & Business Environment", questions: "30 questions", detail: "General awareness of business and the economy" },
      ],
    },
    syllabus: [
      {
        category: "Language Comprehension",
        topics: ["Reading comprehension", "Grammar and vocabulary", "Verbal reasoning"],
      },
      {
        category: "Mathematical Skills",
        topics: ["Arithmetic, algebra, geometry", "Number systems", "Mensuration"],
      },
      {
        category: "Data Analysis & Sufficiency",
        topics: ["Tables, graphs, and charts", "Data sufficiency problems"],
      },
      {
        category: "Intelligence & Critical Reasoning",
        topics: ["Puzzles and arrangements", "Coding-decoding", "Critical reasoning", "Syllogisms"],
      },
      {
        category: "Economic & Business Environment",
        topics: ["Current affairs", "Business and economy news", "Static general knowledge"],
      },
    ],
    topColleges: [
      "Institute of Management Technology (IMT), Ghaziabad",
      "Xavier Institute of Management and Entrepreneurship (XIME)",
      "Jaipuria Institute of Management",
      "Balaji Institute of Modern Management (BIMM), Pune",
      "Alliance University, Bangalore",
      "ICFAI Business School (IBS)",
      "Amity Business School",
      "Fore School of Management, Delhi",
      "Loyola Institute of Business Administration (LIBA), Chennai",
      "Symbiosis Institute of Management Studies (SIMS), Pune",
    ],
    tentativeDates: [
      { label: "Test windows", window: "Runs 4 times a year - February, May, September, December" },
      { label: "Registration", window: "Closes ~1–2 weeks before each test window" },
      { label: "Result", window: "~2–3 weeks after each test window" },
    ],
  },
  {
    slug: "atma",
    shortName: "ATMA",
    fullName: "AIMS Test for Management Admissions",
    conductedBy: "Association of Indian Management Schools (AIMS)",
    about:
      "ATMA is a national-level exam conducted several times a year and accepted by a wide network of AIMS-member B-schools. It has six timed sections of 30 questions each - two each of analytical reasoning, verbal and quantitative skills - with 30 minutes per section, and rewards balanced, all-round preparation over depth in any one area.",
    pattern: {
      mode: "Computer-based test (CBT)",
      duration: "180 minutes (six sections of 30 minutes each)",
      totalQuestions: "180 questions",
      markingScheme: "+1 for correct, -0.25 for wrong answer",
      sections: [
        { name: "Analytical Reasoning Skills", questions: "60 questions", detail: "Two sections of 30 questions" },
        { name: "Verbal Skills", questions: "60 questions", detail: "Two sections of 30 questions" },
        { name: "Quantitative Skills", questions: "60 questions", detail: "Two sections of 30 questions" },
      ],
    },
    syllabus: [
      {
        category: "Analytical Reasoning Skills",
        topics: [
          "Puzzles and seating arrangements",
          "Coding-decoding",
          "Blood relations and direction sense",
          "Syllogisms and critical reasoning",
          "Series and pattern recognition",
        ],
      },
      {
        category: "Verbal Skills",
        topics: [
          "Reading comprehension",
          "Grammar and sentence correction",
          "Vocabulary (synonyms, antonyms, analogies)",
          "Para jumbles and fill in the blanks",
        ],
      },
      {
        category: "Quantitative Skills",
        topics: [
          "Arithmetic (percentages, ratio, profit & loss, time-speed-distance)",
          "Algebra and number systems",
          "Geometry and mensuration",
          "Data interpretation and data sufficiency",
        ],
      },
    ],
    topColleges: [
      "Great Lakes Institute of Management, Chennai",
      "Loyola Institute of Business Administration (LIBA), Chennai",
      "Xavier Institute of Management and Entrepreneurship (XIME)",
      "T A Pai Management Institute (TAPMI), Manipal",
      "Alliance University, Bangalore",
      "Christ University, Bangalore",
      "IFIM Business School, Bangalore",
      "Jaipuria Institute of Management",
      "Fore School of Management, Delhi",
      "K J Somaiya Institute of Management, Mumbai",
    ],
    tentativeDates: [
      { label: "Test windows", window: "Held several times a year (reported 2027 sessions: February, May, June and August) - dates are not confirmed, check atmaaims.com" },
      { label: "Registration", window: "Opens before each session - check atmaaims.com" },
      { label: "Result", window: "A few weeks after each session" },
    ],
  },
  {
    slug: "ug-bms-cet",
    level: "undergraduate",
    shortName: "UG BMS CET",
    fullName: "MAH BBA/BMS/BCA/BBM CET (Undergraduate)",
    conductedBy: "State CET Cell, Maharashtra",
    about:
      "UG BMS CET is the state-level entrance test for admission to undergraduate management programs - BMS, BBA, BCA, BBM, and similar - at colleges across Maharashtra, including NM College, Mithibai, and Jai Hind. It's a shorter test than the MBA-level MAH-CET: 100 questions in 120 minutes with no negative marking, and a heavier weight on English and reasoning than on general awareness and computers.",
    pattern: {
      mode: "Computer-based test (CBT)",
      duration: "120 minutes",
      totalQuestions: "100 MCQs",
      markingScheme: "+1 per correct answer (100 marks in all), no negative marking",
      sections: [
        { name: "English Language", questions: "30 questions", detail: "Joint largest section, with Reasoning" },
        { name: "Reasoning (Verbal & Arithmetic)", questions: "30 questions" },
        { name: "General Knowledge & Awareness", questions: "20 questions" },
        { name: "Computer Basics", questions: "20 questions" },
      ],
    },
    syllabus: [
      {
        category: "English Language",
        topics: [
          "Reading comprehension passages",
          "Sentence completion and correction",
          "Grammar and vocabulary",
          "Word usage",
        ],
      },
      {
        category: "Reasoning (Verbal & Arithmetic)",
        topics: [
          "Logical and analytical reasoning",
          "Puzzles and arrangements",
          "Arithmetic-based reasoning and data interpretation",
          "Quick problem-solving under time pressure",
        ],
      },
      {
        category: "General Knowledge & Awareness",
        topics: [
          "Current affairs (national & international)",
          "Static general knowledge",
          "Business and economy news",
        ],
      },
      {
        category: "Computer Basics",
        topics: [
          "Fundamentals of computers and operating systems",
          "MS Office basics",
          "Internet and basic networking concepts",
        ],
      },
    ],
    topColleges: [
      "NM College (Narsee Monjee), Mumbai",
      "Mithibai College, Mumbai",
      "Jai Hind College, Mumbai",
      "R A Podar College of Commerce & Economics, Mumbai",
      "Wilson College, Mumbai",
      "P G Sanghvi (Hinduja) College of Commerce, Mumbai",
      "Vaze College, Mumbai",
      "Sydenham College of Commerce & Economics, Mumbai",
      "K J Somaiya College of Arts & Commerce, Mumbai",
      "VES College of Arts, Science and Commerce, Mumbai",
    ],
    tentativeDates: [
      { label: "Exam day - attempt 1 (compulsory)", window: "28-30 April 2027" },
      { label: "Exam day - attempt 2 (optional)", window: "27-28 May 2027" },
      { label: "Which score counts", window: "If you take both attempts, the one with the higher percentile is used for admission" },
      { label: "Registration", window: "Dates not announced yet - watch cetcell.mahacet.org" },
    ],
    datesAnnouncement:
      "Announced by the State CET Cell, Maharashtra, in its press release of 16 November 2026 (common dates for the BBA/BMS/BCA/BBM/BHMCT CET). The CET Cell calls this schedule provisional, so check cetcell.mahacet.org for the final timetable.",
  },
];

// The name to show in headings and metadata: what students actually search for.
export function examDisplayName(exam: ExamInfo) {
  return exam.seoName ?? exam.shortName;
}

// MBA/PGDM exams first, then the undergraduate group, as the site lists them.
export const postgraduateExams = exams.filter((exam) => exam.level !== "undergraduate");
export const undergraduateExams = exams.filter((exam) => exam.level === "undergraduate");
