/**
 * Interface text in English, Hindi and Tamil.
 *
 * Every Hindi and Tamil line here was written by Claude, not by a native
 * speaker, and none of it has been checked by one. docs/LANGUAGES.md records
 * that. A language with no line falls back to English rather than showing a
 * key, because English a learner can read beats a blank they cannot.
 */
export type UiLanguage = "en" | "hi" | "ta";

export const uiLanguages: readonly UiLanguage[] = ["en", "hi", "ta"];

export function isUiLanguage(id: string): id is UiLanguage {
  return (uiLanguages as readonly string[]).includes(id);
}

type Dictionary = Record<string, string>;

const en: Dictionary = {
  "nav.skills": "Skills",
  "nav.today": "Today",
  "nav.progress": "Progress",
  "nav.work": "Work with me",
  "nav.learnAnything": "Learn anything",
  "nav.results": "Results",

  "home.tagline": "It watches you work and helps you get it right.",
  "home.secondLine": "AI can do it for you. Koavo teaches you to do it yourself.",
  "home.buildPage": "Build a web page now",
  "home.helpWithWork": "Help me with my work",
  "home.getPaper": "Get a sheet of paper",
  "home.phoneNote": "One sheet of A4 and your camera. Ten minutes. No sign up.",
  "home.laptopNote": "Nothing to install, no sign up. On a phone, start with a sheet of paper instead.",
  "home.whichLanguage": "Which language should I speak?",
  "home.oneCoach": "One coach, whatever you are doing",
  "home.oneCoachBody":
    "The same engine checks a web page, a sheet of paper and a spreadsheet. What changes is how it sees your work.",
  "home.caught": "Caught:",
  "home.seeSkill": "See the skill",
  "home.startWithPage": "Start with a web page",
  "home.allSkills": "See all the skills",
  "home.willNotPass": "It will not pass a step it cannot confirm",

  "way.code": "Code",
  "way.camera": "Camera",
  "way.screen": "Screen",
  "way.voice": "Voice",

  "footer.cannotTouch":
    "Koavo watches and talks. It cannot click, type or change anything on your computer.",
  "footer.howItWorks": "How it works",
  "footer.privacy": "Privacy",
  "footer.terms": "Terms",
  "footer.contact": "Contact",
  "footer.signIn": "Sign in",

  "common.loading": "Loading",
  "common.start": "Start this skill",
  "common.steps": "steps",
  "common.minutes": "minutes",
  "common.notMeasured": "Not measured yet",
  "wake.slow": "Still waking the coach up. Lessons work already.",
  "hero.broken": "Our homepage is broken. Fix it.",
  "hero.filename": "index.html",
  "hero.editorLabel": "The broken line of HTML. Edit it to fix the page.",
  "hero.prompt": "One character is missing. Find it.",
  "hero.tapPrompt": "Tap the character that is missing:",
  "hero.fixedNote": "Fixed. A real test checked that, in your browser.",
  "hero.previewBroken": "The heading never closes, so the page below it is swallowed.",
  "hero.wellDone": "That is it. You just fixed a real bug.",
  "hero.skip": "Skip, show me the site",
  "hero.whatIsIt": "Koavo watches you work and tells you what to fix. Not a video. Not a quiz.",
  "coach.stepOf": "Step {n} of {total}",
  "coach.yourHtml": "Your HTML",
  "coach.yourPage": "Your page",
  "coach.stuck": "I am stuck",
  "coach.anotherHint": "Another hint",
  "coach.checkedCorrect": "Checked and correct.",
  "coach.soundOn": "Sound on",
  "coach.soundOff": "Sound off",
  "coach.builtIt": "You built a web page.",
  "coach.pageNote": "A live preview of the page you are writing.",
  "coach.rowsNote": "The rows the database sent back for the query you wrote.",
  "coach.outputNote": "What Python printed when it ran the code you wrote.",
  "coach.emptyPage": "Nothing on the page yet. What you write shows up here.",
  "coach.yourQuery": "Your query",
  "coach.yourRows": "The rows that came back",
  "coach.yourPython": "Your Python",
  "coach.yourOutput": "What it printed",
  "coach.runtimeLoading": "Starting up",
  "coach.noRows": "No rows came back yet. Write a query and it runs as you type.",
  "coach.nothingPrinted": "Nothing printed yet. What your code prints shows up here.",
  "coach.rowCount": "{n} rows",
  "coach.loadingPython":
    "Python is starting. It is about thirteen megabytes and it runs in your browser, so this happens once.",
  "coach.loadingSql": "The database is starting. It runs in your browser, so this happens once.",
  "lang.machineNote": "Machine translated, and not yet checked by a native speaker.",
  "hero.fixedHeadline": "You fixed it. That is Koavo.",
  "hero.liveCheck": "Checked in your browser, by a real test.",
  "promise.lesson": "A real lesson, not made up as it goes.",
  "promise.lessonSub": "Every check is written before you start.",
  "promise.notForYou": "It will not do it for you.",
  "promise.notForYouSub": "A hint, a bigger hint, then one small example.",
  "promise.cannotTell": "It says when it cannot tell.",
  "promise.cannotTellSub": "A step it cannot see is never a pass.",
  "promise.proves": "It proves you can do it.",
  "promise.provesSub": "The last task is from memory, with no help.",
  "boat.drag": "Drag the boat.",
  "boat.folds": "One fold for each way it watches you work.",
  "lang.handNote": "Hindi was machine translated and then rewritten by hand. No native speaker has checked it yet.",

  "lang.pick": "Language",
  "home.languageTruth":
    "Lessons are written in English and Hindi. Work with me answers you in all eleven.",

  "coach.home": "Home",
  "coach.leaveConfirm": "Leave this lesson? What you have typed will be lost.",
  "finish.home": "Back to home",
  "finish.another": "Try another skill",
  "finish.again": "Do it again",
  "finish.howMany": "{passed} of {total} steps checked by a real test. {unaided} with no help at all.",
  "finish.lastStep": "That is the last step.",
  "finish.byCamera": "{passed} of {total} steps checked by camera.",
  "finish.byScreen": "{passed} of {total} steps checked by looking at your screen.",

  "skills.title": "Skills",
  "skills.intro": "Pick one and start doing it. Koavo watches each step and tells you when it is wrong.",
  "skills.next": "Next",
  "skills.notWritten": "Not written yet.",
  "skills.aboutDashed": "About the dashed ones",
  "skills.aboutDashedOne":
    "The dashed cards are ideas. Nobody has written the steps yet, so there is nothing to start. We show them so you can see what is coming, and so a field with nothing in it yet does not quietly disappear and make this library look bigger than it is.",
  "skills.aboutDashedTwo":
    "A skill moves off the dashed list when it can be checked. Somebody writes the steps, then we test whether Koavo can really tell right work from wrong on each one. If it cannot, the skill stays an idea. The scores are on",
  "skills.resultsPage": "the results page",
  "skills.aboutDashedEnd": ", including the ones we are not happy with.",
  "skills.laptop": "Laptop",
  "skills.phoneOrLaptop": "Phone or laptop",
  "skills.steps": "Steps",
  "skills.time": "Time",
  "skills.where": "Where",
  "skills.about": "about {n} minutes",
  "skills.stepCount": "{n} steps",

  "skill.whyBeta": "Why this is beta.",
  "skill.whatYouCanDo": "What you will be able to do",
  "skill.stepsAndChecks": "{steps}, {checks} checks",
  "skill.whatYouNeed": "What you need",
  "skill.theSteps": "The steps",
  "skill.howChecked": "How a step is checked",
  "skill.exact": "Exact, not an opinion.",
  "skill.exactBody":
    "Your page is run and tested in your own browser. Any correct way of writing it passes, and no model gets a vote.",
  "skill.measuredOn": "Measured on {n} labelled samples that the coach had never seen.",
  "skill.wrongPassed": "Marked right when wrong",
  "skill.rightPassed": "Right work passed",
  "skill.saidCannotTell": "Said it could not tell",
  "skill.allNumbers": "All the numbers, including the weak ones",
  "skill.notMeasured": "Not measured yet.",
  "skill.notMeasuredBody":
    "No labelled photos have been run for this skill, so there is no accuracy number to show. We would rather say that than put up a figure we made up.",
  "skill.backToAll": "Back to all skills",

  "source.code": "Real tests run on your code",
  "source.screen": "Koavo looks at the one window you share",
  "source.camera": "Koavo looks at your work through the camera",
  "source.voice": "Koavo writes down what you said and checks each point",
  "field.tech": "Tech",
  "field.work": "Work",
  "field.career": "Career",
  "field.practical": "Practical",
  "field.culture": "Culture",

  "lesson.sql-basics.title": "SQL basics",
  "lesson.sql-basics.can":
    "Ask a real database real questions: pick out rows, sort them, count them, group them and join two tables together.",
  "lesson.sql-basics.why": "Measured and proven. Every step is checked by running your query against a real database.",
  "lesson.sql-basics.need.0": "A laptop",
  "lesson.sql-basics.need.1": "Nothing to install",
  "lesson.python-basics.title": "Python basics",
  "lesson.python-basics.can":
    "Write real Python that prints, remembers things, makes a decision, repeats itself, keeps a list and wraps work up in a function.",
  "lesson.python-basics.why": "Measured and proven. Every step is checked by running your code through real Python.",
  "lesson.python-basics.need.0": "A laptop",
  "lesson.python-basics.need.1": "Nothing to install",
  "lesson.first-web-page.title": "Your first web page",
  "lesson.first-web-page.can":
    "Write a real web page about yourself, with a heading, a list, an image, a link and a layout that works on a phone.",
  "lesson.first-web-page.why":
    "Every step is checked by real tests on the real page, and the whole lesson is walked start to finish by an automated browser run.",
  "lesson.monthly-budget.title": "A monthly budget in Google Sheets",
  "lesson.monthly-budget.can":
    "Build a budget that adds itself up, shows what is left, and turns your costs into a chart.",
  "lesson.monthly-budget.why":
    "On 25 spreadsheet views we rendered and labelled ourselves, held back as a gate set, 3 of the 13 wrong ones were passed as right. That is 23 percent against a 5 percent bar. Every right sheet passed. A picture cannot show whether a cell holds a number or a formula.",
  "lesson.paper-boat.title": "Fold a paper boat",
  "lesson.paper-boat.can": "Fold a boat from one sheet of paper, from memory, in about two minutes.",
  "lesson.paper-boat.why":
    "The lesson runs end to end, but how well the camera reads a real fold has not been measured on labelled photos yet.",
  "lesson.tell-me-about-yourself.title": "Tell me about yourself",
  "lesson.tell-me-about-yourself.can":
    "Answer the first question in any interview in about two minutes, with a real example and a reason you want that job, without rambling.",
  "lesson.tell-me-about-yourself.why":
    "On 25 answers we wrote and labelled ourselves, held back as a gate set, 2 of the 15 wrong ones were passed as right. That is 13 percent against a 5 percent bar. Every right answer passed.",

  "lesson.first-web-page.need.0": "A laptop",
  "lesson.first-web-page.need.1": "Nothing to install",
  "lesson.monthly-budget.need.0": "A laptop",
  "lesson.monthly-budget.need.1": "A Google account",
  "lesson.monthly-budget.need.2": "Made up numbers, not your real ones",
  "lesson.paper-boat.need.0": "One A4 sheet of paper",
  "lesson.paper-boat.need.1": "A flat table",
  "lesson.paper-boat.need.2": "A phone with a camera",
  "lesson.tell-me-about-yourself.need.0": "A microphone, and somewhere you can talk out loud.",
  "lesson.tell-me-about-yourself.need.1": "A job you are aiming for, real or made up.",
  "lesson.tell-me-about-yourself.need.2":
    "Practise in your own language first if you like, then in English.",
  "skills.seeADraft": "See an AI draft",
  "learn.cameFromOutline":
    "This came from an outline on the skills page. Nothing has been written yet. Press the button to ask for a draft.",
  "next.git.title": "Git",
  "next.git.note": "Tests would run on a real repository",
  "next.tie.title": "Tie a tie",
  "next.tie.note": "The camera would watch your hands",
  "next.conversation.title": "A first conversation in a new language",
  "next.conversation.note": "Koavo would listen to you speak it",

  "today.title": "Today",
  "today.intro": "One thing to do. Nothing else.",
  "today.reading": "Reading your progress from this browser.",
  "today.yourGoal": "Your goal",
  "today.fromMemoryToday": "From memory today",
  "today.fromMemoryBody":
    "A new task, no help, and the coach stays silent. Finish this with nothing spoken and the skill is yours.",
  "today.aboutMinutes": "About {n} minutes",
  "today.showMe": "Show me what I can do",
  "today.startSession": "Start today's session",
  "today.nothingPlanned": "Nothing planned for today",
  "today.ranFromTo": "Your 30 days started on {from} and ran to {to}. Pick any skill whenever you like.",
  "today.browse": "Browse the skills",
  "today.fromYourWork": "From your own work",
  "today.fromYourWorkBody": "Picked out while Koavo was helping you with something real.",
  "today.added": "added {day}",
  "today.comingBack": "Coming back today",
  "today.comingBackBody":
    "Mistakes you made before. They come back after one day, then three, seven and fourteen, until they stop being mistakes.",
  "today.daysInARow": "Days in a row",
  "today.longest": "Longest",
  "today.missesLeft": "Days you can miss this week",
  "today.calendar": "Put it in your calendar",
  "today.calendarBody":
    "One repeating reminder, at a time you choose, for the whole 30 days. It goes into your own calendar. We send no email and we have no address to send one to.",
  "today.remindAt": "Remind me at",
  "today.downloadReminder": "Download the reminder",
  "today.differentPlan": "Start a different plan",
  "today.clearPlan": "Clear this plan and pick again",
  "today.keptAnyway": "Everything you have already proven is kept.",

  "progress.title": "Progress",
  "progress.intro": "What you have proven, how it was checked, and how much help you needed.",
  "progress.nothingYet": "Nothing here yet",
  "progress.nothingYetBody":
    "Finish a step and it shows up here, with how it was checked and how much help you needed.",
  "progress.pickASkill": "Pick a skill",
  "progress.stepsConfirmed": "Steps confirmed",
  "progress.stepsNotConfirmed": "Steps not confirmed",
  "progress.mistakesFixed": "Mistakes fixed",
  "progress.provenFromMemory": "Proven from memory",
  "progress.provenBody":
    "A new task, no help, and the coach stayed silent. This is not an official certificate and we never call it one. It is a record of what you did here, and how it was checked.",
  "progress.noneYet": "None yet. Practise a skill, then take the from memory task at the end.",
  "progress.owned": "Owned",
  "progress.confirmedBy": "{done} of {total} steps confirmed by {how}, on {day}, with no help.",
  "progress.evidence": "evidence",
  "progress.withHelp": "Finished with help",
  "progress.withHelpBody": "Done, but with hints along the way. Take the from memory task to own it.",
  "progress.withHelpLine": "{done} of {total} steps confirmed, {hints} hints used, on {day}.",
  "progress.tryFromMemory": "Try it from memory",
  "progress.mistakes": "Mistakes",
  "progress.mistakesBody":
    "A mistake is fixed once it has come back right after one day, three, seven and fourteen. Making it again sends it back to the start.",
  "progress.noneRecorded": "None recorded.",
  "progress.fixedCount": "Fixed, {n}",
  "progress.stillComing": "Still coming back, {n}",
  "progress.due": "due {day}",
  "progress.aboutUnconfirmed": "About the steps we could not confirm",
  "progress.aboutUnconfirmedBody":
    "{n} marked by you rather than checked, because no camera, screen or test could see the work. They are kept separate from confirmed steps on purpose, and they do not count towards owning a skill.",
  "progress.oneStepWas": "step was",
  "progress.stepsWere": "steps were",
  "progress.deleteEverything": "Delete everything",
  "progress.deleteBody":
    "This removes your progress from this browser. We hold no copy, so it cannot be undone.",
  "progress.deleteButton": "Delete my progress",

  "learn.title": "Learn anything",
  "learn.betaWhy": "A lesson written by a model and never tried on a real learner.",
  "learn.intro":
    "Name a skill in any field. Koavo works out how it could be checked, then writes the steps, the checks and the likely mistakes in the same format every reviewed lesson uses.",
  "learn.introTwo":
    "What comes back is a draft. It is marked as a draft and you cannot start it, because nobody has tested whether Koavo can actually see those steps. You can read it, and it shows what a lesson for your skill would look like.",
  "learn.refusedNote":
    "Some requests are refused. Koavo does not coach anything medical or legal, anything where being wrong could hurt you, or anything aimed at another person. Read",
  "learn.theTerms": "the terms",
  "learn.whatDoYouWant": "What do you want to learn?",
  "learn.placeholder": "Sharpen a kitchen knife",
  "learn.writing": "Writing it",
  "learn.writeMe": "Write me a lesson",
  "learn.working": "Working out how this could be checked, then writing the steps. This takes a few seconds.",
  "learn.willNotBuild": "I will not build this one",
  "learn.draftBadge": "New lesson, written by AI, not tested yet",
  "learn.howChecked": "How it would be checked",
  "learn.whatYouNeed": "What you would need",
  "learn.theSteps": "The steps it wrote",
  "learn.stepN": "Step {n}",
  "learn.wouldCheck": "What it would check",
  "learn.cannotStart": "Why you cannot start this yet",
  "learn.needsTests":
    "This is a code lesson, so it needs real tests before anyone runs it. A lesson that says your code is right without running it is worse than no lesson. The tests have to be written and a sample answer has to pass them first.",
  "learn.needsPhotos":
    "Nobody has checked whether Koavo can actually see these steps. A reviewed lesson is tested against labelled photos first, and only goes live if it passes. This one has no photos and no numbers, so starting it would mean trusting checks that have never been tried.",
  "learn.usedUp": "You have used today's free lessons.",
  "learn.paused": "Writing new lessons is paused for today. The lessons already here still work.",
  "learn.couldNot": "I could not write a lesson just now.",
  "learn.cannotBuild": "I cannot build a lesson for this.",
  "learn.lostConnection": "I have lost the connection, so I could not ask.",

  "how.title": "How it works",
  "how.plainWords": "In plain words",
  "how.plainOne":
    "You do the work. Koavo watches it, through whichever of your camera, screen, code or voice fits the skill. When a step is right it moves on by itself. When it is wrong it says what is wrong and how to fix it, out loud, in your language.",
  "how.plainTwo":
    "It will not pass a step it cannot confirm. If it cannot see your work well enough, it asks for a better angle. If it still cannot tell, it says so and lets you decide, and that step is written down as not confirmed rather than passed.",
  "how.plainThree":
    "In a lesson it never does the work for you. You get a question that makes you think, then where to look, then the fix in writing, then a small example that is not the answer. How much help you needed is recorded.",
  "how.fourWays": "One engine, four ways to see your work",
  "how.way": "Way",
  "how.fields": "Fields",
  "how.howChecked": "How a step is checked",
  "how.way.code.fields": "Web pages, SQL and Python.",
  "how.way.code.how": "Real tests run on your code, in your own browser. Exact, not an opinion.",
  "how.way.screen.fields": "Spreadsheets, through one budget lesson.",
  "how.way.screen.how": "You share one window. Clef looks at a picture of it.",
  "how.way.camera.fields": "Folding paper, through one boat lesson.",
  "how.way.camera.how": "Clef looks at a picture of your work.",
  "how.way.voice.fields": "Interview answers, through one lesson.",
  "how.way.voice.how": "Saaras writes down what you said. Prism checks each point.",
  "how.engineTitle": "The coach engine knows nothing about cameras",
  "how.engineOne":
    "The rules live in one place, as a plain state machine with no network code in it at all. Every adapter hands it the same shape: is the work visible, did each check pass, which mistake does this look like, and how sure are we. So the web app and the server cannot disagree about what a pass means.",
  "how.engineTwo": "The decision rule and its numbers are in",
  "how.engineAnd": "and",
  "how.engineEnd": ". A linting rule stops anyone importing a network client into that package by accident.",
  "how.whereSarvam": "Where each Sarvam product is used",
  "how.sarvam.clef": "Looks at your work and answers yes or no, with a probability",
  "how.sarvam.prism": "Checks a spoken point, and reads a short command",
  "how.sarvam.saaras": "Writes down what you said, live, in mixed speech",
  "how.sarvam.bulbul": "Speaks every line, in your language",
  "how.sarvam.gemma": "Reads your screen and answers your question",
  "how.sarvam.deepseek": "Takes the harder questions, with reasoning on",
  "how.sarvam.chat": "Drafts a new lesson when you name a skill we do not have",
  "how.sarvam.translate": "Puts a lesson into the other ten languages",
  "how.fastTitle": "Why a correction is fast",
  "how.fastBody":
    "Every fix, hint and step line is written ahead, translated ahead and spoken ahead, then stored. So when a check comes back, the correction is already audio sitting in the browser and starts playing at once. Only an open question needs live text and live speech.",
  "how.keyTitle": "Your key never reaches your browser",
  "how.keyBody":
    "Every Sarvam call goes through our server. The live listening socket is authorised with a one time ticket that lasts sixty seconds, because the browser must never hold the key. A linting rule stops the web app importing the Sarvam client at all.",
  "how.builtOn": "What is built on what",
  "how.part.web": "Next.js on Vercel, so the first lesson plays before the server is even awake",
  "how.part.api": "Node and Express on Railway, because live voice needs a socket that stays open",
  "how.part.coach": "the state machine, the decision rule, the hint ladder and the four adapters",
  "how.part.sarvam": "typed clients, a cost log and a replay mode",
  "how.part.shared": "schemas, languages, the plan, and the list of files we refuse to read",
  "how.part.content": "the lessons, as reviewed JSON that the build itself checks",
  "how.part.eval": "the labelled samples, the runner and the saved results",
  "how.noClaim": "Nothing on this page is a claim about accuracy. The measured numbers, weak ones included, are on",
  "how.resultsPage": "the results page",

  "results.title": "Results",
  "results.intro":
    "How well Koavo actually sees work and answers questions. These numbers come from running the code over labelled samples. Weak numbers are published too. Where a thing has not been measured, this page says so rather than guessing.",
  "results.answersTitle": "Does it give right answers?",
  "results.answersSub":
    "Questions asked about a screenshot, through the real answer path. First pass by an AI, the wrong ones checked by James.",
  "results.notMeasured": "Not measured yet.",
  "results.asked": "Questions asked",
  "results.right": "Right",
  "results.wrongConfident": "Wrong, and confident",
  "results.unsure": "Said it was not sure",
  "results.missesBar": "This misses the bar.",
  "results.missesBarBody":
    "{wrong} confident wrong answers out of {total} is {rate}. The bar was 5 percent or less. A wrong answer said plainly is worse than no answer, so this is the number to fix before the promise on the front page gets any wider.",
  "results.answeredNotDeclined": "Answered rather than declined",
  "results.medianTime": "Median time",
  "results.checkedByJames": "Checked by James",
  "results.ofN": "{n} of {total}",
  "results.howGraded": "How it was graded: first pass by an AI, the wrong ones checked by James.",
  "results.byKind": "By kind of work",
  "results.byKindSub":
    "This is the number that decides what Koavo should promise, so the weak one is here too.",
  "results.kind": "Kind",
  "results.askedShort": "Asked",
  "results.wrong": "Wrong",
  "results.declinedNote":
    "An answer Koavo would not stand behind is not spoken as fact: it says it is not sure and names what it would need. That is counted above as declined, not as a wrong answer.",
  "results.answeredNote":
    "Answered does not mean right. It means Koavo was willing to say it. Right and Wrong are the grading, and only the four marked wrong were read by a person. The thirty five marked right were not.",
  "results.seeingTitle": "Can it see your work?",
  "results.seeingSub":
    "Each skill is judged on its own. The bars: at most 5% of wrong work passed, at least 85% of right work passed within two views, and a median check of 2 seconds or less. The interview is judged from written answers rather than pictures, by the same engine against the same bars.",
  "results.skill": "Skill",
  "results.samples": "Samples",
  "results.samplesLine": "{right} right, {wrong} wrong",
  "results.passedWrong": "Passed wrong work",
  "results.passedRight": "Passed right work",
  "results.saidCannotTell": "Said cannot tell",
  "results.median": "Median",
  "results.costACheck": "Cost a check",
  "results.clearsBar": "Clears the bar",
  "results.passed": "passed",
  "results.failed": "failed",
  "results.whereSamples": "Where the samples came from",
  "results.whereSamplesOne":
    "We made the samples ourselves. The budget sheet is 49 spreadsheet views rendered by us, and the interview is 50 answers we wrote. Nobody else's sheet and nobody else's interview is in there, so these numbers say whether the checker can tell a finished step from a listed mistake, and nothing about how real learners do. Every sample was labelled before it was run. Half is a tune set, which chose the wording of the checks, and half is a gate set, which was run once and only measured. The paper boat still has no photos at all.",
  "results.whereSamplesTwo":
    "The screenshots for the answers test are rendered from real code with real mistakes, by",
  "results.whereSamplesThree":
    ". They are made rather than captured from anyone's machine, so the set is repeatable. The ten written first were used to choose the wording of the checks, so they are a tune set and cannot also be the gate.",
  "results.nextTitle": "What we test next",
  "results.nextSub": "Not run yet. None of it is counted anywhere above.",
  "results.nextCamera": "Can it see your work through a camera?",
  "results.nextCameraBody":
    "No labelled photos have been taken, so this has not been run. Running it without photos would mean inventing results, and the runner refuses to do that. The bars it has to clear: at most 5% of wrong work passed, at least 85% of right work passed within two views, and a median check of 2 seconds or less.",
  "results.captureStudio": "The capture studio lists every state that needs photographing",
  "results.nextStranger": "Whether a stranger can use it.",
  "results.nextStrangerBody":
    "Six people, three on a laptop and three on a phone, finishing a lesson with no help from us. It was planned and not done. Every number above comes from automated runs and from the person who built it, so none of it is evidence that it works for somebody else.",
  "results.nextByHand": "Reading all fifty answers by hand.",
  "results.nextByHandBody":
    "An AI graded them and James checked the four it called wrong. The thirty five marked right were not read by a person.",
  "results.nextMisleads": "Whether a wrong answer actually misleads anybody.",
  "results.nextMisleadsBody":
    "The four are wrong on paper. What a learner does next when told one has not been watched.",
  "results.nextFinish": "How many people finish a lesson without help.",

  "work.title": "Work with me",
  "work.intro": "Share a window and talk to me while you work. I will look and answer out loud.",
  "work.bestAt": "Best at code, terminals and design tools.",
  "work.bestAtBody":
    "50 test questions: 35 right, 4 wrong, 11 where it said it was not sure rather than guess. Spreadsheets are the weak one, at 3 right out of 10.",
  "work.checkIt": "Check anything it tells you.",
  "work.checkItBody":
    "4 wrong answers out of 50 is 8 percent, and we wanted 5 percent or less, so this misses our own bar. Each of those four was said confidently. How it was graded: first pass by an AI, the wrong ones checked by James.",
  "work.seeNumbers": "See the numbers",
  "work.canCannot": "What I can and cannot do",
  "work.canCannotBody":
    "I can look at the window you share and talk to you. I cannot click, type or change anything on your computer. Pictures of your screen are looked at and then dropped. Share one window or tab, never your whole screen.",
  "work.whatWorkingOn": "What are you working on? This helps a lot.",
  "work.contextPlaceholder": "A React form that will not submit",
  "work.howHelp": "How should I help?",
  "work.teachMe": "Teach me",
  "work.justTell": "Just tell me",
  "work.shareAndStart": "Share a window and start",
  "work.watchingOne": "Watching one window",
  "work.letMeTalk": "Let me talk",
  "work.mute": "Mute",
  "work.unmute": "Unmute",
  "work.connectFolder": "Connect my folder",
  "work.filesConnected": "{n} files connected",
  "work.floatPanel": "Float the panel",
  "work.watchQuietly": "Watch quietly",
  "work.stop": "Stop",
  "work.yesHelp": "Yes, help",
  "work.noThanks": "No thanks",
  "work.leftAlone": "Left alone on purpose: {files}. Keys and ignored files are never read.",
  "work.andMore": "and {n} more",
  "work.looking": "Looking at your screen",
  "work.didThatWork": "Did that work?",
  "work.yesFixed": "Yes, that fixed it",
  "work.orAskAgain": "Or just ask me again.",
  "work.typeQuestion": "Type a question",
  "work.askPlaceholder": "Why is this not working?",
  "work.ask": "Ask",
  "work.sawError": "I can see an error. Want help with it?",
  "work.askAboutError": "I can see an error on my screen. What is wrong and how do I fix it?",
  "work.noScreen": "I cannot see your screen. Share a window first.",
  "work.pausedToday": "That is paused for now.",
  "work.couldNot": "I could not work that out just now.",
  "work.lostConnection": "I lost the connection. Try again in a moment.",
  "work.noSharing":
    "Screen sharing did not start. Phone browsers cannot share a screen, so open this on a laptop, or type your question.",
  "work.timings":
    "Answered in {total}s · frame {frame}s · sending {upload}s · reading your screen {model}s · checking {check}s · speaking {speak}s",
  "panel.lookAt": "Look at:",
  "panel.copy": "Copy",
  "panel.careful": "Careful: this changes or removes things. Read it before you run it.",
  "panel.notConfirmed": "I could not confirm this against your screen, so treat it as a guess.",
};

const hi: Dictionary = {
  "nav.skills": "कौशल",
  "nav.today": "आज",
  "nav.progress": "प्रगति",
  "nav.work": "मेरे काम में मदद",
  "nav.learnAnything": "कुछ भी सीखें",
  "nav.results": "नतीजे",

  "home.tagline": "यह आपको काम करते हुए देखता है और सही करना सिखाता है।",
  "home.secondLine": "AI आपके लिए काम कर सकता है। Koavo आपको खुद करना सिखाता है।",
  "home.buildPage": "अभी एक वेब पेज बनाएं",
  "home.helpWithWork": "मेरे काम में मदद करें",
  "home.getPaper": "एक कागज़ लीजिए",
  "home.phoneNote": "एक A4 कागज़ और आपका कैमरा। दस मिनट। कोई साइन अप नहीं।",
  "home.laptopNote": "कुछ इंस्टॉल नहीं करना, कोई साइन अप नहीं। फ़ोन पर कागज़ से शुरू करें।",
  "home.whichLanguage": "मैं किस भाषा में बोलूं?",
  "home.oneCoach": "एक ही कोच, आप चाहे कुछ भी कर रहे हों",
  "home.oneCoachBody":
    "यही इंजन वेब पेज, कागज़ और स्प्रेडशीट तीनों जांचता है। बस देखने का तरीका बदलता है।",
  "home.caught": "पकड़ा:",
  "home.seeSkill": "यह कौशल देखें",
  "home.startWithPage": "एक वेब पेज से शुरू करें",
  "home.allSkills": "सारे कौशल देखें",
  "home.willNotPass": "जो कदम यह पक्का नहीं देख पाता, उसे पास नहीं करता",

  "way.code": "कोड",
  "way.camera": "कैमरा",
  "way.screen": "स्क्रीन",
  "way.voice": "आवाज़",

  "footer.cannotTouch":
    "Koavo देखता है और बोलता है। यह आपके कंप्यूटर पर क्लिक, टाइप या कोई बदलाव नहीं कर सकता।",
  "footer.howItWorks": "यह कैसे काम करता है",
  "footer.privacy": "निजता",
  "footer.terms": "शर्तें",
  "footer.contact": "संपर्क",
  "footer.signIn": "साइन इन",

  "common.loading": "लोड हो रहा है",
  "common.start": "यह कौशल शुरू करें",
  "common.steps": "कदम",
  "common.minutes": "मिनट",
  "common.notMeasured": "अभी मापा नहीं गया",
  "wake.slow": "कोच अभी जाग रहा है। पाठ अभी भी चलते हैं।",
  "hero.broken": "हमारा होमपेज टूटा हुआ है। इसे ठीक कीजिए।",
  "hero.filename": "index.html",
  "hero.editorLabel": "एचटीएमएल की टूटी हुई लाइन। पेज ठीक करने के लिए इसे बदलिए।",
  "hero.prompt": "एक कैरेक्टर गायब है। उसे ढूँढिए।",
  "hero.tapPrompt": "जो कैरेक्टर गायब है, उस पर टैप कीजिए:",
  "hero.fixedNote": "ठीक हो गया। यह जाँच आपके ब्राउज़र में एक असली टेस्ट ने की।",
  "hero.previewBroken": "हेडिंग कभी बंद नहीं होती, इसलिए नीचे का पूरा पेज उसी के अंदर चला जाता है।",
  "hero.wellDone": "बस यही था। आपने एक असली बग ठीक कर दिया।",
  "hero.skip": "रहने दीजिए, साइट दिखाइए",
  "hero.whatIsIt": "कोआवो आपको काम करते हुए देखता है और बताता है कि क्या ठीक करना है। न वीडियो, न क्विज़।",
  "coach.stepOf": "स्टेप {n} / {total}",
  "coach.yourHtml": "आपका एचटीएमएल",
  "coach.yourPage": "आपका पेज",
  "coach.stuck": "मुझे मदद चाहिए",
  "coach.anotherHint": "एक और हिंट",
  "coach.checkedCorrect": "जाँच हो गई, सही है।",
  "coach.soundOn": "आवाज़ चालू",
  "coach.soundOff": "आवाज़ बंद",
  "coach.builtIt": "आपने एक वेब पेज बना लिया।",
  "coach.pageNote": "आप जो पेज लिख रहे हैं, उसकी लाइव झलक।",
  "coach.rowsNote": "आपने जो क्वेरी लिखी, उसके जवाब में डेटाबेस ने जो रो भेजीं।",
  "coach.outputNote": "आपने जो कोड लिखा, उसे चलाकर पाइथन ने जो प्रिंट किया।",
  "coach.emptyPage": "पेज अभी खाली है। आप जो लिखेंगे वह यहाँ दिखेगा।",
  "coach.yourQuery": "आपकी क्वेरी",
  "coach.yourRows": "जो रो वापस आईं",
  "coach.yourPython": "आपका पाइथन",
  "coach.yourOutput": "इसने क्या प्रिंट किया",
  "coach.runtimeLoading": "शुरू हो रहा है",
  "coach.noRows": "अभी कोई रो नहीं आई। क्वेरी लिखिए, लिखते ही चल जाएगी।",
  "coach.nothingPrinted": "अभी कुछ प्रिंट नहीं हुआ। आपका कोड जो प्रिंट करेगा वह यहाँ दिखेगा।",
  "coach.rowCount": "{n} रो",
  "coach.loadingPython":
    "पाइथन शुरू हो रहा है। यह लगभग तेरह मेगाबाइट का है और आपके ब्राउज़र में ही चलता है, इसलिए यह एक ही बार होता है।",
  "coach.loadingSql": "डेटाबेस शुरू हो रहा है। यह आपके ब्राउज़र में ही चलता है, इसलिए यह एक ही बार होता है।",
  "lang.machineNote": "मशीन से अनुवाद किया गया है, किसी मातृभाषी ने अभी इसे जाँचा नहीं है।",
  "hero.fixedHeadline": "आपने ठीक कर दिया। यही Koavo है।",
  "hero.liveCheck": "असली टेस्ट ने आपके ब्राउज़र में यह जाँचा।",
  "promise.lesson": "असली सबक, मनगढ़ंत नहीं।",
  "promise.lessonSub": "हर जाँच शुरू होने से पहले लिखी जाती है।",
  "promise.notForYou": "यह आपका काम खुद नहीं करेगा।",
  "promise.notForYouSub": "पहले इशारा, फिर बड़ा इशारा, फिर एक छोटा उदाहरण।",
  "promise.cannotTell": "न दिखे तो साफ़ कह देता है।",
  "promise.cannotTellSub": "जो कदम दिखता नहीं, वह कभी पास नहीं होता।",
  "promise.proves": "यह साबित करता है कि आप कर सकते हैं।",
  "promise.provesSub": "आख़िरी काम याद से, बिना किसी मदद के।",
  "boat.drag": "नाव को खींचकर देखिए।",
  "boat.folds": "यह जिन तरीकों से देखता है, हर एक के लिए एक मोड़।",
  "lang.handNote": "हिन्दी का अनुवाद मशीन से हुआ, फिर उसे हाथ से दोबारा लिखा गया। किसी हिन्दीभाषी ने अभी इसे जाँचा नहीं है।",

  "lang.pick": "भाषा",
  "home.languageTruth":
    "पाठ अंग्रेज़ी और हिन्दी में लिखे गए हैं। मेरे काम में मदद ग्यारहों भाषाओं में जवाब देता है।",

  "coach.home": "होम",
  "coach.leaveConfirm": "यह पाठ छोड़ दें? आपने जो लिखा है वह चला जाएगा।",
  "finish.home": "होम पर वापस",
  "finish.another": "कोई और कौशल आज़माएँ",
  "finish.again": "फिर से करें",
  "finish.howMany": "{total} में से {passed} स्टेप असली टेस्ट से जाँचे गए। {unaided} बिना किसी मदद के।",
  "finish.lastStep": "यह आख़िरी स्टेप था।",
  "finish.byCamera": "{total} में से {passed} स्टेप कैमरे से जाँचे गए।",
  "finish.byScreen": "{total} में से {passed} स्टेप आपकी स्क्रीन देखकर जाँचे गए।",

  "skills.title": "कौशल",
  "skills.intro": "एक चुनिए और करना शुरू कीजिए। Koavo हर स्टेप देखता है और ग़लत होने पर बता देता है।",
  "skills.next": "आगे",
  "skills.notWritten": "अभी लिखा नहीं गया।",
  "skills.aboutDashed": "डॉटेड कार्ड क्या हैं",
  "skills.aboutDashedOne":
    "डॉटेड कार्ड सिर्फ़ विचार हैं। इनके स्टेप अभी किसी ने लिखे नहीं हैं, इसलिए शुरू करने को कुछ है ही नहीं। ये इसलिए दिखाए गए हैं ताकि आपको पता रहे कि आगे क्या आ रहा है, और जिस क्षेत्र में अभी कुछ नहीं है वह चुपचाप ग़ायब होकर इस लाइब्रेरी को बड़ा न दिखा दे।",
  "skills.aboutDashedTwo":
    "कोई कौशल डॉटेड सूची से तभी निकलता है जब उसे जाँचा जा सके। पहले कोई स्टेप लिखता है, फिर हम परखते हैं कि Koavo हर स्टेप पर सही और ग़लत काम में सचमुच फ़र्क़ कर पाता है या नहीं। अगर नहीं कर पाता, तो वह कौशल विचार ही रहता है। सारे नतीजे यहाँ हैं:",
  "skills.resultsPage": "नतीजे वाला पेज",
  "skills.aboutDashedEnd": ", वे भी जिनसे हम ख़ुश नहीं हैं।",
  "skills.laptop": "लैपटॉप",
  "skills.phoneOrLaptop": "फ़ोन या लैपटॉप",
  "skills.steps": "स्टेप",
  "skills.time": "समय",
  "skills.where": "कहाँ",
  "skills.about": "लगभग {n} मिनट",
  "skills.stepCount": "{n} स्टेप",

  "skill.whyBeta": "यह बीटा क्यों है।",
  "skill.whatYouCanDo": "आप क्या कर पाएँगे",
  "skill.stepsAndChecks": "{steps} स्टेप, {checks} जाँच",
  "skill.whatYouNeed": "आपको क्या चाहिए",
  "skill.theSteps": "स्टेप",
  "skill.howChecked": "स्टेप कैसे जाँचा जाता है",
  "skill.exact": "पक्का जवाब, किसी की राय नहीं।",
  "skill.exactBody":
    "आपका पेज आपके ही ब्राउज़र में चलाकर टेस्ट किया जाता है। उसे लिखने का हर सही तरीक़ा पास होता है, और किसी मॉडल की राय नहीं चलती।",
  "skill.measuredOn": "{n} लेबल किए गए सैंपल पर मापा गया, जिन्हें कोच ने पहले कभी नहीं देखा था।",
  "skill.wrongPassed": "ग़लत को सही बताया",
  "skill.rightPassed": "सही काम पास हुआ",
  "skill.saidCannotTell": "कहा कि बता नहीं सकता",
  "skill.allNumbers": "सारे आँकड़े, कमज़ोर वाले भी",
  "skill.notMeasured": "अभी मापा नहीं गया।",
  "skill.notMeasuredBody":
    "इस कौशल के लिए अभी कोई लेबल की हुई तस्वीर नहीं चलाई गई है, इसलिए दिखाने को कोई सटीकता का आँकड़ा नहीं है। मनगढ़ंत आँकड़ा लगाने से यह कह देना बेहतर है।",
  "skill.backToAll": "सारे कौशल पर वापस",

  "source.code": "आपके कोड पर असली टेस्ट चलते हैं",
  "source.screen": "आप जो एक विंडो शेयर करते हैं, Koavo उसे देखता है",
  "source.camera": "Koavo कैमरे से आपका काम देखता है",
  "source.voice": "आपने जो कहा वह Koavo लिख लेता है और हर बात जाँचता है",
  "field.tech": "टेक",
  "field.work": "काम",
  "field.career": "करियर",
  "field.practical": "रोज़मर्रा",
  "field.culture": "संस्कृति",

  "lesson.sql-basics.title": "SQL की शुरुआत",
  "lesson.sql-basics.can":
    "एक असली डेटाबेस से असली सवाल पूछिए: रो छाँटिए, क्रम में लगाइए, गिनिए, समूह बनाइए और दो टेबल को जोड़िए।",
  "lesson.sql-basics.why": "मापा और परखा गया। हर स्टेप आपकी क्वेरी को असली डेटाबेस पर चलाकर जाँचा जाता है।",
  "lesson.sql-basics.need.0": "एक लैपटॉप",
  "lesson.sql-basics.need.1": "कुछ भी इंस्टॉल नहीं करना",
  "lesson.python-basics.title": "पाइथन की शुरुआत",
  "lesson.python-basics.can":
    "असली पाइथन लिखिए जो प्रिंट करे, चीज़ें याद रखे, फ़ैसला करे, दोहराए, लिस्ट रखे और काम को फ़ंक्शन में समेटे।",
  "lesson.python-basics.why": "मापा और परखा गया। हर स्टेप आपके कोड को असली पाइथन पर चलाकर जाँचा जाता है।",
  "lesson.python-basics.need.0": "एक लैपटॉप",
  "lesson.python-basics.need.1": "कुछ भी इंस्टॉल नहीं करना",
  "lesson.first-web-page.title": "आपका पहला वेब पेज",
  "lesson.first-web-page.can":
    "अपने बारे में एक असली वेब पेज लिखिए, जिसमें हेडिंग, लिस्ट, इमेज, लिंक हो और लेआउट फ़ोन पर भी ठीक चले।",
  "lesson.first-web-page.why":
    "हर स्टेप असली पेज पर असली टेस्ट से जाँचा जाता है, और पूरा पाठ शुरू से आख़िर तक एक अपने आप चलने वाले ब्राउज़र रन से गुज़रता है।",
  "lesson.monthly-budget.title": "गूगल शीट्स में महीने का बजट",
  "lesson.monthly-budget.can":
    "ऐसा बजट बनाइए जो खुद जुड़ जाए, बचा हुआ पैसा दिखाए, और आपके ख़र्चों का चार्ट बना दे।",
  "lesson.monthly-budget.why":
    "हमने खुद 25 स्प्रेडशीट व्यू बनाए और लेबल किए, जिन्हें गेट सेट के लिए अलग रखा गया। उनमें से 13 ग़लत शीट में से 3 को सही मान लिया गया। यानी 23 प्रतिशत, जबकि मानक 5 प्रतिशत है। हर सही शीट पास हुई। तस्वीर से यह नहीं दिखता कि सेल में नंबर है या फ़ॉर्मूला।",
  "lesson.paper-boat.title": "काग़ज़ की नाव बनाइए",
  "lesson.paper-boat.can": "एक काग़ज़ से, याद से, लगभग दो मिनट में नाव बना लीजिए।",
  "lesson.paper-boat.why":
    "पाठ शुरू से आख़िर तक चलता है, पर कैमरा असली मोड़ को कितना सही पढ़ता है, यह अभी लेबल की हुई तस्वीरों पर मापा नहीं गया है।",
  "lesson.tell-me-about-yourself.title": "अपने बारे में बताइए",
  "lesson.tell-me-about-yourself.can":
    "किसी भी इंटरव्यू का पहला सवाल लगभग दो मिनट में जवाब दीजिए, एक असली उदाहरण के साथ और यह बताते हुए कि आप वह नौकरी क्यों चाहते हैं, बिना बात भटकाए।",
  "lesson.tell-me-about-yourself.why":
    "हमने खुद 25 जवाब लिखे और लेबल किए, जिन्हें गेट सेट के लिए अलग रखा गया। उनमें से 15 ग़लत जवाबों में से 2 को सही मान लिया गया। यानी 13 प्रतिशत, जबकि मानक 5 प्रतिशत है। हर सही जवाब पास हुआ।",

  "lesson.first-web-page.need.0": "एक लैपटॉप",
  "lesson.first-web-page.need.1": "कुछ भी इंस्टॉल नहीं करना",
  "lesson.monthly-budget.need.0": "एक लैपटॉप",
  "lesson.monthly-budget.need.1": "एक गूगल अकाउंट",
  "lesson.monthly-budget.need.2": "बनावटी आँकड़े, अपने असली नहीं",
  "lesson.paper-boat.need.0": "A4 साइज़ का एक काग़ज़",
  "lesson.paper-boat.need.1": "एक समतल मेज़",
  "lesson.paper-boat.need.2": "कैमरे वाला एक फ़ोन",
  "lesson.tell-me-about-yourself.need.0": "एक माइक्रोफ़ोन, और ऐसी जगह जहाँ आप ज़ोर से बोल सकें।",
  "lesson.tell-me-about-yourself.need.1": "कोई नौकरी जिसका आप लक्ष्य रखते हैं, असली या मान लीजिए।",
  "lesson.tell-me-about-yourself.need.2":
    "चाहें तो पहले अपनी भाषा में अभ्यास कीजिए, फिर अंग्रेज़ी में।",
  "skills.seeADraft": "एआई का ड्राफ़्ट देखिए",
  "learn.cameFromOutline":
    "यह स्किल्स पेज की एक आउटलाइन से आया है। अभी कुछ लिखा नहीं गया है। ड्राफ़्ट माँगने के लिए बटन दबाइए।",
  "next.git.title": "Git",
  "next.git.note": "टेस्ट एक असली रिपॉज़िटरी पर चलेंगे",
  "next.tie.title": "टाई बाँधना",
  "next.tie.note": "कैमरा आपके हाथ देखेगा",
  "next.conversation.title": "नई भाषा में पहली बातचीत",
  "next.conversation.note": "Koavo आपको वह भाषा बोलते हुए सुनेगा",

  "today.title": "आज",
  "today.intro": "बस एक काम। और कुछ नहीं।",
  "today.reading": "इस ब्राउज़र से आपकी प्रगति पढ़ी जा रही है।",
  "today.yourGoal": "आपका लक्ष्य",
  "today.fromMemoryToday": "आज याद से",
  "today.fromMemoryBody":
    "नया काम, कोई मदद नहीं, और कोच चुप रहेगा। बिना कुछ सुने इसे पूरा कर लिया तो यह कौशल आपका।",
  "today.aboutMinutes": "लगभग {n} मिनट",
  "today.showMe": "दिखाइए मैं क्या कर सकता हूँ",
  "today.startSession": "आज का सेशन शुरू करें",
  "today.nothingPlanned": "आज के लिए कुछ तय नहीं है",
  "today.ranFromTo": "आपके 30 दिन {from} को शुरू हुए और {to} तक चले। जब चाहें, कोई भी कौशल चुन लीजिए।",
  "today.browse": "कौशल देखिए",
  "today.fromYourWork": "आपके अपने काम से",
  "today.fromYourWorkBody": "जब Koavo आपके किसी असली काम में मदद कर रहा था, तब यह निकला।",
  "today.added": "{day} को जोड़ा गया",
  "today.comingBack": "आज फिर सामने आएँगी",
  "today.comingBackBody":
    "वे ग़लतियाँ जो आपने पहले की थीं। ये एक दिन बाद, फिर तीन, सात और चौदह दिन बाद लौटती हैं, जब तक ग़लती रहना बंद न कर दें।",
  "today.daysInARow": "लगातार दिन",
  "today.longest": "सबसे लंबा",
  "today.missesLeft": "इस हफ़्ते इतने दिन छोड़ सकते हैं",
  "today.calendar": "इसे अपने कैलेंडर में डालिए",
  "today.calendarBody":
    "पूरे 30 दिन के लिए एक दोहराने वाला रिमाइंडर, आपके चुने हुए समय पर। यह आपके अपने कैलेंडर में जाता है। हम कोई ईमेल नहीं भेजते, और हमारे पास भेजने के लिए कोई पता भी नहीं है।",
  "today.remindAt": "मुझे याद दिलाइए",
  "today.downloadReminder": "रिमाइंडर डाउनलोड करें",
  "today.differentPlan": "कोई और प्लान शुरू करें",
  "today.clearPlan": "यह प्लान हटाकर दोबारा चुनें",
  "today.keptAnyway": "आपने जो साबित कर लिया है, वह सब रहेगा।",

  "progress.title": "प्रगति",
  "progress.intro": "आपने क्या साबित किया, उसे कैसे जाँचा गया, और आपको कितनी मदद लगी।",
  "progress.nothingYet": "अभी यहाँ कुछ नहीं है",
  "progress.nothingYetBody":
    "कोई स्टेप पूरा कीजिए, वह यहाँ दिखने लगेगा, साथ में यह भी कि उसे कैसे जाँचा गया और आपको कितनी मदद लगी।",
  "progress.pickASkill": "कोई कौशल चुनिए",
  "progress.stepsConfirmed": "पक्के हुए स्टेप",
  "progress.stepsNotConfirmed": "जो पक्के नहीं हुए",
  "progress.mistakesFixed": "सुधरी हुई ग़लतियाँ",
  "progress.provenFromMemory": "याद से साबित किया",
  "progress.provenBody":
    "नया काम, कोई मदद नहीं, और कोच चुप रहा। यह कोई सरकारी सर्टिफ़िकेट नहीं है और हम इसे कभी ऐसा कहते भी नहीं। यह बस इसका रिकॉर्ड है कि आपने यहाँ क्या किया और उसे कैसे जाँचा गया।",
  "progress.noneYet": "अभी कुछ नहीं। किसी कौशल का अभ्यास कीजिए, फिर आख़िर में याद से वाला काम कीजिए।",
  "progress.owned": "आपका हुआ",
  "progress.confirmedBy": "{total} में से {done} स्टेप {how} से पक्के हुए, {day} को, बिना किसी मदद के।",
  "progress.evidence": "सबूत",
  "progress.withHelp": "मदद लेकर पूरा किया",
  "progress.withHelpBody": "हो गया, पर बीच में हिंट लिए। इसे अपना बनाने के लिए याद से वाला काम कीजिए।",
  "progress.withHelpLine": "{total} में से {done} स्टेप पक्के हुए, {hints} हिंट लिए, {day} को।",
  "progress.tryFromMemory": "याद से करके देखिए",
  "progress.mistakes": "ग़लतियाँ",
  "progress.mistakesBody":
    "कोई ग़लती तब सुधरी मानी जाती है जब वह एक, तीन, सात और चौदह दिन बाद लौटकर सही निकले। दोबारा वही ग़लती करने पर गिनती फिर शुरू से होती है।",
  "progress.noneRecorded": "कोई दर्ज नहीं है।",
  "progress.fixedCount": "सुधर गईं, {n}",
  "progress.stillComing": "अब भी लौट रही हैं, {n}",
  "progress.due": "{day} को",
  "progress.aboutUnconfirmed": "जो स्टेप हम पक्के नहीं कर पाए",
  "progress.aboutUnconfirmedBody":
    "{n} आपने खुद चिह्नित किए, जाँचे नहीं गए, क्योंकि कैमरा, स्क्रीन या टेस्ट उस काम को देख नहीं पाया। इन्हें जान-बूझकर पक्के स्टेप से अलग रखा गया है, और ये किसी कौशल को अपना बनाने में नहीं गिने जाते।",
  "progress.oneStepWas": "स्टेप",
  "progress.stepsWere": "स्टेप",
  "progress.deleteEverything": "सब कुछ मिटा दीजिए",
  "progress.deleteBody":
    "इससे आपकी प्रगति इस ब्राउज़र से हट जाएगी। हमारे पास कोई कॉपी नहीं है, इसलिए इसे वापस नहीं लाया जा सकता।",
  "progress.deleteButton": "मेरी प्रगति मिटाइए",

  "learn.title": "कुछ भी सीखें",
  "learn.betaWhy": "यह पाठ एक मॉडल ने लिखा है और किसी असली सीखने वाले पर आज़माया नहीं गया।",
  "learn.intro":
    "किसी भी क्षेत्र का कोई कौशल बताइए। Koavo पहले सोचता है कि इसे कैसे जाँचा जा सकता है, फिर उसी फ़ॉर्मैट में स्टेप, जाँच और संभावित ग़लतियाँ लिखता है जिसमें हर जाँचा हुआ पाठ लिखा जाता है।",
  "learn.introTwo":
    "जो वापस आता है वह एक ड्राफ़्ट है। उस पर ड्राफ़्ट लिखा होता है और आप उसे शुरू नहीं कर सकते, क्योंकि किसी ने परखा ही नहीं कि Koavo उन स्टेप को सचमुच देख पाता है या नहीं। आप उसे पढ़ सकते हैं, और इससे पता चलता है कि आपके कौशल का पाठ कैसा दिखेगा।",
  "learn.refusedNote":
    "कुछ अनुरोध मना कर दिए जाते हैं। Koavo मेडिकल या क़ानूनी चीज़ें नहीं सिखाता, न ऐसी चीज़ें जहाँ ग़लत होने पर आपको चोट लग सकती है, और न ही कुछ ऐसा जो किसी दूसरे व्यक्ति के ख़िलाफ़ हो। पढ़िए",
  "learn.theTerms": "शर्तें",
  "learn.whatDoYouWant": "आप क्या सीखना चाहते हैं?",
  "learn.placeholder": "रसोई का चाकू धार करना",
  "learn.writing": "लिखा जा रहा है",
  "learn.writeMe": "मेरे लिए एक पाठ लिखिए",
  "learn.working": "पहले यह सोचा जा रहा है कि इसे कैसे जाँचा जाए, फिर स्टेप लिखे जाएँगे। इसमें कुछ सेकंड लगते हैं।",
  "learn.willNotBuild": "यह वाला मैं नहीं बनाऊँगा",
  "learn.draftBadge": "नया पाठ, AI ने लिखा है, अभी जाँचा नहीं गया",
  "learn.howChecked": "इसे कैसे जाँचा जाता",
  "learn.whatYouNeed": "आपको क्या चाहिए होता",
  "learn.theSteps": "इसने जो स्टेप लिखे",
  "learn.stepN": "स्टेप {n}",
  "learn.wouldCheck": "यह क्या जाँचता",
  "learn.cannotStart": "आप इसे अभी क्यों शुरू नहीं कर सकते",
  "learn.needsTests":
    "यह कोड वाला पाठ है, इसलिए किसी के चलाने से पहले इसमें असली टेस्ट चाहिए। बिना कोड चलाए यह कह देना कि आपका कोड सही है, पाठ न होने से भी बुरा है। पहले टेस्ट लिखने होंगे और एक नमूना जवाब उन्हें पास करना होगा।",
  "learn.needsPhotos":
    "किसी ने जाँचा ही नहीं कि Koavo इन स्टेप को सचमुच देख पाता है या नहीं। जाँचे हुए पाठ को पहले लेबल की हुई तस्वीरों पर परखा जाता है, और पास होने पर ही वह लाइव होता है। इसके पास न तस्वीरें हैं न आँकड़े, तो इसे शुरू करने का मतलब होगा ऐसी जाँच पर भरोसा करना जो कभी आज़माई ही नहीं गई।",
  "learn.usedUp": "आज के मुफ़्त पाठ ख़त्म हो गए।",
  "learn.paused": "आज के लिए नए पाठ लिखना रोक दिया गया है। जो पाठ पहले से हैं, वे चलते रहेंगे।",
  "learn.couldNot": "अभी मैं पाठ नहीं लिख सका।",
  "learn.cannotBuild": "इसके लिए मैं पाठ नहीं बना सकता।",
  "learn.lostConnection": "कनेक्शन टूट गया, इसलिए मैं पूछ नहीं सका।",

  "how.title": "यह कैसे काम करता है",
  "how.plainWords": "सीधी बात में",
  "how.plainOne":
    "काम आप करते हैं। Koavo उसे देखता है, आपके कैमरे, स्क्रीन, कोड या आवाज़ में से जो उस कौशल पर फ़िट बैठे। स्टेप सही हो तो वह खुद आगे बढ़ जाता है। ग़लत हो तो बोलकर बताता है कि क्या ग़लत है और कैसे ठीक करना है, आपकी भाषा में।",
  "how.plainTwo":
    "जिस स्टेप की वह पुष्टि नहीं कर पाता, उसे पास नहीं करता। अगर आपका काम ठीक से नहीं दिख रहा, तो बेहतर एंगल माँगता है। फिर भी न समझ आए तो साफ़ कह देता है और फ़ैसला आप पर छोड़ देता है, और वह स्टेप पास नहीं, बल्कि पुष्टि नहीं हुई के तौर पर दर्ज होता है।",
  "how.plainThree":
    "पाठ में वह आपका काम कभी खुद नहीं करता। पहले एक सवाल जो आपको सोचने पर मजबूर करे, फिर कहाँ देखना है, फिर लिखित में हल, फिर एक छोटा उदाहरण जो जवाब नहीं है। आपको कितनी मदद लगी, यह दर्ज होता है।",
  "how.fourWays": "एक ही इंजन, आपका काम देखने के चार तरीक़े",
  "how.way": "तरीक़ा",
  "how.fields": "क्षेत्र",
  "how.howChecked": "स्टेप कैसे जाँचा जाता है",
  "how.way.code.fields": "वेब पेज, एसक्यूएल और पाइथन।",
  "how.way.code.how": "आपके कोड पर असली टेस्ट चलते हैं, आपके ही ब्राउज़र में। पक्का जवाब, किसी की राय नहीं।",
  "how.way.screen.fields": "स्प्रेडशीट, एक बजट पाठ के ज़रिए।",
  "how.way.screen.how": "आप एक विंडो शेयर करते हैं। Clef उसकी तस्वीर देखता है।",
  "how.way.camera.fields": "काग़ज़ मोड़ना, एक नाव वाले पाठ के ज़रिए।",
  "how.way.camera.how": "Clef आपके काम की तस्वीर देखता है।",
  "how.way.voice.fields": "इंटरव्यू के जवाब, एक पाठ के ज़रिए।",
  "how.way.voice.how": "आपने जो कहा वह Saaras लिख लेता है। Prism हर बात जाँचता है।",
  "how.engineTitle": "कोच इंजन को कैमरे के बारे में कुछ पता नहीं है",
  "how.engineOne":
    "सारे नियम एक ही जगह रहते हैं, एक सादे स्टेट मशीन में, जिसमें नेटवर्क का कोई कोड है ही नहीं। हर अडैप्टर उसे एक ही शक्ल में चीज़ें देता है: काम दिख रहा है या नहीं, हर जाँच पास हुई या नहीं, यह किस ग़लती जैसा लगता है, और हमें कितना भरोसा है। इसलिए वेब ऐप और सर्वर इस बात पर कभी अलग राय नहीं रख सकते कि पास का मतलब क्या है।",
  "how.engineTwo": "फ़ैसले का नियम और उसके आँकड़े यहाँ हैं:",
  "how.engineAnd": "और",
  "how.engineEnd": "। एक लिंटिंग नियम किसी को भी ग़लती से उस पैकेज में नेटवर्क क्लाइंट इम्पोर्ट करने से रोकता है।",
  "how.whereSarvam": "हर Sarvam प्रोडक्ट कहाँ इस्तेमाल होता है",
  "how.sarvam.clef": "आपका काम देखकर हाँ या ना में जवाब देता है, प्रोबैबिलिटी के साथ",
  "how.sarvam.prism": "बोली गई बात जाँचता है, और छोटा कमांड पढ़ता है",
  "how.sarvam.saaras": "आपने जो कहा उसे लाइव लिखता है, मिली-जुली भाषा में भी",
  "how.sarvam.bulbul": "हर लाइन बोलता है, आपकी भाषा में",
  "how.sarvam.gemma": "आपकी स्क्रीन पढ़ता है और आपके सवाल का जवाब देता है",
  "how.sarvam.deepseek": "मुश्किल सवाल लेता है, रीज़निंग चालू रखकर",
  "how.sarvam.chat": "आप ऐसा कौशल बताएँ जो हमारे पास नहीं है, तो नया पाठ लिखता है",
  "how.sarvam.translate": "पाठ को बाक़ी दस भाषाओं में ले जाता है",
  "how.fastTitle": "सुधार इतना तेज़ क्यों आता है",
  "how.fastBody":
    "हर हल, हिंट और स्टेप की लाइन पहले से लिखी, पहले से अनुवादित और पहले से बोलकर रिकॉर्ड की जाती है। इसलिए जाँच का नतीजा आते ही सुधार पहले से ऑडियो के रूप में ब्राउज़र में मौजूद होता है और तुरंत बजने लगता है। सिर्फ़ खुले सवाल के लिए लाइव टेक्स्ट और लाइव आवाज़ चाहिए होती है।",
  "how.keyTitle": "आपकी की कभी आपके ब्राउज़र तक नहीं पहुँचती",
  "how.keyBody":
    "हर Sarvam कॉल हमारे सर्वर से होकर जाती है। लाइव सुनने वाला सॉकेट एक बार इस्तेमाल होने वाले साठ सेकंड के टिकट से चलता है, क्योंकि की ब्राउज़र के पास कभी नहीं होनी चाहिए। एक लिंटिंग नियम वेब ऐप को Sarvam क्लाइंट इम्पोर्ट करने ही नहीं देता।",
  "how.builtOn": "किस पर क्या बना है",
  "how.part.web": "Vercel पर Next.js, ताकि सर्वर के जागने से पहले ही पहला पाठ चलने लगे",
  "how.part.api": "Railway पर Node और Express, क्योंकि लाइव आवाज़ के लिए खुला रहने वाला सॉकेट चाहिए",
  "how.part.coach": "स्टेट मशीन, फ़ैसले का नियम, हिंट की सीढ़ी और चारों अडैप्टर",
  "how.part.sarvam": "टाइप किए हुए क्लाइंट, ख़र्च का लॉग और रीप्ले मोड",
  "how.part.shared": "स्कीमा, भाषाएँ, प्लान, और उन फ़ाइलों की सूची जिन्हें हम पढ़ने से मना करते हैं",
  "how.part.content": "पाठ, जाँचे हुए JSON के रूप में, जिन्हें बिल्ड खुद परखता है",
  "how.part.eval": "लेबल किए हुए सैंपल, रनर और सहेजे हुए नतीजे",
  "how.noClaim": "इस पेज पर सटीकता का कोई दावा नहीं है। मापे हुए आँकड़े, कमज़ोर वाले भी, यहाँ हैं:",
  "how.resultsPage": "नतीजे वाला पेज",

  "results.title": "नतीजे",
  "results.intro":
    "Koavo काम को सचमुच कितना देख पाता है और सवालों के कितने सही जवाब देता है। ये आँकड़े लेबल किए हुए सैंपल पर कोड चलाकर निकले हैं। कमज़ोर आँकड़े भी छापे गए हैं। जो चीज़ मापी नहीं गई, यह पेज अंदाज़ा लगाने के बजाय साफ़ कह देता है।",
  "results.answersTitle": "क्या यह सही जवाब देता है?",
  "results.answersSub":
    "स्क्रीनशॉट पर पूछे गए सवाल, असली जवाब वाले रास्ते से। पहली जाँच एक AI ने की, और जो ग़लत निकले उन्हें James ने देखा।",
  "results.notMeasured": "अभी मापा नहीं गया।",
  "results.asked": "कुल सवाल",
  "results.right": "सही",
  "results.wrongConfident": "ग़लत, और पूरे भरोसे के साथ",
  "results.unsure": "कहा कि पक्का नहीं",
  "results.missesBar": "यह तय मानक से चूक गया।",
  "results.missesBarBody":
    "{total} में से {wrong} जवाब भरोसे के साथ ग़लत दिए गए, यानी {rate}। मानक 5 प्रतिशत या उससे कम का था। भरोसे के साथ कहा गया ग़लत जवाब, जवाब न देने से बुरा है, इसलिए सामने के पेज पर वादा बढ़ाने से पहले यही आँकड़ा ठीक करना है।",
  "results.answeredNotDeclined": "जवाब दिया, मना नहीं किया",
  "results.medianTime": "औसत समय",
  "results.checkedByJames": "James ने जाँचे",
  "results.ofN": "{total} में से {n}",
  "results.howGraded": "जाँच कैसे हुई: पहली जाँच एक AI ने की, और जो ग़लत निकले उन्हें James ने देखा।",
  "results.byKind": "काम के हिसाब से",
  "results.byKindSub":
    "यही आँकड़ा तय करता है कि Koavo को क्या वादा करना चाहिए, इसलिए कमज़ोर वाला भी यहीं है।",
  "results.kind": "किस्म",
  "results.askedShort": "पूछे गए",
  "results.wrong": "ग़लत",
  "results.declinedNote":
    "जिस जवाब पर Koavo खुद क़ायम न रह सके, उसे वह तथ्य की तरह नहीं बोलता: वह कह देता है कि पक्का नहीं है और बताता है कि उसे क्या चाहिए। ऊपर उसे मना किया गया गिना गया है, ग़लत जवाब नहीं।",
  "results.answeredNote":
    "जवाब देने का मतलब सही होना नहीं है। इसका मतलब है कि Koavo उसे कहने को तैयार था। सही और ग़लत ही असली जाँच है, और सिर्फ़ उन चार को किसी व्यक्ति ने पढ़ा जो ग़लत निकले। जो पैंतीस सही बताए गए, उन्हें किसी ने नहीं पढ़ा।",
  "results.seeingTitle": "क्या यह आपका काम देख पाता है?",
  "results.seeingSub":
    "हर कौशल अलग से परखा जाता है। मानक ये हैं: ग़लत काम ज़्यादा से ज़्यादा 5% पास हो, सही काम कम से कम 85% दो बार देखने के अंदर पास हो, और जाँच का औसत समय 2 सेकंड या उससे कम रहे। इंटरव्यू को तस्वीरों से नहीं, लिखे हुए जवाबों से परखा जाता है, उसी इंजन और उन्हीं मानकों पर।",
  "results.skill": "कौशल",
  "results.samples": "सैंपल",
  "results.samplesLine": "{right} सही, {wrong} ग़लत",
  "results.passedWrong": "ग़लत काम पास हुआ",
  "results.passedRight": "सही काम पास हुआ",
  "results.saidCannotTell": "कहा कि बता नहीं सकता",
  "results.median": "औसत",
  "results.costACheck": "एक जाँच का ख़र्च",
  "results.clearsBar": "मानक पर खरा",
  "results.passed": "पास",
  "results.failed": "फ़ेल",
  "results.whereSamples": "सैंपल कहाँ से आए",
  "results.whereSamplesOne":
    "सैंपल हमने खुद बनाए हैं। बजट शीट के लिए 49 स्प्रेडशीट व्यू हमने रेंडर किए, और इंटरव्यू के 50 जवाब हमने लिखे। इनमें किसी और की शीट या किसी और का इंटरव्यू नहीं है, इसलिए ये आँकड़े सिर्फ़ यह बताते हैं कि चेकर सही कदम और दर्ज की गई ग़लती में फ़र्क़ कर पाता है या नहीं, असली सीखने वालों के बारे में कुछ नहीं। हर सैंपल को चलाने से पहले लेबल किया गया। आधे ट्यून सेट हैं, जिनसे चेक के शब्द तय हुए, और आधे गेट सेट, जो एक ही बार चलाए गए और सिर्फ़ मापे गए। पेपर बोट की अब भी एक भी फ़ोटो नहीं है।",
  "results.whereSamplesTwo":
    "जवाब वाले टेस्ट के स्क्रीनशॉट असली ग़लतियों वाले असली कोड से बनाए गए हैं, इस फ़ाइल से:",
  "results.whereSamplesThree":
    "। ये किसी की मशीन से लिए नहीं गए, बनाए गए हैं, इसलिए यह सेट दोबारा वैसा ही बन सकता है। पहले लिखे गए दस सवालों से जाँच के शब्द चुने गए थे, इसलिए वे ट्यून सेट हैं और उन्हें गेट सेट नहीं बनाया जा सकता।",
  "results.nextTitle": "आगे हम क्या जाँचेंगे",
  "results.nextSub": "अभी चलाया नहीं गया। इसमें से कुछ भी ऊपर कहीं नहीं गिना गया है।",
  "results.nextCamera": "क्या यह कैमरे से आपका काम देख पाता है?",
  "results.nextCameraBody":
    "अभी कोई लेबल की हुई तस्वीर ली ही नहीं गई, इसलिए यह चलाया नहीं गया। बिना तस्वीरों के चलाने का मतलब होता नतीजे गढ़ना, और रनर ऐसा करने से मना कर देता है। इसे ये मानक पार करने होंगे: ग़लत काम ज़्यादा से ज़्यादा 5% पास हो, सही काम कम से कम 85% दो बार देखने के अंदर पास हो, और जाँच का औसत समय 2 सेकंड या उससे कम रहे।",
  "results.captureStudio": "कैप्चर स्टूडियो में हर वह स्थिति लिखी है जिसकी तस्वीर चाहिए",
  "results.nextStranger": "क्या कोई अनजान व्यक्ति इसे चला पाता है।",
  "results.nextStrangerBody":
    "छह लोग, तीन लैपटॉप पर और तीन फ़ोन पर, हमारी किसी मदद के बिना एक पाठ पूरा करें। यह तय हुआ था पर किया नहीं गया। ऊपर के सारे आँकड़े अपने आप चलने वाले रन से और उसी व्यक्ति से आए हैं जिसने इसे बनाया, इसलिए इनमें से कुछ भी यह सबूत नहीं है कि यह किसी और के लिए काम करता है।",
  "results.nextByHand": "पचासों जवाब हाथ से पढ़ना।",
  "results.nextByHandBody":
    "जाँच एक AI ने की और जिन चार को उसने ग़लत कहा, उन्हें James ने देखा। जो पैंतीस सही बताए गए, उन्हें किसी व्यक्ति ने नहीं पढ़ा।",
  "results.nextMisleads": "क्या ग़लत जवाब सचमुच किसी को भटकाता है।",
  "results.nextMisleadsBody":
    "वे चार काग़ज़ पर ग़लत हैं। ऐसा जवाब मिलने के बाद सीखने वाला आगे क्या करता है, यह देखा नहीं गया है।",
  "results.nextFinish": "कितने लोग बिना मदद के पाठ पूरा करते हैं।",

  "work.title": "मेरे काम में मदद",
  "work.intro": "एक विंडो शेयर कीजिए और काम करते-करते मुझसे बात कीजिए। मैं देखूँगा और बोलकर जवाब दूँगा।",
  "work.bestAt": "कोड, टर्मिनल और डिज़ाइन टूल में सबसे अच्छा।",
  "work.bestAtBody":
    "50 टेस्ट सवाल: 35 सही, 4 ग़लत, और 11 में इसने अंदाज़ा लगाने के बजाय कहा कि पक्का नहीं है। स्प्रेडशीट इसकी कमज़ोरी है, दस में से सिर्फ़ तीन सही।",
  "work.checkIt": "यह जो भी बताए, उसे जाँच लीजिए।",
  "work.checkItBody":
    "50 में से 4 जवाब ग़लत यानी 8 प्रतिशत, और हम 5 प्रतिशत या कम चाहते थे, इसलिए यह हमारे अपने मानक से चूक गया। वे चारों पूरे भरोसे के साथ कहे गए थे। जाँच कैसे हुई: पहली जाँच एक AI ने की, और जो ग़लत निकले उन्हें James ने देखा।",
  "work.seeNumbers": "आँकड़े देखिए",
  "work.canCannot": "मैं क्या कर सकता हूँ और क्या नहीं",
  "work.canCannotBody":
    "आप जो विंडो शेयर करते हैं, मैं उसे देख सकता हूँ और आपसे बात कर सकता हूँ। मैं आपके कंप्यूटर पर क्लिक, टाइप या कोई बदलाव नहीं कर सकता। आपकी स्क्रीन की तस्वीरें देखकर तुरंत हटा दी जाती हैं। एक ही विंडो या टैब शेयर कीजिए, पूरी स्क्रीन कभी नहीं।",
  "work.whatWorkingOn": "आप किस पर काम कर रहे हैं? इससे बहुत मदद मिलती है।",
  "work.contextPlaceholder": "एक React फ़ॉर्म जो सबमिट नहीं हो रहा",
  "work.howHelp": "मैं कैसे मदद करूँ?",
  "work.teachMe": "मुझे सिखाइए",
  "work.justTell": "बस बता दीजिए",
  "work.shareAndStart": "विंडो शेयर करके शुरू करें",
  "work.watchingOne": "एक विंडो देखी जा रही है",
  "work.letMeTalk": "मुझे बोलने दीजिए",
  "work.mute": "आवाज़ बंद",
  "work.unmute": "आवाज़ चालू",
  "work.connectFolder": "मेरा फ़ोल्डर जोड़िए",
  "work.filesConnected": "{n} फ़ाइलें जुड़ी हैं",
  "work.floatPanel": "पैनल अलग कीजिए",
  "work.watchQuietly": "चुपचाप देखते रहिए",
  "work.stop": "रोकिए",
  "work.yesHelp": "हाँ, मदद कीजिए",
  "work.noThanks": "रहने दीजिए",
  "work.leftAlone": "जान-बूझकर छोड़ी गईं: {files}। की और इग्नोर की गई फ़ाइलें कभी नहीं पढ़ी जातीं।",
  "work.andMore": "और {n} और",
  "work.looking": "आपकी स्क्रीन देखी जा रही है",
  "work.didThatWork": "क्या उससे काम बना?",
  "work.yesFixed": "हाँ, ठीक हो गया",
  "work.orAskAgain": "या मुझसे फिर पूछ लीजिए।",
  "work.typeQuestion": "सवाल लिखिए",
  "work.askPlaceholder": "यह क्यों नहीं चल रहा?",
  "work.ask": "पूछिए",
  "work.sawError": "मुझे एक एरर दिख रहा है। मदद करूँ?",
  "work.askAboutError": "मेरी स्क्रीन पर एक एरर दिख रहा है। क्या ग़लत है और इसे कैसे ठीक करूँ?",
  "work.noScreen": "मुझे आपकी स्क्रीन नहीं दिख रही। पहले एक विंडो शेयर कीजिए।",
  "work.pausedToday": "यह अभी रोका हुआ है।",
  "work.couldNot": "अभी मैं यह समझ नहीं पाया।",
  "work.lostConnection": "कनेक्शन टूट गया। थोड़ी देर में फिर कोशिश कीजिए।",
  "work.noSharing":
    "स्क्रीन शेयर शुरू नहीं हो पाई। फ़ोन के ब्राउज़र स्क्रीन शेयर नहीं कर सकते, इसलिए इसे लैपटॉप पर खोलिए, या अपना सवाल लिख दीजिए।",
  "work.timings":
    "{total}s में जवाब · फ़्रेम {frame}s · भेजने में {upload}s · स्क्रीन पढ़ने में {model}s · जाँच में {check}s · बोलने में {speak}s",
  "panel.lookAt": "यहाँ देखिए:",
  "panel.copy": "कॉपी",
  "panel.careful": "सावधान: इससे चीज़ें बदलेंगी या हटेंगी। चलाने से पहले पढ़ लीजिए।",
  "panel.notConfirmed": "मैं इसे आपकी स्क्रीन से पक्का नहीं कर सका, इसलिए इसे अंदाज़ा ही मानिए।",
};

const ta: Dictionary = {
  "nav.skills": "திறன்கள்",
  "nav.today": "இன்று",
  "nav.progress": "முன்னேற்றம்",
  "nav.work": "என் வேலையில் உதவு",
  "nav.learnAnything": "எதையும் கற்றுக்கொள்",
  "nav.results": "முடிவுகள்",

  "home.tagline": "நீங்கள் வேலை செய்வதைப் பார்த்து சரியாகச் செய்ய உதவுகிறது.",
  "home.secondLine": "AI உங்களுக்காகச் செய்யும். Koavo நீங்களே செய்யக் கற்றுத் தருகிறது.",
  "home.buildPage": "இப்போதே ஒரு வலைப்பக்கம் உருவாக்குங்கள்",
  "home.helpWithWork": "என் வேலையில் உதவுங்கள்",
  "home.getPaper": "ஒரு தாள் எடுங்கள்",
  "home.phoneNote": "ஒரு A4 தாள், உங்கள் கேமரா. பத்து நிமிடம். பதிவு தேவையில்லை.",
  "home.laptopNote": "எதுவும் நிறுவ வேண்டாம், பதிவு வேண்டாம். தொலைபேசியில் தாளில் தொடங்குங்கள்.",
  "home.whichLanguage": "நான் எந்த மொழியில் பேச வேண்டும்?",
  "home.oneCoach": "நீங்கள் என்ன செய்தாலும், ஒரே பயிற்சியாளர்",
  "home.oneCoachBody":
    "இதே இயந்திரம் வலைப்பக்கத்தையும், தாளையும், விரிதாளையும் சரிபார்க்கிறது. உங்கள் வேலையைப் பார்க்கும் முறை மட்டுமே மாறுகிறது.",
  "home.caught": "கண்டுபிடித்தது:",
  "home.seeSkill": "இந்தத் திறனைப் பாருங்கள்",
  "home.startWithPage": "ஒரு வலைப் பக்கத்துடன் தொடங்குங்கள்",
  "home.allSkills": "எல்லாத் திறன்களையும் பார்க்க",
  "home.willNotPass": "உறுதியாகப் பார்க்க முடியாத படியை அது சரி எனச் சொல்லாது",

  "way.code": "குறியீடு",
  "way.camera": "கேமரா",
  "way.screen": "திரை",
  "way.voice": "குரல்",

  "footer.cannotTouch":
    "Koavo பார்க்கும், பேசும். உங்கள் கணினியில் சொடுக்கவோ, தட்டச்சு செய்யவோ, எதையும் மாற்றவோ அதனால் முடியாது.",
  "footer.howItWorks": "இது எப்படி வேலை செய்கிறது",
  "footer.privacy": "தனியுரிமை",
  "footer.terms": "விதிமுறைகள்",
  "footer.contact": "தொடர்பு",
  "footer.signIn": "உள்நுழைக",

  "common.loading": "ஏற்றப்படுகிறது",
  "common.start": "இந்தத் திறனைத் தொடங்குங்கள்",
  "common.steps": "படிகள்",
  "common.minutes": "நிமிடங்கள்",
  "common.notMeasured": "இன்னும் அளக்கப்படவில்லை",
  "wake.slow": "பயிற்சியாளர் இன்னும் விழித்துக்கொண்டிருக்கிறார். பாடங்கள் ஏற்கெனவே வேலை செய்கின்றன.",
  "hero.broken": "எங்கள் முகப்புப் பக்கம் உடைந்துள்ளது. சரிசெய்யுங்கள்.",
  "hero.filename": "index.html",
  "hero.editorLabel": "உடைந்த HTML வரி. பக்கத்தைச் சரிசெய்ய இதைத் திருத்துங்கள்.",
  "hero.prompt": "ஒரு எழுத்து விடுபட்டுள்ளது. அதைக் கண்டுபிடியுங்கள்.",
  "hero.tapPrompt": "விடுபட்ட எழுத்தைத் தட்டுங்கள்:",
  "hero.fixedNote": "சரியாகிவிட்டது. உங்கள் உலாவியில் ஒரு உண்மையான சோதனை இதைச் சரிபார்த்தது.",
  "hero.previewBroken": "தலைப்பு மூடப்படவே இல்லை, அதனால் கீழுள்ள பக்கம் அதற்குள் சென்றுவிடுகிறது.",
  "hero.wellDone": "அவ்வளவுதான். நீங்கள் ஒரு உண்மையான பிழையைச் சரிசெய்துவிட்டீர்கள்.",
  "hero.skip": "விட்டுவிடுங்கள், தளத்தைக் காட்டுங்கள்",
  "hero.whatIsIt": "கோவோ நீங்கள் வேலை செய்வதைப் பார்த்து, எதைச் சரிசெய்ய வேண்டும் எனச் சொல்கிறது. வீடியோ அல்ல, வினாடி வினா அல்ல.",
  "coach.stepOf": "படி {n} / {total}",
  "coach.yourHtml": "உங்கள் HTML",
  "coach.yourPage": "உங்கள் பக்கம்",
  "coach.stuck": "எனக்கு உதவி வேண்டும்",
  "coach.anotherHint": "இன்னொரு துப்பு",
  "coach.checkedCorrect": "சரிபார்க்கப்பட்டது, சரியாக உள்ளது.",
  "coach.soundOn": "ஒலி இயக்கத்தில்",
  "coach.soundOff": "ஒலி நிறுத்தம்",
  "coach.builtIt": "நீங்கள் ஒரு வலைப் பக்கத்தை உருவாக்கிவிட்டீர்கள்.",
  "coach.pageNote": "நீங்கள் எழுதும் பக்கத்தின் நேரடிக் காட்சி.",
  "coach.emptyPage": "பக்கம் இன்னும் காலியாக உள்ளது. நீங்கள் எழுதுவது இங்கே தெரியும்.",
  "lang.machineNote": "இயந்திர மொழிபெயர்ப்பு, தாய்மொழி பேசுபவர் இன்னும் சரிபார்க்கவில்லை.",
  "hero.fixedHeadline": "நீங்கள் சரிசெய்துவிட்டீர்கள். இதுதான் Koavo.",
  "hero.liveCheck": "உண்மையான சோதனை உங்கள் உலாவியிலேயே இதைச் சரிபார்த்தது.",
  "promise.lesson": "உண்மையான பாடம், கற்பனை அல்ல.",
  "promise.lessonSub": "ஒவ்வொரு சோதனையும் தொடங்கும் முன்பே எழுதப்படுகிறது.",
  "promise.notForYou": "உங்கள் வேலையை அது செய்து தராது.",
  "promise.notForYouSub": "ஒரு துப்பு, பிறகு பெரிய துப்பு, பிறகு ஓர் எடுத்துக்காட்டு.",
  "promise.cannotTell": "தெரியவில்லை என்றால் அதைச் சொல்லிவிடும்.",
  "promise.cannotTellSub": "பார்க்க முடியாத படிநிலை ஒருபோதும் தேர்ச்சி அல்ல.",
  "promise.proves": "உங்களால் முடியும் என்பதை நிரூபிக்கிறது.",
  "promise.provesSub": "கடைசி வேலை நினைவிலிருந்து, எந்த உதவியும் இல்லாமல்.",
  "boat.drag": "படகை இழுத்துப் பாருங்கள்.",
  "boat.folds": "அது உங்கள் வேலையைப் பார்க்கும் ஒவ்வொரு வழிக்கும் ஒரு மடிப்பு.",
  "lang.handNote": "ஹிந்தி இயந்திரத்தால் மொழிபெயர்க்கப்பட்டு, பின்னர் கையால் மீண்டும் எழுதப்பட்டது. தாய்மொழி பேசுபவர் இன்னும் சரிபார்க்கவில்லை.",
};

const dictionaries: Record<UiLanguage, Dictionary> = { en, hi, ta };

/** Every key, so a test can prove nothing is missing. */
export const uiKeys: readonly string[] = Object.keys(en);

/** The script a language is written in, so the right font is used. */
export const uiScript: Record<UiLanguage, string> = {
  en: "font-sans",
  hi: "font-devanagari",
  ta: "font-tamil",
};

/**
 * How much of the interface a language actually has, counted against English.
 *
 * This exists so a half translated language cannot quietly ship. Falling back
 * key by key put a Tamil menu on top of an English page, which reads worse
 * than English does and hides how much is missing.
 */
export function uiCoverage(languageId: string): number {
  if (!isUiLanguage(languageId)) return 0;
  const dictionary = dictionaries[languageId];
  const have = uiKeys.filter((key) => dictionary[key] !== undefined).length;
  return uiKeys.length === 0 ? 1 : have / uiKeys.length;
}

/**
 * The language the interface is really written in. A language we have not
 * finished shows as English, whole, with a note saying so. Whichever lessons
 * and voice a learner picked are unaffected: this is about our own pages.
 */
export function interfaceLanguage(languageId: string): UiLanguage {
  return uiCoverage(languageId) === 1 && isUiLanguage(languageId) ? languageId : "en";
}

/** True when a learner asked for a language and is being shown English. */
export function showsEnglishInstead(languageId: string): boolean {
  return languageId !== "en" && interfaceLanguage(languageId) === "en";
}

export function textFor(languageId: string): (key: string) => string {
  const dictionary = dictionaries[interfaceLanguage(languageId)];
  return (key: string) => dictionary[key] ?? en[key] ?? key;
}

export { dictionaries };
