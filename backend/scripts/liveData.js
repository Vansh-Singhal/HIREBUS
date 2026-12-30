// Demo data for the live site. The roles are modelled on openings these companies really
// had in 2026, described in our own words. None of the companies has anything to do with
// this site, so each is marked `isDemo` and the pages say so. The people are invented.
import { students } from "./seedData.js";

export { students };

export const recruiters = [
    { fullname: "Meera Kulkarni", email: "recruiter@nextstop.example", contact: "+91 90000 00001" }
];

const DAY = 24;
// Few postings outside the United States name a salary. "(est.)" marks our own estimate, from pay
// that people report in public. The figures without it come from the companies' postings.

const listed = [
    {
        name: "Google", website: "https://www.google.com/about/careers/applications/", location: "Bengaluru, India",
        description: "Search, Android, Maps, YouTube and a cloud platform, used by billions of people. The teams in Bengaluru and Hyderabad work on payments, databases and mobile, among much else.",
        gallery: [
            { file: "google-1.webp", caption: "Illustration: paying at a shop counter with a phone" },
            { file: "google-2.webp", caption: "Illustration: one table, stored in many places" }
        ],
        jobs: [
            { title: "Software Engineer III, Full Stack, Google Pay", jobType: "Full-time", salary: "₹60–85 LPA (est.)", experience: "2+ years", hoursAgo: 2, requirements: ["A bachelor's degree, or the same knowledge gained at work", "2 years of building software, or 1 year with an advanced degree", "2 years across the back end (Java, Python, Go or C++) and the front end", "Useful: BigQuery, Spanner or Compute Engine"], description: "Work on the payments people make without thinking: tapping a phone in a shop, or letting the browser fill in a card. You'll build features from the database to the screen.\n\nA normal week mixes writing code, reviewing other people's, and joining design reviews where the team picks between technologies. When something breaks, you help trace it to its source, whether that is the network, the hardware or last Tuesday's release." },
            { title: "Software Engineer III, Cloud Bigtable", jobType: "Full-time", salary: "₹65–90 LPA (est.)", experience: "2+ years", hoursAgo: 3 * DAY, requirements: ["2 years of software development in C++", "Data structures, algorithms and software design", "Useful: storage engines or large NoSQL systems", "Useful: consensus protocols, consistency and replication"], description: "Bigtable is a database that holds enormous tables and still answers in milliseconds. You'll write the C++ at its centre: how data is stored, and how a query is spread over many machines.\n\nYou'll own a part of the system from start to finish. That means writing the design, measuring its speed at scale, and taking turns on call for a service that other products depend on." },
            { title: "Software Engineer III, Android", jobType: "Full-time", salary: "₹60–85 LPA (est.)", location: "Hyderabad, India", experience: "2+ years", hoursAgo: 8 * DAY, requirements: ["2 years of building Android apps", "2 years of software development, or 1 year with an advanced degree", "Useful: experience making apps accessible", "Useful: designing APIs or microservices"], description: "Build Android features for Google's payments team, for phones of every size, age and price. The work covers the app itself and the services it talks to.\n\nYou'll design a feature with the people around you, ship it in small steps, and watch how it behaves for real users before the next one." }
        ]
    },
    {
        name: "Microsoft", website: "https://careers.microsoft.com/", location: "Hyderabad, India",
        description: "Windows, Azure, Microsoft 365 and the tools many developers use every day. Hyderabad is home to one of its largest engineering centres outside the United States.",
        gallery: [
            { file: "microsoft-1.webp", caption: "Illustration: a team talking across time zones" },
            { file: "microsoft-2.webp", caption: "Illustration: services running in the cloud" }
        ],
        jobs: [
            { title: "Software Engineer II, Delivery Platforms", jobType: "Full-time", salary: "₹45–60 LPA (est.)", experience: "7+ years", hoursAgo: 7, requirements: ["7 years with a language such as C#, Python or TypeScript", "3 years of running business applications on Azure, Dynamics 365 or Microsoft 365", "Useful: AI agents, or engineering with AI tools", "Useful: DevSecOps and cloud operations"], description: "Microsoft's consulting teams run thousands of customer projects. You'll build the platforms and AI agents that help them plan the work, deliver it and see how it is going.\n\nYou'll take a service from a rough need to something that runs every day: design, code, tests, release, and the monitoring that tells you it is healthy." },
            { title: "Software Engineer, Microsoft 365 Collaboration", jobType: "Full-time", salary: "₹45–65 LPA (est.)", experience: "8+ years", hoursAgo: 5 * DAY, requirements: ["8 years in software, network, service or systems engineering", "5 years of running Exchange Online and Teams", "PowerShell, Python or JavaScript", "Azure services such as Monitor, Logic Apps and Function Apps"], description: "Look after the email and Teams that Microsoft itself runs on. You'll try new features before customers get them, and tell the product teams what doesn't hold up.\n\nMuch of the work is removing work: scripts that fix known problems on their own, and data that shows a fault before anyone reports it." }
        ]
    },
    {
        name: "Amazon", website: "https://www.amazon.jobs/", location: "Hyderabad, India",
        description: "An online shop, the logistics behind it, and the cloud platform that grew out of both. Engineers in India work on everything from search and checkout to delivery.",
        gallery: [
            { file: "amazon-1.webp", caption: "Illustration: parcels on their way through a sorting centre" },
            { file: "amazon-2.webp", caption: "Illustration: the last kilometre" }
        ],
        jobs: [
            { title: "Software Development Engineer, Shipping and Regions", jobType: "Full-time", salary: "₹40–65 LPA (est.)", experience: "3+ years", hoursAgo: 11, requirements: ["Designing and running distributed services", "Clear API design and documentation", "Useful: features built on large language models", "Reviewing code and helping others improve"], description: "Can this parcel go to that address, how, and by when? Your team answers that for every shopper, from the first page to checkout, and follows the rules of each country.\n\nYou'll build services that must stay fast and correct under heavy load, and AI tools that explain and debug shipping rules. Partner teams build on your work, so good interfaces and guides count as much as the code." },
            { title: "Systems Development Engineer Intern", jobType: "Internship", salary: "₹80K–1.2L a month (est.)", location: "Bengaluru, India", experience: "Students", hoursAgo: 30, requirements: ["Studying for a bachelor's or master's in computer science or a related field", "The basics of a language such as Java, C++ or Python", "Operating systems, algorithms and object-oriented design", "Useful: distributed systems and relational databases"], description: "Spend your internship on software that runs across many machines, next to engineers who do this every day. You'll help design it, build it, and keep it running.\n\nThe internship is full-time, so it can't overlap with classes. Interns can be placed in Bengaluru, Chennai, Hyderabad or Gurugram." }
        ]
    },
    {
        name: "Adobe", website: "https://careers.adobe.com/", location: "Noida, India",
        description: "The company behind Photoshop, Illustrator, Acrobat and the PDF. Noida and Bengaluru are two of its largest engineering sites.",
        gallery: [
            { file: "adobe-1.webp", caption: "Illustration: drawing a curve, one handle at a time" },
            { file: "adobe-2.webp", caption: "Illustration: colours, pages and proofs on a desk" }
        ],
        jobs: [
            { title: "Software Development Engineer, Full Stack and AI", jobType: "Full-time", salary: "₹32–50 LPA (est.)", experience: "4+ years", hoursAgo: 20, requirements: ["React or Vue, with TypeScript", "Node.js services, with Redis, Kafka and Docker", "Building features on large language models", "4 years at a company that makes its own product"], description: "Build web tools for creative work, with AI where it saves people time. You'll move between the interface and the services behind it in the same week.\n\nYou'll plan features with product managers, designers and quality engineers, then follow them through design, code review, release and the first real traffic." },
            { title: "Software Development Engineer 3", jobType: "Full-time", salary: "₹30–48 LPA (est.)", experience: "2+ years", hoursAgo: 9 * DAY, requirements: ["A bachelor's degree in computer science", "2 years of software development", "Designing for speed and heavy load", "Care for testing and code review"], description: "Take part in every step of making software that millions of people open each morning: working out what is needed, designing it, writing it, and putting it into their hands.\n\nExpect to spend real time on performance. A tool that people draw or write with has to keep up with them." }
        ]
    },
    {
        name: "Meta", website: "https://www.metacareers.com/", location: "Bengaluru, India",
        description: "Facebook, Instagram, WhatsApp and Messenger, along with headsets and smart glasses. Its engineering office in Bengaluru has been growing since 2025.",
        gallery: [
            { file: "meta-1.webp", caption: "Illustration: a conversation between friends" },
            { file: "meta-2.webp", caption: "Illustration: how people in a group are connected" }
        ],
        jobs: [
            { title: "Data Scientist, Product Analytics", jobType: "Full-time", salary: "₹42–55 LPA (est.)", experience: "2+ years", hoursAgo: 5, requirements: ["A degree in mathematics, statistics or a related field", "2 years with SQL, and with Python or R", "Choosing metrics and designing experiments", "Explaining a result so that people act on it"], description: "Help product teams decide what to build next. You'll find the question behind the question, test it with data from some of the world's most used apps, and say plainly what the answer means.\n\nYou'll work with engineers, designers and researchers. The job is done when a decision changes, not when the chart is finished." },
            { title: "Software Engineer, Product", jobType: "Full-time", salary: "₹70–90 LPA (est.)", experience: "2+ years", hoursAgo: 4 * DAY, requirements: ["2 years of building large applications", "1 year of leading features on your own", "A scripting language such as Python, JavaScript or Hack", "Useful: C++, Java, Swift or Kotlin"], description: "Build features for phones and the web that very many people will use the same week. You'll make the interface, the reusable parts behind it, and the connection to the servers.\n\nYou'll own what you ship: finding out why it is slow, making it faster, and helping others do the same." },
            { title: "Product Designer", jobType: "Full-time", salary: "₹60–85 LPA (est.)", experience: "8+ years", hoursAgo: 12 * DAY, requirements: ["8 years of designing digital products", "Leading work where the problem isn't clear yet", "Using research and data to shape a plan", "Weighing options and saying what success looks like"], description: "Lead the design of a large, open problem. At the start nobody will hand you a brief, so you'll write it, with research and data to back it up.\n\nYou'll sketch, prototype and test, and help product and engineering partners choose between good options." }
        ]
    },
    {
        name: "Jane Street", website: "https://www.janestreet.com/join-jane-street/open-roles/", location: "New York, United States",
        description: "A trading firm that treats trading, research and software as one job. It writes most of its systems in OCaml, and hires many people who never planned to work in finance.",
        gallery: [
            { file: "jane-1.webp", caption: "Illustration: every way a coin can fall" },
            { file: "jane-2.webp", caption: "Illustration: buyers on one side, sellers on the other" }
        ],
        jobs: [
            { title: "Quantitative Trader, New Graduate", jobType: "Full-time", salary: "$300,000 base", experience: "New graduates", hoursAgo: 4, requirements: ["A careful, quantitative way of thinking", "Asking questions and admitting mistakes", "Enjoying problems you solve with others", "Useful: some programming, in any language"], description: "Look for signals in the market, turn them into strategies, and manage the risk when they run. You'll sit beside experienced traders, and take on real responsibility within weeks or months.\n\nThe first year includes classes for new people from across the firm. Knowing finance isn't needed. How you think matters more than what you already know." },
            { title: "Quantitative Researcher, New Graduate", jobType: "Full-time", salary: "$300,000 base", experience: "New graduates", hoursAgo: 2 * DAY, requirements: ["Logical and mathematical thinking", "Strong programming, comfortable in Python", "Data science or machine learning experience, which most candidates have", "Useful: a PhD or other research"], description: "Build the models that price and trade. One day that means cleaning a data set, and the next it means finding out why training on many GPUs is slow, or how your model behaves in a live market.\n\nNo single method is the house style. A linear model is fine when it fits, and so is a deep network." },
            { title: "Software Engineer Intern", jobType: "Internship", salary: "HK$165,000 a month (est.)", location: "Hong Kong", experience: "Students", hoursAgo: 6 * DAY, requirements: ["Programming experience in any language", "Interest in learning OCaml", "Curiosity about how things work underneath", "No finance knowledge needed"], description: "Work on something the firm needs, not a practice exercise. Two full-time engineers guide you, and the aim is for your code to reach production.\n\nProjects range from fast trading systems to the design of programming languages. You'll mostly write OCaml, and sometimes Python." }
        ]
    },
    {
        name: "Tower Research Capital", website: "https://tower-research.com/open-positions/", location: "Gurugram, India",
        description: "A trading firm built on fast systems and careful research. Its headquarters are in New York, and Gurugram is one of more than a dozen other offices.",
        gallery: [
            { file: "tower-1.webp", caption: "Illustration: a signal crossing the city at night" },
            { file: "tower-2.webp", caption: "Illustration: machines that never miss a message" }
        ],
        jobs: [
            { title: "Low Latency Developer", jobType: "Full-time", salary: "₹45–75 LPA (est.)", experience: "3–5 years", hoursAgo: 14, requirements: ["Strong C++ and Python", "Knowledge of Linux", "3 to 5 years of experience in finance", "Calm troubleshooting when several things need you at once"], description: "Write the code that trades, where a millionth of a second counts. You'll also build the simulators that copy how an exchange behaves, so ideas can be tested before they meet a real market.\n\nYou'll work with traders and developers in several countries to understand a trading problem, then turn it into software." },
            { title: "Quantitative Developer", jobType: "Full-time", salary: "₹40–70 LPA (est.)", experience: "2+ years", hoursAgo: 7 * DAY, requirements: ["2 years of professional development, ideally in C++", "Python and Linux", "Working well without close supervision", "No finance experience needed"], description: "Give researchers quick access to years of market data, and give traders systems they can trust. You'll build both, along with the tools that track risk and results.\n\nPart of the job is watching over what runs each day, and automating whatever you had to do by hand twice." },
            { title: "Reliability Engineer II", jobType: "Full-time", salary: "₹25–40 LPA (est.)", experience: "2–6 years", hoursAgo: 11 * DAY, requirements: ["Strong Java and Python", "SQL, Linux and shell scripting", "Finding and fixing faults in live systems", "Writing down what happened, and what you changed"], description: "After a trade is made, a long chain of systems has to record it, check it and settle it. You'll keep that chain healthy.\n\nYou'll trace faults with teams in several regions, make systems repair themselves where they can, and decide what a new release must prove before it goes live." }
        ]
    },
    {
        name: "Optiver", website: "https://optiver.com/working-at-optiver/career-opportunities/", location: "Amsterdam, Netherlands",
        description: "A market maker: it offers to buy and to sell, all day, so that others can trade when they want to. It started in Amsterdam, and opened an office in Mumbai in 2024.",
        gallery: [
            { file: "optiver-1.webp", caption: "Illustration: a day of prices, seen from above" },
            { file: "optiver-2.webp", caption: "Illustration: houses on an Amsterdam canal" }
        ],
        jobs: [
            { title: "Graduate Quantitative Researcher, PhD", jobType: "Full-time", salary: "$200,000 base", location: "Chicago, United States", experience: "New graduates", hoursAgo: 26, requirements: ["A PhD in a quantitative field", "Statistics and machine learning", "Working with very large data sets", "Testing an idea honestly, including your own"], description: "Ask a question about how markets behave, test it, and see your answer used in real trading. You'll build models that forecast prices and measure risk, together with engineers and traders.\n\nEveryone who starts goes through the same course first, on how the firm trades, builds systems and handles risk." },
            { title: "Software Engineer Internship", jobType: "Internship", salary: "€5,000–6,000 a month (est.)", experience: "Students", hoursAgo: 10 * DAY, requirements: ["Studying computer science or something close to it", "Solid programming skills", "Enjoying problems with a short deadline", "Useful: interest in how markets work"], description: "Ten weeks with your own mentor, on systems that trade in real time. You'll learn how trading works, then write, test and release code that runs in production.\n\nInterns who do well can get an offer to come back full-time, in Amsterdam or London." }
        ]
    }
];

export const companies = listed.map(({ jobs, ...company }) => ({
    ...company, recruiter: 0, isDemo: true, jobs: jobs.map((job) => ({ position: 1, ...job }))
}));

// [student index, job title, status, viewed by the recruiter]
export const applications = [
    [0, "Software Engineer III, Full Stack, Google Pay", "pending", true],
    [0, "Software Engineer, Product", "accepted", true],
    [0, "Software Development Engineer, Full Stack and AI", "rejected", true],
    [0, "Systems Development Engineer Intern", "pending", false],
    [1, "Product Designer", "pending", true],
    [2, "Data Scientist, Product Analytics", "accepted", true],
    [2, "Quantitative Researcher, New Graduate", "pending", false],
    [4, "Software Engineer III, Full Stack, Google Pay", "pending", false],
    [4, "Software Development Engineer, Shipping and Regions", "pending", true],
    [5, "Software Engineer III, Full Stack, Google Pay", "pending", false]
];

export const savedJobs = [
    [0, "Software Engineer Intern"],
    [0, "Low Latency Developer"]
];
