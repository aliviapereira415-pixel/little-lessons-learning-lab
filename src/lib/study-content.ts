export type LessonSize = "short" | "medium" | "long";

export type FocusMode = {
  id: "quick" | "classic";
  label: string;
  focusSeconds: number;
  breakSeconds: number;
};

export type StudyQuestion = {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type LessonPart = {
  title: string;
  body: string;
  question: StudyQuestion;
};

export type Flashcard = {
  front: string;
  back: string;
};

export type StudyPack = {
  title: string;
  parts: LessonPart[];
  quiz: StudyQuestion[];
  flashcards: Flashcard[];
};

export const LESSON_PART_LIMITS: Record<LessonSize, number> = {
  short: 2,
  medium: 4,
  long: 6,
};

export const FOCUS_MODES = [
  { id: "quick", label: "Quick focus", focusSeconds: 15 * 60, breakSeconds: 3 * 60 },
  { id: "classic", label: "Classic focus", focusSeconds: 25 * 60, breakSeconds: 5 * 60 },
] as const satisfies readonly FocusMode[];

export const VOLCANO_STARTER_NOTES =
  "Magma is hot, melted rock deep inside Earth.\nPressure from gases can push magma upward through cracks in Earth's crust.\nWhen magma reaches Earth's surface, it is called lava.\nA volcanic eruption can release lava, ash, and gases.\nVolcanic ash is made of tiny pieces of rock and volcanic glass.\nAs lava cools and hardens, it forms new rock and can build up a volcano.";

export const VOLCANO_FACTS = [
  "Magma is hot, melted rock deep inside Earth.",
  "Pressure from gases can push magma upward through cracks in Earth's crust.",
  "When magma reaches Earth's surface, it is called lava.",
  "A volcanic eruption can release lava, ash, and gases.",
  "Volcanic ash is made of tiny pieces of rock and volcanic glass.",
  "As lava cools and hardens, it forms new rock and can build up a volcano.",
] as const;

export const FOCUS_MODE_DEFAULT = FOCUS_MODES[0];

const VOLCANO_QUIZ: StudyQuestion[] = [
  {
    prompt: "What is magma?",
    options: [
      "Hot, melted rock deep inside Earth",
      "Tiny pieces of volcanic glass",
      "A cloud of cool water",
    ],
    correctIndex: 0,
    explanation: "Magma is melted rock below Earth's surface. When it comes out, we call it lava.",
  },
  {
    prompt: "What can pressure from gases do underground?",
    options: [
      "Push magma upward through cracks",
      "Turn magma into snow",
      "Make all volcanoes disappear",
    ],
    correctIndex: 0,
    explanation: "Gas pressure can help push magma up through openings in Earth's crust.",
  },
  {
    prompt: "What do we call magma after it reaches Earth's surface?",
    options: ["Lava", "Ash", "Crust"],
    correctIndex: 0,
    explanation: "Magma is called lava once it reaches the surface.",
  },
  {
    prompt: "What is volcanic ash made of?",
    options: [
      "Tiny pieces of rock and volcanic glass",
      "Soft feathers and leaves",
      "Only water droplets",
    ],
    correctIndex: 0,
    explanation: "Volcanic ash is made of tiny rock and glass pieces—not the soft ash from a fireplace.",
  },
  {
    prompt: "How can lava help build a volcano?",
    options: [
      "It cools, hardens, and adds new rock",
      "It turns into gas forever",
      "It melts the whole Earth",
    ],
    correctIndex: 0,
    explanation: "Each cooled layer of lava can leave new rock behind and build the volcano higher.",
  },
];

const VOLCANO_FLASHCARDS: Flashcard[] = [
  { front: "What is magma?", back: "Hot, melted rock deep inside Earth." },
  { front: "What can gas pressure do?", back: "It can push magma up through cracks in Earth's crust." },
  { front: "When is magma called lava?", back: "When it reaches Earth's surface." },
  { front: "What can an eruption release?", back: "Lava, ash, and gases." },
  { front: "What is volcanic ash made of?", back: "Tiny pieces of rock and volcanic glass." },
  { front: "What happens when lava cools?", back: "It hardens into new rock and can help build a volcano." },
];

function sentenceList(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.replace(/^[\s•*-]+/, "").trim())
    .filter((sentence) => sentence.length > 0);
}

function optionsForFact(fact: string, facts: string[], index: number): string[] {
  const distractors = facts.filter((item) => item !== fact).slice(0, 2);
  while (distractors.length < 2) {
    distractors.push("Look for another clue in your notes.");
  }
  const options = [fact, ...distractors];
  const answerPosition = index % options.length;
  const [correct] = options.splice(0, 1);
  options.splice(answerPosition, 0, correct ?? fact);
  return options;
}

function createNotesPack(facts: string[], size: LessonSize, title: string): StudyPack {
  const limit = LESSON_PART_LIMITS[size];
  const partCount = Math.min(limit, facts.length);
  const groupSize = Math.ceil(facts.length / partCount);
  const groupedFacts = Array.from({ length: partCount }, (_, index) =>
    facts.slice(index * groupSize, (index + 1) * groupSize),
  );

  const quiz = facts.slice(0, Math.min(5, facts.length)).map((fact, index) => {
    const options = optionsForFact(fact, facts, index);
    return {
      prompt: "Which sentence matches your notes?",
      options,
      correctIndex: options.indexOf(fact),
      explanation: "That detail appears in your notes. Read it once more and see what it connects to.",
    };
  });

  const parts = groupedFacts.map((group, index) => {
    const body = group.join(" ");
    const questionOptions = optionsForFact(group[0] ?? body, facts, index);
    const correctAnswer = group[0] ?? body;
    return {
      title: `Key idea ${index + 1}`,
      body,
      question: {
        prompt: "Which sentence matches this part of your notes?",
        options: questionOptions,
        correctIndex: questionOptions.indexOf(correctAnswer),
        explanation: "You spotted a detail straight from your notes. Nice work!",
      },
    };
  });

  const flashcards = facts.slice(0, 8).map((fact, index) => ({
    front: index === 0 ? "What is one key idea from your notes?" : `Can you remember key idea ${index + 1}?`,
    back: fact,
  }));

  return { title, parts, quiz, flashcards };
}

function createTopicPack(topic: string, size: LessonSize): StudyPack {
  const cleanTopic = topic.trim().replace(/[.!?]+$/, "") || "your topic";
  const count = LESSON_PART_LIMITS[size];
  const skills = [
    {
      prompt: `What is a helpful first clue when learning about ${cleanTopic}?`,
      correct: "A clear definition from class",
      wrong: ["A random guess", "Skipping the examples"],
      explanation: "A definition gives you a strong starting point for a new subject.",
    },
    {
      prompt: "What can an example help you do?",
      correct: "Connect an idea to something you can picture",
      wrong: ["Forget the definition", "Avoid asking questions"],
      explanation: "Examples help make an idea easier to understand and remember.",
    },
    {
      prompt: "What is a good way to check if you understand a new idea?",
      correct: "Explain it in your own words",
      wrong: ["Copy it without reading", "Skip the tricky parts"],
      explanation: "Explaining an idea in your own words is a useful check for understanding.",
    },
    {
      prompt: "What should you do when a detail feels confusing?",
      correct: "Look for another example or ask a question",
      wrong: ["Give up right away", "Ignore every note"],
      explanation: "A second example or a question can help the tricky part click.",
    },
    {
      prompt: "How can you help a new idea stick?",
      correct: "Review it and try to remember it later",
      wrong: ["Read it once as fast as possible", "Hide your notes"],
      explanation: "A quick review later gives your brain another chance to remember the idea.",
    },
  ];
  const parts: LessonPart[] = Array.from({ length: count }, (_, index) => {
    const prompts = [
      `Start with the big question: what does ${cleanTopic} mean? Look for a clear definition in your class notes or book.`,
      `Find one example of ${cleanTopic}. A real example can help you picture the idea.`,
      `Notice the details about ${cleanTopic}. Which words or facts seem most important?`,
      `Connect one detail to another. How do the ideas about ${cleanTopic} fit together?`,
      `Try explaining ${cleanTopic} in your own words, without looking at your notes.`,
      `Give your brain a final check: what is one question you still have about ${cleanTopic}?`,
    ];
    const skill = skills[index % skills.length] ?? {
      prompt: `What is a helpful first clue when learning about ${cleanTopic}?`,
      correct: "A clear definition from class",
      wrong: ["A random guess", "Skipping the examples"],
      explanation: "A definition gives you a strong starting point for a new subject.",
    };
    return {
      title: ["Start with the big idea", "Find an example", "Spot the details", "Make a connection", "Say it your way", "One last thought"][index] ?? "One more idea",
      body: prompts[index] ?? prompts[0] ?? `Explore ${cleanTopic} one idea at a time.`,
      question: {
        prompt: skill.prompt,
        options: [skill.correct, ...skill.wrong],
        correctIndex: 0,
        explanation: skill.explanation,
      },
    };
  });
  const quiz = skills.map((skill) => ({
    prompt: skill.prompt,
    options: [skill.correct, ...skill.wrong],
    correctIndex: 0,
    explanation: skill.explanation,
  }));
  const flashcards = [
    { front: `What does ${cleanTopic} mean?`, back: `Use your class notes to explain ${cleanTopic} in your own words.` },
    { front: `Can you name an example of ${cleanTopic}?`, back: "Try to add an example from your lesson or textbook." },
    { front: `What is one important detail about ${cleanTopic}?`, back: "Check your notes for a detail that helps explain the big idea." },
    { front: `What question do you have about ${cleanTopic}?`, back: "A good question can point you toward your next discovery." },
  ];
  return { title: cleanTopic, parts, quiz, flashcards };
}

export function createStudyPack(input: string, size: LessonSize): StudyPack {
  const cleanInput = input.trim();
  if (cleanInput === VOLCANO_STARTER_NOTES) {
    const parts: LessonPart[] = VOLCANO_FACTS.slice(0, LESSON_PART_LIMITS[size]).map((fact, index) => {
      const question = VOLCANO_QUIZ[index % VOLCANO_QUIZ.length];
      return {
        title: ["Magma below ground", "A push from gas", "Magma becomes lava", "An eruption", "What is ash?", "Lava builds land"][index] ?? `Volcano idea ${index + 1}`,
        body: fact,
        question: {
          prompt: question?.prompt ?? "Which volcano fact did you just learn?",
          options: question?.options ?? [fact, "A cloud of snow", "A patch of grass"],
          correctIndex: question?.correctIndex ?? 0,
          explanation: question?.explanation ?? "Great job finding a fact from the lesson!",
        },
      };
    });
    return {
      title: "Volcanoes",
      parts,
      quiz: VOLCANO_QUIZ,
      flashcards: VOLCANO_FLASHCARDS,
    };
  }

  const lines = sentenceList(cleanInput);
  const isTopicOnly =
    lines.length <= 1 &&
    cleanInput.length <= 90 &&
    !/[.!?]/.test(cleanInput) &&
    cleanInput.split(/\s+/).length <= 9;

  if (isTopicOnly || lines.length === 0) {
    return createTopicPack(cleanInput, size);
  }

  const title = lines[0]?.split(/\s+/).slice(0, 5).join(" ").replace(/[.!?]$/, "") || "Your notes";
  return createNotesPack(lines, size, title);
}

export type HighlightSummary = {
  bullets: string[];
  highlightedSentences: string[];
  sentences: string[];
};

const IMPORTANT_TERMS = /\b(is|are|means|called|because|causes|forms|made of|helps|can|when|pressure|magma|lava|ash|earth|energy|water|plant|cell|force)\b/i;

export function summarizeHighlights(text: string): HighlightSummary {
  const sentences = sentenceList(text);
  const ranked = sentences
    .map((sentence, index) => ({
      sentence,
      index,
      score: Math.min(sentence.split(/\s+/).length, 24) + (IMPORTANT_TERMS.test(sentence) ? 5 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  const selected = ranked.slice(0, Math.min(5, sentences.length));
  const highlightedSentences = selected.map((item) => item.sentence);
  const bullets = selected.slice(0, 3).map(({ sentence }) => {
    const words = sentence.split(/\s+/);
    return words.length > 18 ? `${words.slice(0, 18).join(" ")}…` : sentence;
  });
  return { bullets, highlightedSentences, sentences };
}