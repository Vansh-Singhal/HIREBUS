// Fictional companies, people and jobs for local development. File names refer to the
// media folder, where every picture was drawn for this project.
export const DEMO_PASSWORD = "nextstop-demo";

export const recruiters = [
    { fullname: "Meera Kulkarni", email: "recruiter@nextstop.example", contact: "+91 90000 00001" },
    { fullname: "Tom Adeyemi", email: "tom@nextstop.example", contact: "+91 90000 00002" }
];

export const students = [
    {
        fullname: "Kabir Anand", email: "student@nextstop.example", contact: "+91 90000 00011",
        bio: "Final-year computer science student who likes maps, timetables and tidy interfaces.",
        skills: ["React", "JavaScript", "CSS", "Node.js", "Figma"],
        resume: "resume-kabir.pdf",
        portfolio: [
            { file: "work-timetable.webp", title: "Night bus timetable", description: "A timetable that works with no signal and reads well in the dark.", link: "https://kabir.example/night-bus" },
            { file: "work-contrast.webp", title: "Contrast checker", description: "Tests every colour pair in a design and explains what fails." }
        ]
    },
    {
        fullname: "Leela Thomas", email: "leela@nextstop.example", contact: "+91 90000 00012",
        bio: "Product design student. I prototype quickly and test with real people early.",
        skills: ["Figma", "User research", "Prototyping", "Illustration"],
        resume: "resume-leela.pdf",
        portfolio: [
            { file: "work-clinic.webp", title: "Clinic check-in", description: "Fourteen form fields became four short screens after testing with 12 patients.", link: "https://leela.example/clinic" },
            { file: "work-museum.webp", title: "Tactile museum map", description: "A raised map for visitors who can't see well." }
        ]
    },
    {
        fullname: "Farhan Sheikh", email: "farhan@nextstop.example", contact: "+91 90000 00013",
        bio: "Statistics graduate moving into data engineering.",
        skills: ["Python", "SQL", "Airflow", "dbt"],
        resume: "resume-farhan.pdf",
        portfolio: [{ file: "work-rainfall.webp", title: "Rainfall dashboard", description: "Twenty years of public weather records, refreshed every night." }]
    },
    {
        fullname: "Noor Banerjee", email: "noor@nextstop.example", contact: "+91 90000 00014",
        bio: "Writer and editor with a soft spot for clear documentation.",
        skills: ["Technical writing", "Editing", "Markdown"],
        portfolio: [{ file: "work-manual.webp", title: "How to fix a bicycle pump", description: "A two-page guide, written and drawn." }]
    },
    {
        fullname: "Diego Fernandes", email: "diego@nextstop.example", contact: "+91 90000 00015",
        bio: "Backend developer. Two internships, both on internal tools.",
        skills: ["Node.js", "MongoDB", "Express", "Docker"],
        resume: "resume-diego.pdf",
        portfolio: [{ file: "work-queue.webp", title: "Queue monitor", description: "Shows which background jobs are slow and why." }]
    },
    { fullname: "Isha Pillai", email: "isha@nextstop.example", contact: "+91 90000 00016", bio: "", skills: [] }
];

const DAY = 24;

// `hoursAgo` spreads the posting dates. `recruiter` is an index into the list above.
export const companies = [
    {
        name: "Tidewater Maps", recruiter: 0, website: "https://tidewater.example", location: "Bengaluru, India",
        description: "We make offline maps for people who work where the signal doesn't reach: survey teams, park rangers and coastal rescue crews. Forty of us, mostly engineers and cartographers, share one floor and one very long table.",
        logo: "logo-tidewater.webp",
        gallery: [
            { file: "tidewater-1.webp", caption: "A survey route across Ember Island, one of our practice maps" },
            { file: "tidewater-video.webm", caption: "How a map is built up, layer by layer" },
            { file: "tidewater-2.webp", caption: "The drawing table on a Monday morning" },
            { file: "tidewater-3.webp", caption: "The stretch of coast we test on" }
        ],
        jobs: [
            { title: "Frontend Engineer, Map Editor", jobType: "Full-time", salary: "₹18–24 LPA", experience: "2–4 years", position: 2, hoursAgo: 3, requirements: ["React and modern JavaScript", "Canvas or WebGL experience", "Care for keyboard and screen reader users"], description: "Own the editor our cartographers use all day. You'll work on drawing tools, undo history and performance on large maps, with a designer sitting next to you.\n\nIn your first three months you'll ship a new layer panel and cut the time it takes to open a regional map." },
            { title: "Cartography Intern", jobType: "Internship", salary: "₹30,000 / month", experience: "Students welcome", position: 3, hoursAgo: 26, requirements: ["Studying geography, design or GIS", "Basic QGIS"], description: "Spend six months turning survey data into maps that people trust with their safety. You'll be paired with a senior cartographer and publish at least one map under your own name." },
            { title: "Site Reliability Engineer", jobType: "Remote", salary: "₹28–36 LPA", experience: "5+ years", position: 1, hoursAgo: 9 * DAY, requirements: ["Linux and networking", "Terraform", "On-call experience"], description: "Keep our tile servers fast and boring. You'll join a team of three, take one on-call week in four, and have the authority to say no to risky launches." }
        ]
    },
    {
        name: "Paper Lantern Studio", recruiter: 0, website: "https://paperlantern.example", location: "Pune, India",
        description: "An independent studio making small, story-led games. We release one game a year, talk to our players a lot, and go home at six.",
        logo: "logo-lantern.webp",
        gallery: [
            { file: "lantern-2.webp", caption: "A background from our next game, set in a mountain railway town" },
            { file: "lantern-1.webp", caption: "Festival night, from our second game" },
            { file: "lantern-3.webp", caption: "Story cards from this week" }
        ],
        jobs: [
            { title: "Gameplay Programmer", jobType: "Full-time", salary: "₹12–16 LPA", experience: "1–3 years", position: 1, hoursAgo: 8, requirements: ["C# or C++", "A finished game, any size", "Comfort with vector maths"], description: "Build movement, puzzles and camera work for our next release. We prototype in the morning and playtest in the afternoon, so you'll see your changes in someone's hands the same day." },
            { title: "2D Illustrator", jobType: "Contract", salary: "₹60,000 / month", experience: "2 years", position: 1, hoursAgo: 4 * DAY, requirements: ["A portfolio of environments", "Layered PSD workflow"], description: "A six-month contract painting backgrounds for a game set in a mountain railway town. You'll work from thumbnails with our art director." },
            { title: "Community Assistant", jobType: "Part-time", salary: "₹350 / hour", experience: "Entry level", position: 1, hoursAgo: 12 * DAY, requirements: ["Friendly, clear writing", "20 hours a week"], description: "Help players in our forum, collect bug reports, and write our monthly letter. Hours are flexible around your classes." }
        ]
    },
    {
        name: "Northfold Energy", recruiter: 0, website: "https://northfold.example", location: "Hyderabad, India",
        description: "Northfold plans and runs small solar grids for towns and hospitals. Our software predicts demand, our field crews keep the lights on, and both teams sit in the same meetings.",
        logo: "logo-northfold.webp",
        gallery: [
            { file: "northfold-1.webp", caption: "Our first solar field, outside Hyderabad" },
            { file: "northfold-2.webp", caption: "Rooftop panels that keep a hospital running" },
            { file: "northfold-3.webp", caption: "The control room, where forecast meets demand" }
        ],
        jobs: [
            { title: "Data Engineer", jobType: "Full-time", salary: "₹20–26 LPA", experience: "3 years", position: 2, hoursAgo: 14, requirements: ["Python and SQL", "Building reliable pipelines", "Time-series data"], description: "Bring readings from 400 sites into one place that planners can trust. You'll replace our nightly scripts with pipelines that tell us when something is wrong." },
            { title: "Embedded Software Intern", jobType: "Internship", salary: "₹35,000 / month", experience: "Students welcome", position: 2, hoursAgo: 2 * DAY, requirements: ["C", "Some electronics", "Willing to visit sites"], description: "Work on the controller that decides when batteries charge. Expect a desk, an oscilloscope and at least two trips to the field." },
            { title: "Field Operations Lead", jobType: "Full-time", salary: "₹10–14 LPA", experience: "4+ years", position: 1, hoursAgo: 6 * DAY, requirements: ["Electrical diploma or degree", "Leading a small crew", "Driving licence"], description: "Lead a crew of five across Telangana. You'll plan the week, keep people safe and be the person our customers know by name." }
        ]
    },
    {
        name: "Quill & Vector", recruiter: 1, website: "https://quillvector.example", location: "Mumbai, India",
        description: "A design and writing agency for public services. We help councils, clinics and transport operators explain complicated things in plain language.",
        logo: "logo-quill.webp",
        gallery: [
            { file: "quill-3.webp", caption: "Signs we wrote and tested for a city park" },
            { file: "quill-1.webp", caption: "Poster drafts on the studio wall" },
            { file: "quill-2.webp", caption: "A form on its fourth and final draft" }
        ],
        jobs: [
            { title: "Content Designer", jobType: "Full-time", salary: "₹11–15 LPA", experience: "2–5 years", position: 1, hoursAgo: 5, requirements: ["Plain-language writing samples", "Working with researchers", "Marathi or Hindi is a plus"], description: "Rewrite the forms and letters people dread. You'll sit in on research sessions, draft, test and draft again until it makes sense the first time." },
            { title: "Service Designer", jobType: "Remote", salary: "₹18–22 LPA", experience: "5 years", position: 1, hoursAgo: 3 * DAY, requirements: ["Journey mapping", "Facilitating workshops", "Public-sector experience"], description: "Map how a service works today, find where people get stuck, and design the version that should exist. Remote within India, with travel to clients once a month." },
            { title: "Design Intern", jobType: "Internship", salary: "₹25,000 / month", experience: "Students welcome", position: 2, hoursAgo: 7 * DAY, requirements: ["Figma", "Curiosity about typography"], description: "Join a project team for four months. You'll design signage, forms and small websites, with feedback every day." }
        ]
    },
    {
        name: "Copperleaf Kitchen", recruiter: 1, website: "https://copperleaf.example", location: "Chennai, India",
        description: "Copperleaf runs shared kitchens for new food businesses. Forty founders cook in our two buildings, and our app handles bookings, stock and deliveries.",
        logo: "logo-copper.webp",
        gallery: [
            { file: "copper-3.webp", caption: "Our second building, open from five in the morning" },
            { file: "copper-2.webp", caption: "Lunch on a testing day" },
            { file: "copper-1.webp", caption: "The shared store room" }
        ],
        jobs: [
            { title: "Full-stack Developer", jobType: "Full-time", salary: "₹14–19 LPA", experience: "2+ years", position: 1, hoursAgo: 20, requirements: ["MongoDB, Express, React and Node.js", "Writing tests", "Talking to users"], description: "You'll be our third developer. Most weeks you'll fix something a cook complained about on Monday and watch them use it by Friday." },
            { title: "Kitchen Operations Coordinator", jobType: "Part-time", salary: "₹400 / hour", experience: "1 year", position: 2, hoursAgo: 5 * DAY, requirements: ["Early mornings", "Organised with spreadsheets"], description: "Open the building, check deliveries and solve the first problem of the day. Four mornings a week." }
        ]
    },
    {
        name: "Halden Robotics", recruiter: 1, website: "https://halden.example", location: "Gurugram, India",
        description: "We build quiet warehouse robots that move shelves so people don't have to. Safety comes first, then reliability, then speed.",
        logo: "logo-halden.webp",
        gallery: [
            { file: "halden-2.webp", caption: "The HR-3, which carries up to 90 kilos" },
            { file: "halden-1.webp", caption: "Two robots on the test floor" },
            { file: "halden-3.webp", caption: "Planned routes, seen from above" }
        ],
        jobs: [
            { title: "Robotics Software Engineer", jobType: "Full-time", salary: "₹26–34 LPA", experience: "4+ years", position: 2, hoursAgo: 30, requirements: ["Modern C++", "ROS 2", "Path planning or control"], description: "Work on the planner that keeps sixty robots out of each other's way. You'll test in simulation first and on the warehouse floor every week." },
            { title: "QA Test Technician", jobType: "Contract", salary: "₹55,000 / month", experience: "1–2 years", position: 3, hoursAgo: 8 * DAY, requirements: ["Careful note-taking", "Basic Python"], description: "Run test plans on new robots, record what breaks and help us reproduce it. A nine-month contract at our Gurugram site." },
            { title: "Technical Writer", jobType: "Remote", salary: "₹9–12 LPA", experience: "2 years", position: 1, hoursAgo: 11 * DAY, requirements: ["Manuals or API docs in your portfolio", "Markdown and Git"], description: "Write the manuals our customers keep open during a shift. You'll work with engineers in two time zones and own the documentation site." }
        ]
    }
];

// [student index, job title, status, viewed by the recruiter]
export const applications = [
    [0, "Frontend Engineer, Map Editor", "pending", true],
    [0, "Full-stack Developer", "accepted", true],
    [0, "Content Designer", "rejected", true],
    [0, "Cartography Intern", "pending", false],
    [1, "Frontend Engineer, Map Editor", "pending", false],
    [1, "Design Intern", "accepted", true],
    [1, "2D Illustrator", "pending", true],
    [2, "Data Engineer", "pending", true],
    [2, "Frontend Engineer, Map Editor", "rejected", true],
    [3, "Technical Writer", "pending", false],
    [3, "Content Designer", "pending", true],
    [4, "Full-stack Developer", "pending", false],
    [4, "Frontend Engineer, Map Editor", "pending", false],
    [5, "Cartography Intern", "pending", false]
];

export const savedJobs = [
    [0, "Gameplay Programmer"],
    [0, "Service Designer"]
];
