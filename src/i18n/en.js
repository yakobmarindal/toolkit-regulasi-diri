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
  ui: {
    skipToMain: 'Skip to main content',
    primaryNavLabel: 'Primary panel navigation',
    languageSwitcher: {
      groupLabel: 'Interface language selection',
      idLabel: 'Switch to Indonesian',
      enLabel: 'Switch to English',
    },
    share: {
      headerActionsLabel: 'Language and share controls',
      buttonLabel: 'Share',
      panelTitle: 'Share this toolkit',
      panelDescription:
        'Share an educational invitation message and public link with colleagues or learners preparing for a performance situation.',
      previewLabel: 'Invitation message preview',
      privacyNote: 'Your private session notes are not included.',
      copyBtn: 'Copy Invite & Link',
      copySuccess: 'Copied! Ready to paste into WhatsApp or another messaging app.',
      copyManualFallback: 'Automatic copying is unavailable. Copy the message from the preview.',
      nativeShareBtn: 'Share via Device',
      nativeShareSuccess: 'Device share sheet completed.',
      nativeShareError:
        'Sharing via device apps could not be completed. Use the copy button or copy manually from the preview.',
      closeBtn: 'Close',
    },
    externalLinkSrOnly: '(opens in a new tab)',
    privacyFooterNote: '100% client-side · Zero tracking · No persistent storage',
    panels: {
      pmr: 'PMR & Breathing',
      stopSwap: 'Stop & Swap',
      sessionSheet: 'Session Sheet',
      references: 'References & Ethics',
    },
    pmr: {
      modeGroupLabel: 'PMR and breathing practice modes',
      controlsLabel: 'Session controls',
      startBtn: 'Start',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      nextBtn: 'Next Step',
      skipBtn: 'Skip',
      resetBtn: 'Reset',
      audioToggleLabel: 'Local Audio Cue',
      audioStatusOn: 'On (local)',
      audioStatusOff: 'Off (default)',
      audioUnsupported: 'Local audio is unsupported in this browser',
      audioErrorPrefix: 'Audio unavailable',
      activeModeLabel: 'Active mode',
      activeStepLabel: 'Active step',
      stepCounter: 'Step {current} of {total}',
      muscleGroupLabel: 'Muscle group',
      breathingCycleLabel: 'Breathing cycle {cycle}',
      phaseLabel: 'Phase',
      stepRemainingLabel: 'Step time remaining',
      totalElapsedLabel: 'Total elapsed time',
      completedMessage: 'All practice steps are complete. You may reset or carry this technique into your Session Sheet.',
      useInSessionBtn: 'Use This Technique in Session Sheet',
      techniqueSyncedAnnouncement: '{mode} technique selected for the Session Sheet.',
      safetyHeading: 'Practice Comfort & Ethical Notes',
      voluntaryNote: 'This practice is educational and voluntary. You can pause, skip any step, or stop at any time if anything feels uncomfortable.',
    },
    stopSwap: {
      categoryGroupLabel: 'Pre-performance situation category filter',
      deckNavLabel: 'Card deck navigation',
      prevCardBtn: 'Previous Card',
      nextCardBtn: 'Next Card',
      cardCounter: 'Card {current} of {total}',
      stageGroupLabel: 'Stop, Identify, Swap, Apply cycle stages',
      prevStageBtn: 'Previous Stage',
      nextStageBtn: 'Next Stage',
      selectCardBtn: 'Select for Session Sheet',
      deselectCardBtn: 'Remove Selection',
      selectedBadge: 'Selected for Session Sheet',
      selectedSummary: '{count} card(s) selected for the Performance phase on the Session Sheet.',
      openSessionBtn: 'Open Session Sheet',
    },
    sessionSheet: {
      intro: 'Record preparation before the activity, monitoring during performance, and reflection afterward. Everything stays in current session memory only.',
      phaseNavLabel: 'Zimmerman three-phase outline',
      forethoughtHint: 'All fields are optional and remain under your own control.',
      performanceHint: 'Connect the relaxation technique and anchor cards used during performance.',
      selfReflectionHint: 'Focus on factual review and controllable adjustments for next time.',
      selectedTechniqueLabel: 'Selected PMR or breathing technique',
      goToPmrBtn: 'Choose in PMR & Breathing',
      clearTechniqueBtn: 'Clear Technique',
      selectedCardsLabel: 'Selected Stop & Swap cards',
      goToStopSwapBtn: 'Choose in Stop & Swap',
      removeCardBtn: 'Remove',
      previewHeading: 'Print-Ready Summary Preview',
      printBtn: 'Print / Save PDF (A4)',
      printHint: 'Opens the browser print dialog (formatted for 1–2 A4 portrait pages).',
      resetBtn: 'Clear Session Sheet',
      printReferencesHeading: 'Related Scientific References (APA 7)',
      printNoTechnique: 'No PMR or breathing technique selected.',
      printNoCards: 'No Stop & Swap card selected.',
    },
    references: {
      heading: 'Scientific References & Ethical Boundaries',
      intro: 'Educational concepts in this toolkit draw on verified academic literature mapped to each module.',
      ethicsHeading: 'Non-Clinical Educational Scope',
      voluntaryPoint: 'All modules are self-guided, educational, and strictly voluntary.',
      stopAnytimePoint: 'You may pause, skip steps, or stop practicing at any moment.',
      notDiagnosisPoint: 'This application is not a psychological diagnostic or clinical screening tool.',
      notTherapyPoint: 'This application is not therapy, psychotherapy, or a substitute for professional care.',
      bibliographyHeading: 'APA 7th Edition Reference List',
      moduleFilterLabel: 'Filter references by module',
      allModulesLabel: 'All Modules',
      doiLinkLabel: 'DOI Link',
      noDoiLabel: 'Source book without DOI',
      mappedModulesLabel: 'Mapped modules',
    },
  },
});
