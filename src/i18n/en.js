function deepFreeze(target) {
  if (target && typeof target === 'object' && !Object.isFrozen(target)) {
    Object.freeze(target);
    for (const value of Object.values(target)) {
      deepFreeze(value);
    }
  }
  return target;
}

export const en = deepFreeze({
  product: {
    name: 'Interactive Self-Regulation & Pre-Performance Calm Toolkit',
    shortName: 'Self-Regulation Toolkit',
    tagline: 'Client-side educational guidance for physical settling, balanced self-talk, and pre-performance reflection.',
  },
  ethics: {
    heading: 'Non-Clinical Ethical Boundaries',
    disclaimer:
      'This toolkit is for educational, non-clinical self-regulation practice. It is not a diagnostic tool, therapy, psychotherapy, or a substitute for professional care.',
    physicalSafety:
      'Respect bodily comfort: avoid tensing any painful, injured, or cramping muscles, and pause or skip a step if you feel lightheaded.',
    printFooterNote:
      'Personal educational self-reflection record — not a clinical diagnosis or psychometric evaluation.',
  },
  modules: {
    pmr: {
      label: 'Module 1 — Progressive Muscle Relaxation (PMR) & Breathing Pace Guide',
      shortLabel: 'PMR & Breathing Pace',
      description:
        'Step-by-step muscle tension-release and slow breathing guide with optional local audio cues (off by default).',
    },
    stopSwap: {
      label: 'Module 2 — Stop & Swap Card Deck',
      shortLabel: 'Stop & Swap',
      description:
        'Structured card deck for noticing pre-performance self-talk patterns and selecting realistic, action-oriented alternatives.',
    },
    sessionSheet: {
      label: 'Module 3 — Three-Phase Self-Regulation Session Sheet',
      shortLabel: 'Three-Phase Sheet',
      description:
        'Structured reflection sheet following Forethought, Performance, and Self-Reflection phases with a print-ready summary.',
    },
  },
  pmr: {
    modes: {
      pmr: 'Progressive Muscle Relaxation (PMR)',
      breathing: 'Slow Breathing Pace',
      combined: 'Combined PMR & Breathing Pace',
    },
    statuses: {
      idle: 'Ready to begin',
      running: 'In progress',
      paused: 'Paused',
      completed: 'Completed',
    },
    phases: {
      tense: 'Gently tense',
      release: 'Release and notice the settling sensation',
      inhale: 'Inhale slowly',
      hold: 'Brief comfortable pause',
      exhale: 'Exhale slowly',
    },
    designParameterNote:
      'Step durations and breathing intervals are initial design parameters for practice comfort, not clinical dosing or claims of optimal efficacy.',
    muscleGroups: {
      handsForearms: {
        name: 'Hands and forearms',
        tenseInstruction: 'Gently close both hands into light fists without pressing your nails, noticing mild tension in the forearms.',
        releaseInstruction: 'Slowly open your fingers and let both hands and forearms rest loosely.',
      },
      shouldersNeck: {
        name: 'Shoulders and upper neck',
        tenseInstruction: 'Lift your shoulders gently toward your ears without holding your breath.',
        releaseInstruction: 'Lower your shoulders naturally and notice the upper neck softening.',
      },
      faceJaw: {
        name: 'Face and jaw',
        tenseInstruction: 'Lightly furrow your brow and press your lips together without clenching your teeth.',
        releaseInstruction: 'Soften your forehead and cheeks, letting your jaw hang slightly loose.',
      },
      upperBackChest: {
        name: 'Upper back and chest',
        tenseInstruction: 'Draw your shoulder blades gently back so your chest feels mildly open.',
        releaseInstruction: 'Return your shoulders to a neutral posture and let the upper back settle.',
      },
      abdomenLowerBack: {
        name: 'Abdomen and lower back',
        tenseInstruction: 'Lightly engage your abdominal muscles as if bracing gently.',
        releaseInstruction: 'Release your core muscles and allow your belly to move freely with your breath.',
      },
      legsFeet: {
        name: 'Upper legs and feet',
        tenseInstruction: 'Press your feet gently against the floor while lightly engaging your thighs and calves.',
        releaseInstruction: 'Relax your thighs, calves, and toes completely and notice the support beneath your feet.',
      },
    },
    breathingSteps: {
      inhale: {
        label: 'Inhale',
        instruction: 'Breathe in smoothly through your nose while keeping your shoulders relaxed.',
      },
      hold: {
        label: 'Gentle Pause',
        instruction: 'Pause very briefly if comfortable; skip this step if it feels strained.',
      },
      exhale: {
        label: 'Slow Exhale',
        instruction: 'Breathe out slowly and steadily while letting unnecessary tension drop.',
      },
    },
    audio: {
      disabledLabel: 'Audio off (default)',
      enabledLabel: 'Local audio active',
      unsupportedMessage: 'Web Audio API is unavailable in this browser or environment; visual and text guidance remains fully usable.',
      safetyNote: 'Audio cues are synthesized locally on your device only after explicit activation.',
    },
  },
  stopSwap: {
    stages: {
      stop: {
        label: 'Stop',
        description: 'Notice the emerging self-talk pattern without judging yourself.',
      },
      identify: {
        label: 'Identify',
        description: 'Recognize the performance context or cue triggering that thought pattern.',
      },
      swap: {
        label: 'Swap',
        description: 'Reframe into a realistic, balanced, and grounded alternative statement.',
      },
      apply: {
        label: 'Apply',
        description: 'Choose a concrete next-step action you can carry out right now.',
      },
    },
    categories: {
      all: 'All Situations',
      sports: 'Sports & Competition',
      'public-speaking': 'Public Speaking & Presentations',
      'exam-task': 'Exams & Focused Tasks',
      'general-performance': 'General Performance',
    },
    emptyFilterMessage: 'No cards match the selected category filter.',
    nonToxicNote:
      'Self-talk alternatives are realistic and process-oriented—never forced positivity or a guarantee of performance outcomes.',
  },
  sessionSheet: {
    title: 'Three-Phase Self-Regulation Session Sheet',
    phases: {
      forethought: {
        label: 'Phase 1: Forethought (Pre-Performance Preparation)',
        subtitle: 'Setting controllable process goals, analyzing the task context, and planning strategies.',
        fields: {
          target: 'Controllable process target for this activity',
          context: 'Performance context or anticipated situation',
          preparation: 'Physical, equipment, and initial focus preparation',
          strategy: 'Planned self-regulation strategy',
        },
      },
      performance: {
        label: 'Phase 2: Performance (In-Activity Monitoring)',
        subtitle: 'Monitoring cues, directing attention, applying chosen techniques, and noting responses.',
        fields: {
          selectedTechnique: 'Selected PMR or breathing pace technique',
          selectedCardIds: 'Selected Stop & Swap anchor cards',
          selfMonitoring: 'Self-monitoring notes (physical cues, thoughts, or focus)',
          activityResponse: 'Observed response and adjustments during activity',
        },
      },
      selfReflection: {
        label: 'Phase 3: Self-Reflection (Post-Activity Review)',
        subtitle: 'Reviewing the experience, identifying what helped, and planning practical adjustments.',
        fields: {
          reflectionNotes: 'Overall reflection on the experience',
          whatWentWell: 'What worked well to support calm and focus',
          toImprove: 'Areas to refine or adjust next time',
          nextActionPlan: 'Concrete action plan for the next session',
        },
      },
    },
    summary: {
      heading: 'Self-Regulation Session Summary',
      emptyFieldPlaceholder: '(Not filled)',
      selectedTechniqueNone: '(No PMR/breathing technique selected)',
      selectedCardsNone: '(No Stop & Swap card selected)',
      languageLabel: 'Summary language',
    },
  },
  validation: {
    invalidLanguage: 'Unrecognized language code; falling back safely to Indonesian (id).',
    invalidMode: 'Unrecognized practice mode.',
    invalidTickDelta: 'Time delta must be a finite number greater than or equal to zero.',
    invalidActionForStatus: 'This action is not valid in the current session status.',
    invalidCategory: 'Invalid Stop & Swap card category.',
    cardNotFound: 'No Stop & Swap card matches the provided ID.',
    invalidPhase: 'Unrecognized session sheet phase.',
    invalidField: 'Invalid session sheet field or input value.',
    emptyTextNotice: 'Input text is empty.',
  },
  creator: {
    name: 'Yakob Yenbiser Marindal',
    monogram: 'YM',
    attribution: 'Developed by Yakob Yenbiser Marindal',
    copyrightLicense: '© 2026 · MIT License',
    githubLabel: 'GitHub',
    githubUrl: 'https://github.com/yakobmarindal',
  },
});
