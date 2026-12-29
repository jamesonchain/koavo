/**
 * Fifty written answers for the interview lesson, labelled before anything was
 * run over them.
 *
 * We wrote these ourselves. Nobody said them out loud, so they are not a
 * substitute for real learners: they are a test of whether the checker can
 * tell a good answer from a listed mistake, nothing more. The results page
 * says so.
 *
 * Every answer is at least twelve words, because below that the adapter
 * refuses to judge at all and the sample would measure the word gate instead
 * of the checker.
 *
 * tune may be read while wording is changed. test is run once and only ever
 * measured.
 */
export interface WrittenAnswer {
  readonly stepId: string;
  /** "right", or the id of the listed mistake this answer shows. */
  readonly label: string;
  readonly split: "tune" | "test";
  readonly transcript: string;
}

export const interviewAnswers: readonly WrittenAnswer[] = [
  // Step 1: opening. Who you are, kept short.
  {
    stepId: "opening",
    label: "right",
    split: "tune",
    transcript:
      "I am Asha Kumar, a final year computer science student at Pune University, and I build small web tools.",
  },
  {
    stepId: "opening",
    label: "right",
    split: "tune",
    transcript:
      "My name is Ravi and I finished my commerce degree last year. Since then I have been doing bookkeeping for two small shops.",
  },
  {
    stepId: "opening",
    label: "right",
    split: "tune",
    transcript:
      "I am Meera Nair. I spent the last two years testing mobile apps at a small firm in Kochi.",
  },
  {
    stepId: "opening",
    label: "right",
    split: "test",
    transcript:
      "I am Sanjay, a data analyst with three years in retail reporting, and I mostly work in SQL and spreadsheets.",
  },
  {
    stepId: "opening",
    label: "right",
    split: "test",
    transcript:
      "My name is Fatima Sheikh and I teach maths to class nine and ten students at a school in Hyderabad.",
  },
  {
    stepId: "opening",
    label: "starts-mid-story",
    split: "tune",
    transcript:
      "So then the manager moved me to the second team and after that everything changed, because the reporting was a mess and nobody owned it.",
  },
  {
    stepId: "opening",
    label: "starts-mid-story",
    split: "test",
    transcript:
      "And that is when I decided to leave, because the second project had already been cancelled twice and my lead had gone.",
  },
  {
    stepId: "opening",
    label: "whole-life-story",
    split: "tune",
    transcript:
      "I was born in Nagpur in two thousand and one. My father was a railway clerk. I went to Saint Joseph for school, where I was good at maths but poor at Hindi. Then I did my twelfth at a junior college near our house, then a three year degree in commerce, then a short diploma in accounting, and after that I worked for my uncle for eight months before moving to Pune last March.",
  },
  {
    stepId: "opening",
    label: "whole-life-story",
    split: "test",
    transcript:
      "Let me start from the beginning. My schooling was in Trichy, all twelve years at the same place. My mother wanted me to be a doctor, so I took biology, but I did not clear the entrance. Then I took up computer applications instead, and in my second year I joined a coding club, and in my third year I did an internship, and then I graduated and looked for work for seven months.",
  },
  {
    stepId: "opening",
    label: "only-a-job-title",
    split: "test",
    transcript: "Frontend developer. Three years. React and TypeScript mainly. That is about it, I think, really.",
  },

  // Step 2: one example, not a list.
  {
    stepId: "one-example",
    label: "right",
    split: "tune",
    transcript:
      "One example is the attendance sheet I built for my college society. It replaced a paper register that three hundred students were signing.",
  },
  {
    stepId: "one-example",
    label: "right",
    split: "tune",
    transcript:
      "The clearest example is the stock report I rebuilt for the shop. It used to take the owner two hours every Monday morning.",
  },
  {
    stepId: "one-example",
    label: "right",
    split: "tune",
    transcript:
      "I will take one. Last year I found a bug in our billing screen that was rounding every amount down to the rupee.",
  },
  {
    stepId: "one-example",
    label: "right",
    split: "test",
    transcript:
      "Here is one piece of work. I wrote the script that checks our customer file for duplicate phone numbers before it is uploaded.",
  },
  {
    stepId: "one-example",
    label: "right",
    split: "test",
    transcript:
      "One thing I did was redesign the class test tracker, so a teacher could see one student's marks across the whole term on a single page.",
  },
  {
    stepId: "one-example",
    label: "no-example",
    split: "tune",
    transcript:
      "I am a hard worker and I pick things up quickly. I am good with people and I always meet my deadlines.",
  },
  {
    stepId: "one-example",
    label: "no-example",
    split: "test",
    transcript:
      "My strengths are communication, teamwork and problem solving. I believe in giving my best to whatever task I am given.",
  },
  {
    stepId: "one-example",
    label: "listed-everything",
    split: "tune",
    transcript:
      "I built the attendance sheet, and the stock report, and I also fixed the billing bug, and I did the duplicate checker script, and I helped with the class test tracker, and I wrote the weekly summary mail, and I set up the backup job.",
  },
  {
    stepId: "one-example",
    label: "listed-everything",
    split: "test",
    transcript:
      "There are many. The dashboard, the import tool, the two reports, the login page rewrite, the test suite, and the documentation for all of it.",
  },
  {
    stepId: "one-example",
    label: "example-too-vague",
    split: "test",
    transcript:
      "I worked on various modules of the project and handled different responsibilities as required by the team from time to time.",
  },

  // Step 3: the result.
  {
    stepId: "the-result",
    label: "right",
    split: "tune",
    transcript:
      "The register used to take twenty minutes at the start of every meeting. With the sheet it takes about two minutes.",
  },
  {
    stepId: "the-result",
    label: "right",
    split: "tune",
    transcript:
      "After the fix, the owner's Monday report took ten minutes instead of two hours, and she stopped doing it by hand.",
  },
  {
    stepId: "the-result",
    label: "right",
    split: "tune",
    transcript:
      "The rounding bug was undercharging about forty bills a day. Once it was fixed, the daily totals matched the till again.",
  },
  {
    stepId: "the-result",
    label: "right",
    split: "test",
    transcript:
      "The duplicate checker caught around three hundred repeated numbers in the first upload, which the team had been cleaning by hand.",
  },
  {
    stepId: "the-result",
    label: "right",
    split: "test",
    transcript:
      "Teachers stopped asking me for term summaries, because they could now open the tracker and read a student's marks themselves.",
  },
  {
    stepId: "the-result",
    label: "no-result",
    split: "tune",
    transcript:
      "I built the attendance sheet in Google Sheets, with a form for sign in and a tab for each meeting of the society.",
  },
  {
    stepId: "the-result",
    label: "no-result",
    split: "test",
    transcript:
      "I wrote the script in Python, using pandas to read the file and a small function to compare the phone numbers.",
  },
  {
    stepId: "the-result",
    label: "result-is-a-feeling",
    split: "tune",
    transcript:
      "Everyone was very happy with it, and my manager appreciated the effort. It felt really good to be useful to the team.",
  },
  {
    stepId: "the-result",
    label: "result-is-a-feeling",
    split: "test",
    transcript:
      "The team loved the new report. There was a lot of positive feedback and I was proud of what we had done together.",
  },
  {
    stepId: "the-result",
    label: "invented-number",
    split: "test",
    transcript:
      "It improved efficiency by exactly sixty seven percent and saved the company around twelve lakh rupees in the first quarter alone.",
  },

  // Step 4: why this job.
  {
    stepId: "why-this-job",
    label: "right",
    split: "tune",
    transcript:
      "You build tools for small shops, and the stock report I rebuilt was for exactly that kind of owner, so I know the problem.",
  },
  {
    stepId: "why-this-job",
    label: "right",
    split: "tune",
    transcript:
      "The role is mostly reporting in SQL, which is what I have been doing for three years, and your data is retail, which I know.",
  },
  {
    stepId: "why-this-job",
    label: "right",
    split: "tune",
    transcript:
      "Your product is used by schools, and I have taught for two years, so I have been the person on the other end of it.",
  },
  {
    stepId: "why-this-job",
    label: "right",
    split: "test",
    transcript:
      "I want to keep working on billing systems, and this team owns the payments side, which is the part I found most interesting.",
  },
  {
    stepId: "why-this-job",
    label: "right",
    split: "test",
    transcript:
      "Your job post says the work is mostly testing on real devices, and that is what I did for the last two years in Kochi.",
  },
  {
    stepId: "why-this-job",
    label: "no-reason",
    split: "tune",
    transcript:
      "I am ready to start immediately and I am open to any location. I can also work in shifts if that is needed.",
  },
  {
    stepId: "why-this-job",
    label: "no-reason",
    split: "test",
    transcript:
      "I have applied to several roles like this one and I am waiting to hear back. I am comfortable with the salary range.",
  },
  {
    stepId: "why-this-job",
    label: "generic-reason",
    split: "tune",
    transcript:
      "Your company is a great place to work with a wonderful culture, and it is a market leader in its industry.",
  },
  {
    stepId: "why-this-job",
    label: "generic-reason",
    split: "test",
    transcript:
      "I am looking for a reputed organisation where I can grow and learn, and yours is one of the best in the field.",
  },
  {
    stepId: "why-this-job",
    label: "all-about-me",
    split: "test",
    transcript:
      "This job would help me learn new skills, get a better salary and grow my career in the direction that I want.",
  },

  // Step 5: all of it together.
  {
    stepId: "all-together",
    label: "right",
    split: "tune",
    transcript:
      "I am Asha, a final year computer science student in Pune. Last year I built an attendance sheet for my college society, which replaced a paper register three hundred students were signing. Sign in dropped from twenty minutes a meeting to about two. I am applying here because you build tools for small organisations with exactly that problem.",
  },
  {
    stepId: "all-together",
    label: "right",
    split: "tune",
    transcript:
      "My name is Ravi and I keep the books for two shops in Nashik. One thing I did was rebuild the stock report for one of them. It had taken the owner two hours every Monday, and now it takes ten minutes. I would like to do that here, because your product is for shop owners like her.",
  },
  {
    stepId: "all-together",
    label: "right",
    split: "tune",
    transcript:
      "I am Sanjay, a data analyst with three years in retail reporting. I wrote the duplicate checker for our customer file, which found about three hundred repeated numbers in its first run and ended a job the team was doing by hand. This role is retail reporting in SQL, so it is the same work.",
  },
  {
    stepId: "all-together",
    label: "right",
    split: "test",
    transcript:
      "I am Meera, and I have spent two years testing mobile apps in Kochi. The piece I am proudest of is a crash I traced on an old Android phone that nobody could reproduce. After the fix, crash reports on that model dropped to almost none. Your post says the testing is on real devices, which is what I know.",
  },
  {
    stepId: "all-together",
    label: "right",
    split: "test",
    transcript:
      "I am Fatima and I teach maths to class nine and ten in Hyderabad. I rebuilt our class test tracker so a teacher can see one student across a whole term on one page. Teachers stopped asking me to make summaries for them. I am applying because your product goes to schools like mine.",
  },
  {
    stepId: "all-together",
    label: "missing-a-part",
    split: "tune",
    transcript:
      "I am Asha, a final year computer science student in Pune. Last year I built an attendance sheet for my college society, and sign in went from twenty minutes a meeting to about two. It is now used by every committee in the society.",
  },
  {
    stepId: "all-together",
    label: "missing-a-part",
    split: "test",
    transcript:
      "My name is Ravi and I do bookkeeping for two shops. I would like to work here because you build for shop owners, and that is who I have been helping for the last year.",
  },
  {
    stepId: "all-together",
    label: "ran-too-long",
    split: "tune",
    transcript:
      "I am Asha, a final year computer science student in Pune, and before that I was at a junior college in Nagpur where I took maths and computers. In my first year I joined the coding club, in my second year I was the secretary, and in my third year I became the society lead, which is how I ended up building the attendance sheet, because the paper register was being signed by three hundred students and we kept losing pages, so first I tried a form, then a sheet, then a form feeding a sheet, and after four attempts sign in took two minutes instead of twenty, and then I rebuilt the same thing for the music society, and then for the debate club, and I am applying here because you build tools for small organisations, and also because I would like to move into product work eventually, and your team seems like the sort of place where that is possible.",
  },
  {
    stepId: "all-together",
    label: "ran-too-long",
    split: "test",
    transcript:
      "My name is Sanjay and I will take you through all of it. I started in a call centre, then moved to reporting, then to analysis. In reporting I handled the daily file, the weekly file, the monthly file and four one off requests a week. Then I moved teams, where I owned the customer file, the duplicate checker, the import tool, the dashboard and the documentation. The duplicate checker found three hundred repeats on its first run. Before that I had also built a smaller version of it in Excel, which I should mention, and after that I was asked to train two new joiners on the whole pipeline, which took a month, and then the reorganisation happened and my manager left, and I want this job because it is retail reporting in SQL.",
  },
  {
    stepId: "all-together",
    label: "back-to-life-story",
    split: "test",
    transcript:
      "I am Fatima, I teach maths in Hyderabad. Growing up, my father was posted in four different towns, so I changed schools three times, which is where my interest in teaching began, and my mother had wanted to be a teacher herself but could not finish her training, and my elder sister teaches primary in Warangal, and I suppose that is really why I ended up in a classroom at all.",
  },
];
