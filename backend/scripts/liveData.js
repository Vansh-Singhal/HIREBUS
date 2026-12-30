// Sample data for the live site: ten recruiters who each hire in one field, their companies
// and jobs, and ten students who apply within their own field. Every person and company is
// invented. The photographs are credited in media/live/CREDITS.md; the portraits are generated.
import { photos } from "./livePhotos.js";

const DAY = 24;

export const recruiters = [
    { fullname: "Kavita Rao", email: "kavita.rao@nextstop.example", contact: "+91 90000 00101", photo: "live/kavita.webp", bio: "I run hiring for three online shops: groceries, handloom clothing and kitchenware." },
    { fullname: "Arjun Mehta", email: "arjun.mehta@nextstop.example", contact: "+91 90000 00102", photo: "live/arjun.webp", bio: "Hiring for lending and accounting teams in Mumbai and Pune." },
    { fullname: "Dr. Shalini Menon", email: "shalini.menon@nextstop.example", contact: "+91 90000 00103", photo: "live/shalini.webp", bio: "Physician turned administrator. I hire lab and clinic staff across Tamil Nadu and Kerala." },
    { fullname: "Rohan Deshpande", email: "rohan.deshpande@nextstop.example", contact: "+91 90000 00104", photo: "live/rohan.webp", bio: "Engineering manager. I read every application myself, usually on the train." },
    { fullname: "Tara Fernandes", email: "tara.fernandes@nextstop.example", contact: "+91 90000 00105", photo: "live/tara.webp", bio: "Producer for a design studio in Panaji and an edit house in Mumbai." },
    { fullname: "Imran Qureshi", email: "imran.qureshi@nextstop.example", contact: "+91 90000 00106", bio: "Twenty-two years in transport. I hire for trucking and warehousing." },
    { fullname: "Neha Bhatt", email: "neha.bhatt@nextstop.example", contact: "+91 90000 00107", photo: "live/neha.webp", bio: "I own a restaurant and a bakery, and I still work the pass on Saturdays." },
    { fullname: "Harpreet Singh Gill", email: "harpreet.gill@nextstop.example", contact: "+91 90000 00108", photo: "live/harpreet.webp", bio: "Civil engineer. Hiring for solar sites in Rajasthan and a building practice in Ahmedabad." },
    { fullname: "Ananya Ghosh", email: "ananya.ghosh@nextstop.example", contact: "+91 90000 00109", photo: "live/ananya.webp", bio: "Former maths teacher. I look for people who can explain one thing three different ways." },
    { fullname: "Joel D'Souza", email: "joel.dsouza@nextstop.example", contact: "+91 90000 00110", photo: "live/joel.webp", bio: "Analytics lead. Send me a chart you're proud of and tell me what it got wrong." }
];

const listed = {
    // Online retail
    tokrimart: {
        recruiter: 0, name: "Tokrimart", location: "Bengaluru, India",
        description: "Tokrimart delivers fruit, vegetables and staples across Bengaluru before eight in the morning. We buy from 340 farms within a day's drive, pack through the night, and throw away less than most shops do.",
        jobs: [
            { title: "Category Manager, Fresh Produce", jobType: "Full-time", salary: "₹14–18 LPA", experience: "4–6 years", hoursAgo: 4, requirements: ["Four years of buying or category work in grocery", "Comfortable negotiating in Kannada and English", "Strong with Excel, including pivots and lookups", "Willing to be at the yard by 5 am twice a week"], description: "You'll decide what fruit and vegetables we sell, from whom, and at what price. Tomatoes alone can swing by ₹40 a kilo in a week, so the job is part planning and part nerve.\n\nYou'll own the margin and the wastage number for about 120 products, and work closely with the farm team in Kolar and Chikkaballapur." },
            { title: "E-commerce Operations Executive", jobType: "Full-time", salary: "₹4.2–5.5 LPA", experience: "0–2 years", position: 3, hoursAgo: 2 * DAY, requirements: ["A degree in commerce, business or similar", "Careful with product data and prices", "Basic Excel or Google Sheets", "Good written English"], description: "Keep the shop correct. You'll add products, fix prices, chase missing photos and check that what the app promises is what the warehouse actually has.\n\nMost people in this team move into buying or marketing within two years." },
            { title: "Customer Support Associate, Evening Shift", jobType: "Part-time", salary: "₹18,000 a month", experience: "Freshers welcome", position: 4, hoursAgo: 11 * DAY, requirements: ["Kannada and Hindi, spoken", "Patient on the phone", "Free from 5 pm to 10 pm, five days a week"], description: "Someone's milk didn't arrive, or the bananas were green. You'll answer calls and chats, put it right, and note the cause so it stops happening.\n\nTraining is two paid weeks. Refunds up to ₹500 are your call." }
        ]
    },
    bunkarlane: {
        recruiter: 0, name: "Bunkarlane", location: "Jaipur, India",
        description: "We sell handloom and block-printed clothing made by 60 weaving and printing families in Rajasthan. Each piece carries the name of the person who made it, and they are paid before it goes on sale.",
        jobs: [
            { title: "Digital Marketing Associate", jobType: "Full-time", salary: "₹5–7 LPA", experience: "1–3 years", hoursAgo: 18, requirements: ["A year of running paid ads on Instagram or Google", "Writing short copy that doesn't shout", "Reading campaign numbers and acting on them", "An interest in textiles helps"], description: "Bring new people to the shop without discounting our way there. You'll plan the monthly calendar, run ads on a budget of about ₹6 lakh, and write the captions.\n\nYou'll visit the printers in Bagru and Sanganer every month, because that's where the stories come from." },
            { title: "Merchandising Intern", jobType: "Internship", salary: "₹15,000 a month", experience: "Students", position: 2, hoursAgo: 5 * DAY, requirements: ["Studying commerce, fashion management or business", "Google Sheets", "Six months, at least four days a week"], description: "Help decide which fabrics to repeat and which to let go. You'll track what sells by size and colour, prepare the weekly stock sheet, and sit in on buying meetings.\n\nThree of our last five interns were offered a job." }
        ]
    },
    rasoikosh: {
        recruiter: 0, name: "Rasoikosh", location: "Mumbai, India",
        description: "Brass, iron, stoneware and good knives. Rasoikosh sells kitchen things that last, online and from one shop in Bandra, and repairs whatever it sells.",
        jobs: [
            { title: "Marketplace Manager", jobType: "Full-time", salary: "₹9–12 LPA", experience: "3–5 years", hoursAgo: 3 * DAY, requirements: ["Three years of selling on large online marketplaces", "Managing listings, ratings and ad spend", "Working out profit per order after fees and returns"], description: "About half our orders come through other people's websites. You'll run those shops: listings, pricing, ads, reviews and the monthly argument about fees.\n\nWe care more about profit per order than about the total. You'll have one executive reporting to you." },
            { title: "Inventory Planner", jobType: "Full-time", salary: "₹6.5–8.5 LPA", experience: "2–4 years", hoursAgo: 14 * DAY, requirements: ["Two years of stock or demand planning", "Advanced Excel", "Clear, firm emails to suppliers"], description: "Brass takes eleven weeks to arrive and Diwali doesn't wait. You'll forecast demand, place orders with 28 workshops, and make sure the right pots are in Mumbai on time." }
        ]
    },

    // Finance
    tijorilane: {
        recruiter: 1, name: "Tijorilane", location: "Mumbai, India",
        description: "Tijorilane lends to small manufacturers who are too big for a microloan and too small for a bank to visit. We've lent ₹410 crore since 2017, most of it to businesses with fewer than fifty workers.",
        jobs: [
            { title: "Credit Analyst, Small Business Lending", jobType: "Full-time", salary: "₹7–10 LPA", experience: "1–3 years", position: 2, hoursAgo: 6, requirements: ["CA Inter, MBA in finance, or BCom with lending experience", "Reading balance sheets, GST returns and bank statements", "Willing to visit factories two days a week", "Hindi, plus Marathi or Gujarati"], description: "Read the accounts, then go and see whether the machines are running. You'll assess loans from ₹10 lakh to ₹1 crore, write the note, and defend it in front of the credit committee on Thursdays.\n\nYou'll handle around twelve files a month and stay with the ones you approve until they're repaid." },
            { title: "Finance Intern", jobType: "Internship", salary: "₹20,000 a month", experience: "Students", position: 2, hoursAgo: 4 * DAY, requirements: ["Final-year BCom, BAF or first-year MBA", "Solid Excel", "Accounting basics you can explain out loud"], description: "Six months with the credit team. You'll spread financial statements, check documents, and build the pack an analyst takes on a factory visit. You'll go along on some of them." },
            { title: "Risk and Compliance Associate", jobType: "Full-time", salary: "₹8–11 LPA", experience: "2–4 years", hoursAgo: 16 * DAY, requirements: ["Two years at a lender, bank or audit firm", "Working knowledge of RBI rules for NBFCs", "Precise writing"], description: "Make sure we do what our licence says we do. You'll file regulatory returns, test our own controls, and be the person who asks the awkward question before the auditor does." }
        ]
    },
    bahikhatapay: {
        recruiter: 1, name: "Bahikhatapay", location: "Pune, India",
        description: "Accounts and payments for neighbourhood shops. A shopkeeper scans the day's bills with a phone, and Bahikhatapay keeps the books, files the GST and reminds customers who owe money.",
        jobs: [
            { title: "Accounts Executive", jobType: "Full-time", salary: "₹3.8–5 LPA", experience: "0–2 years", position: 3, hoursAgo: 28, requirements: ["BCom or equivalent", "Tally Prime", "GST filing, at least in training", "Marathi or Hindi"], description: "Look after the books of about forty shops. You'll check what the software read from each bill, fix what it got wrong, and file returns before the 20th.\n\nShopkeepers will call you by name. That's how we know it's working." },
            { title: "Financial Analyst", jobType: "Full-time", salary: "₹9–13 LPA", experience: "2–4 years", hoursAgo: 9 * DAY, requirements: ["Two years in financial planning, audit or consulting", "Building models that others can follow", "SQL is useful"], description: "Own the company's monthly numbers: revenue, cost per shop, and how long our money lasts. You'll build the model behind next year's plan and present it to the founders without slides." }
        ]
    },

    // Healthcare
    nidaanpath: {
        recruiter: 2, name: "Nidaanpath", location: "Chennai, India",
        description: "A diagnostics lab with 31 collection centres across Chennai and Kanchipuram. We run about 9,000 tests a day, and most reports reach the patient's phone the same evening.",
        jobs: [
            { title: "Medical Laboratory Technician", jobType: "Full-time", salary: "₹3–4.2 LPA", experience: "0–3 years", position: 5, hoursAgo: 9, requirements: ["DMLT or BSc in medical laboratory technology", "Biochemistry and haematology basics", "Rotating shifts, including one night a week", "Careful record keeping"], description: "Run samples on our biochemistry and haematology lines, check controls at the start of each shift, and repeat anything that looks wrong.\n\nNew graduates spend six weeks beside a senior technician before they sign off a report." },
            { title: "Phlebotomist, Home Collection", jobType: "Full-time", salary: "₹2.6–3.4 LPA plus travel", experience: "1+ years", position: 6, hoursAgo: 6 * DAY, requirements: ["Certificate in phlebotomy, or DMLT", "A two-wheeler and a licence", "Gentle with children and older patients", "Tamil"], description: "Visit eight to ten homes each morning between 6 and 11. You'll draw blood, label it at the bedside, and get it to the nearest centre while it's still cold.\n\nFuel is paid, and Sundays are shared out by rota." },
            { title: "Quality Manager, Clinical Lab", jobType: "Full-time", salary: "₹10–14 LPA", experience: "6+ years", hoursAgo: 19 * DAY, requirements: ["MSc or MD in a laboratory discipline", "NABL audits, from the inside", "Training technicians"], description: "Own our NABL accreditation and everything it stands for. You'll run internal audits, investigate every corrected report, and have the authority to stop a machine." }
        ]
    },
    swasthyalane: {
        recruiter: 2, name: "Swasthyalane", location: "Kochi, India",
        description: "Swasthyalane runs twelve family clinics in Kerala. Appointments last fifteen minutes, not five, and the same doctor sees you each time.",
        jobs: [
            { title: "Staff Nurse, Outpatient", jobType: "Full-time", salary: "₹3.6–4.8 LPA", experience: "1–4 years", position: 4, hoursAgo: 32, requirements: ["GNM or BSc Nursing", "Kerala Nursing Council registration", "Malayalam and basic English"], description: "Take histories, give vaccines, dress wounds and notice what the patient didn't mention. Our clinics open from 8 to 8, in two shifts, with no nights." },
            { title: "Clinic Coordinator", jobType: "Full-time", salary: "₹3.2–4 LPA", experience: "1–3 years", position: 2, hoursAgo: 8 * DAY, requirements: ["A year in a clinic, hospital or busy front office", "Malayalam and English", "Calm at 9 am on a Monday"], description: "You run the day at one clinic: appointments, supplies, billing, and the waiting room. When something is late, you're the one who tells people honestly how long it will be." }
        ]
    },

    // Software
    kodamrit: {
        recruiter: 3, name: "Kodamrit", location: "Pune, India",
        description: "We write scheduling software for hospitals and universities: who works when, in which room, and what happens if someone calls in sick. Twenty-six people, one product, nine years.",
        jobs: [
            { title: "Frontend Developer, React", jobType: "Full-time", salary: "₹10–15 LPA", experience: "1–3 years", hoursAgo: 2, requirements: ["A year or more of React in production", "Good CSS, without a framework doing all of it", "Testing what you build", "Accessibility basics"], description: "Our main screen is a timetable with up to 4,000 cells that nurses drag around at 6 am. You'll make it faster, clearer and possible to use with a keyboard.\n\nWe review each other's code the same day, ship on Tuesdays and Thursdays, and don't work weekends." },
            { title: "Software Engineering Intern", jobType: "Internship", salary: "₹30,000 a month", experience: "Students", position: 2, hoursAgo: 3 * DAY, requirements: ["JavaScript or Python", "Git", "Something you built, however small", "Six months, full-time"], description: "You'll get a mentor, a real ticket on your second day, and your name in the release notes. Past interns built our calendar export and the holiday importer.\n\nTell us about something you made and what you'd change about it." },
            { title: "Backend Engineer, Node.js", jobType: "Remote", salary: "₹18–26 LPA", experience: "3–6 years", hoursAgo: 12 * DAY, requirements: ["Three years with Node.js and a relational database", "Designing APIs that stay stable", "Reading a query plan", "Working hours that overlap with 11 am to 5 pm IST"], description: "The solver that builds timetables is fast. Everything around it could be better. You'll take over the API and job queue, cut the slowest requests, and plan a move to PostgreSQL 17.\n\nRemote within India, with one week together in Pune every quarter." }
        ]
    },
    tarkikasoft: {
        recruiter: 3, name: "Tarkikasoft", location: "Hyderabad, India",
        description: "Tarkikasoft builds and looks after software for state transport, water boards and other public bodies. It's careful work with long lives: our oldest system has been running since 2009.",
        jobs: [
            { title: "Full-stack Developer", jobType: "Full-time", salary: "₹9–14 LPA", experience: "2–4 years", position: 3, hoursAgo: 40, requirements: ["JavaScript, plus Java or Node.js on the server", "SQL", "Explaining technical choices to people who don't code", "Telugu or Hindi is useful"], description: "Build the complaint and billing portals that around two million people use. You'll work in a team of five with a tester and a designer, and visit the client's office twice a month.\n\nExpect old browsers, slow phones and very grateful users." },
            { title: "QA Engineer", jobType: "Full-time", salary: "₹6–9 LPA", experience: "1–3 years", position: 2, hoursAgo: 10 * DAY, requirements: ["Writing test cases from vague requirements", "Playwright, Cypress or Selenium", "Testing on real phones"], description: "Find it before the public does. You'll test by hand first, automate what repeats, and decide with the team whether a release goes out." }
        ]
    },

    // Design and film
    pixelbaithak: {
        recruiter: 4, name: "Pixelbaithak", location: "Panaji, India",
        description: "A studio of eleven that designs identities, packaging and signs, mostly for people who make things: brewers, publishers, a ferry company. We draw by hand before we open a laptop.",
        jobs: [
            { title: "Graphic Designer, Packaging", jobType: "Full-time", salary: "₹6–9 LPA", experience: "2–4 years", hoursAgo: 13, requirements: ["A portfolio with printed work in it", "Illustrator and InDesign", "Preparing files for a printer without help", "Sharp eye for type"], description: "Design labels, boxes and bags that hold up on a crowded shelf. You'll sketch, make paper dummies, and go to the press to check colour.\n\nCurrent projects include a cashew brand, a feni distillery and a children's publisher." },
            { title: "Design Intern, Brand and Print", jobType: "Internship", salary: "₹18,000 a month", experience: "Students", position: 2, hoursAgo: 4 * DAY + 6, requirements: ["Studying design", "Figma or Illustrator", "A small portfolio; student work is fine"], description: "Four months in the studio. You'll redraw logos, set type, cut a lot of paper, and finish at least one piece that gets printed.\n\nWe help you find a room in Panaji." }
        ]
    },
    rangolipost: {
        recruiter: 4, name: "Rangolipost", location: "Mumbai, India",
        description: "An edit house in Andheri. We cut documentaries, short films and the occasional music video, and we're known for sound.",
        jobs: [
            { title: "Video Editor, Documentary", jobType: "Full-time", salary: "₹7–11 LPA", experience: "3–5 years", hoursAgo: 2 * DAY + 5, requirements: ["Three years of cutting long-form work", "DaVinci Resolve or Avid", "Organising hundreds of hours of footage", "Hindi and English"], description: "Take 200 hours of footage and find the 80 minutes in it. You'll work with directors from the first assembly to picture lock, with an assistant for syncing and logging.\n\nSend a scene you cut, and one line about what you left out." },
            { title: "Motion Graphics Artist", jobType: "Contract", salary: "₹75,000 a month", experience: "2+ years", hoursAgo: 13 * DAY, requirements: ["After Effects", "A reel under two minutes", "Maps, titles and simple data animation"], description: "A six-month contract on a series about India's rivers. You'll animate maps, titles and archive photographs in a style that's already set." }
        ]
    },

    // Logistics
    maalgati: {
        recruiter: 5, name: "Maalgati", location: "Nagpur, India",
        description: "Maalgati moves full truckloads between 70 cities, from the middle of the country. We own 180 trucks and work with 900 more, and we pay drivers within three days of delivery.",
        jobs: [
            { title: "Fleet Operations Executive", jobType: "Full-time", salary: "₹4.5–6 LPA", experience: "1–3 years", position: 3, hoursAgo: 22, requirements: ["A degree in business, logistics or engineering", "Excel, and patience with GPS tools", "Hindi and Marathi", "One night shift a week"], description: "Know where sixty trucks are and which three will be late. You'll plan loads, speak to drivers, and warn customers before they have to ask.\n\nThe control room in Nagpur runs day and night, and the tea is good." },
            { title: "Supply Chain Management Trainee", jobType: "Full-time", salary: "₹6–7.5 LPA", experience: "New graduates", position: 4, hoursAgo: 5 * DAY + 3, requirements: ["MBA or BBA in supply chain, operations or similar", "Comfort with numbers", "Willing to move between cities in the first year"], description: "Twelve months, four postings: control room, a hub, pricing and a customer's factory. After that you run something of your own.\n\nYou'll ride in a truck from Nagpur to Chennai in your first month. Everyone does." }
        ]
    },
    godaamwala: {
        recruiter: 5, name: "Godaamwala", location: "Bhiwandi, India",
        description: "Shared warehouses for companies that don't want to run their own. Four buildings near Mumbai, 600,000 square feet, and orders out of the door within six hours.",
        jobs: [
            { title: "Warehouse Shift Supervisor", jobType: "Full-time", salary: "₹4–5.5 LPA", experience: "3–5 years", position: 2, hoursAgo: 3 * DAY + 8, requirements: ["Three years on a warehouse floor, one leading people", "A warehouse management system", "Safety training, or willing to get it", "Hindi and Marathi"], description: "Lead 35 people through a shift: receiving, picking, packing and loading. You'll start with a safety talk, end with a stock count, and sort out everything in between." },
            { title: "Inventory Control Analyst", jobType: "Full-time", salary: "₹5.5–7 LPA", experience: "1–3 years", hoursAgo: 11 * DAY + 4, requirements: ["Advanced Excel or SQL", "Cycle counts and stock reconciliation", "Finding out why, not only how many"], description: "When the system says 412 and the shelf says 409, you find the three. You'll run daily counts, trace the causes, and change the process so it doesn't happen again." },
            { title: "Dispatch Assistant, Weekends", jobType: "Part-time", salary: "₹650 a day", experience: "Freshers welcome", position: 6, hoursAgo: 17 * DAY, requirements: ["Saturday and Sunday, 9 am to 6 pm", "Reading labels in English", "Able to be on your feet all day"], description: "Check, label and sort parcels before the trucks leave. Lunch and safety shoes are provided, and wages are paid every Monday." }
        ]
    },

    // Food
    imlihouse: {
        recruiter: 6, name: "Imlihouse", location: "Ahmedabad, India",
        description: "A 54-seat restaurant cooking regional Indian food from old family recipes. The menu changes every six weeks, and the kitchen is closed on Mondays.",
        jobs: [
            { title: "Commis Chef", jobType: "Full-time", salary: "₹22,000–28,000 a month", experience: "0–2 years", position: 2, hoursAgo: 15, requirements: ["A culinary diploma, or a year in a professional kitchen", "Good knife work", "Clean as you go", "Evenings and weekends"], description: "Start on vegetables and chutneys, then move through every section in your first year. You'll cook the staff meal once a week, and if it's good it may end up on the menu.\n\nTwo meals a day, shared tips, and two days off in a row." },
            { title: "Restaurant Manager", jobType: "Full-time", salary: "₹7–9 LPA", experience: "5+ years", hoursAgo: 7 * DAY, requirements: ["Five years front of house, two in charge", "Running a rota and a profit and loss sheet", "Knowing regulars by name"], description: "The room is yours: bookings, service, the team of fourteen and the numbers behind it. You'll work four evenings and one lunch a week, and taste every new dish before it goes on." }
        ]
    },
    chulhaandsalt: {
        recruiter: 6, name: "Chulha & Salt", location: "Bengaluru, India",
        description: "A sourdough bakery in Indiranagar with a wood-fired oven and a queue on Sundays. We bake with Indian wheats, including khapli and sona moti, and supply nineteen cafés.",
        jobs: [
            { title: "Baker, Early Shift", jobType: "Full-time", salary: "₹26,000–34,000 a month", experience: "1–3 years", position: 2, hoursAgo: 2 * DAY + 2, requirements: ["A year of baking bread professionally", "Starting at 3.30 am, five days a week", "Shaping by hand"], description: "Mix, shape and bake around 400 loaves with two other people. The flour changes with the harvest, so you'll learn to go by touch as much as by the recipe.\n\nYou finish by noon and take bread home." },
            { title: "Pastry Intern", jobType: "Internship", salary: "₹12,000 a month", experience: "Students", position: 2, hoursAgo: 9 * DAY + 5, requirements: ["Studying culinary arts or bakery", "Three months, five days a week", "Exact with a scale"], description: "Learn lamination, custards and tarts from our pastry chef. By the third month you'll run the croissant section on a weekday morning." },
            { title: "Café Associate, Weekend Mornings", jobType: "Part-time", salary: "₹220 an hour", experience: "Freshers welcome", position: 3, hoursAgo: 15 * DAY, requirements: ["Saturday and Sunday, 7 am to 1 pm", "Friendly before breakfast", "English, and Kannada or Hindi"], description: "Serve bread and coffee, explain what khapli is about forty times, and keep the queue cheerful. We'll teach you the espresso machine." }
        ]
    },

    // Energy and building
    suryapeti: {
        recruiter: 7, name: "Suryapeti", location: "Jodhpur, India",
        description: "Suryapeti designs, builds and runs solar plants in western Rajasthan, from a school roof to 40 megawatts in the desert. We clean our panels without water.",
        jobs: [
            { title: "Solar Design Engineer", jobType: "Full-time", salary: "₹6.5–9 LPA", experience: "1–4 years", hoursAgo: 26, requirements: ["A degree in electrical or energy engineering", "PVsyst and AutoCAD", "Site visits in summer"], description: "Lay out plants from the first survey to the last cable. You'll estimate the yield, choose the equipment, and then go and check whether the ground agrees with the drawing." },
            { title: "Site Engineer, Solar Plants", jobType: "Full-time", salary: "₹4.8–6.5 LPA plus site allowance", experience: "0–3 years", position: 3, hoursAgo: 8 * DAY + 3, requirements: ["A diploma or degree in civil or electrical engineering", "Living on site three weeks a month", "Hindi"], description: "Take a 12-megawatt site near Phalodi from pegs in the sand to first power. You'll check foundations, sign off daily work, and keep everyone safe in 45-degree heat.\n\nWe provide a room, a cook and a week at home every month." }
        ]
    },
    eentgara: {
        recruiter: 7, name: "Eentgara", location: "Ahmedabad, India",
        description: "An architecture and building practice that works in brick, lime and stone. We design schools, homes and small public buildings, and we have our own masons.",
        jobs: [
            { title: "Architectural Intern", jobType: "Internship", salary: "₹15,000 a month", experience: "Students", position: 2, hoursAgo: 11, requirements: ["Fourth or fifth year of BArch", "AutoCAD, and SketchUp or Rhino", "Making models by hand", "Six months"], description: "Two days on site, three in the studio. You'll draw details, build models at 1:50, and learn from the masons how a wall really goes together.\n\nThis counts as your practical training, and we sign the paperwork on time." },
            { title: "Junior Architect", jobType: "Full-time", salary: "₹4.5–6 LPA", experience: "0–2 years", hoursAgo: 6 * DAY + 7, requirements: ["BArch and Council of Architecture registration", "Working drawings", "Gujarati or Hindi, for site"], description: "Take a primary school in Kutch from approved design to working drawings, and then to site. A senior architect checks your work every Friday. The rest of the week, it's yours." },
            { title: "Quantity Surveyor", jobType: "Contract", salary: "₹60,000 a month", experience: "3+ years", hoursAgo: 18 * DAY, requirements: ["Three years of estimating building work", "Excel", "Rate analysis for masonry and lime"], description: "A nine-month contract covering three buildings. You'll prepare bills of quantities, check contractors' claims, and tell us early when a drawing is getting expensive." }
        ]
    },

    // Education
    vidyachowk: {
        recruiter: 8, name: "Vidyachowk", location: "Kolkata, India",
        description: "After-school classes in maths, science and English for classes 6 to 10. Eight students to a teacher, seven centres in Kolkata and Howrah, and one child in four studies for free.",
        jobs: [
            { title: "Mathematics Teacher, Classes 8 to 10", jobType: "Full-time", salary: "₹4.2–6 LPA", experience: "0–3 years", position: 3, hoursAgo: 30, requirements: ["A degree in mathematics or a related subject", "BEd finished or in progress", "Bengali and English", "Afternoons and evenings, Tuesday to Saturday"], description: "Teach four small groups a day. We give you the plan and the worksheets, and you change them when they don't work and tell us why.\n\nYou'll watch another teacher once a week, and someone will watch you." },
            { title: "English Tutor, Weekends", jobType: "Part-time", salary: "₹450 an hour", experience: "Freshers welcome", position: 4, hoursAgo: 7 * DAY + 9, requirements: ["Clear spoken and written English", "Saturday and Sunday, 10 am to 4 pm", "Liking thirteen-year-olds"], description: "Help students read a whole book, argue about it, and write a page they're proud of. Groups of eight, with materials and training included." }
        ]
    },
    shikshatree: {
        recruiter: 8, name: "Shikshatree", location: "Delhi, India",
        description: "We write and illustrate workbooks for primary schools, in Hindi, English and Bengali. About 2,100 government schools use them, so a mistake on page 12 matters.",
        jobs: [
            { title: "Curriculum Writer, Primary Maths", jobType: "Full-time", salary: "₹6–8 LPA", experience: "2–5 years", hoursAgo: 4 * DAY + 2, requirements: ["Two years of teaching primary classes", "Writing instructions a seven-year-old can follow", "Hindi and English"], description: "Write the maths books for classes 1 to 3. You'll test each page in a real classroom, watch where children get stuck, and rewrite it.\n\nTwo books a year, with an illustrator beside you." },
            { title: "Education Content Intern", jobType: "Internship", salary: "₹16,000 a month", experience: "Students", position: 2, hoursAgo: 10 * DAY + 6, requirements: ["Studying education, or any subject with an interest in teaching", "Careful proofreading", "Hindi or Bengali"], description: "Three to six months of checking, testing and improving workbook pages. You'll visit schools every other week and write up what you saw." }
        ]
    },

    // Data
    aankdaworks: {
        recruiter: 9, name: "Aankdaworks", location: "Bengaluru, India",
        description: "Aankdaworks answers questions with data for farms, co-operatives and state agencies. How much rain, how much rice, and what should we do about it?",
        jobs: [
            { title: "Data Analyst", jobType: "Full-time", salary: "₹8–12 LPA", experience: "1–3 years", position: 2, hoursAgo: 8, requirements: ["SQL, and Python or R", "Charts that make one point well", "Statistics you can explain simply", "Asking what the number will be used for"], description: "Turn messy crop, price and weather data into an answer somebody can act on. You'll work directly with the client, so there's no hiding behind a dashboard.\n\nRecent questions: when should a co-operative sell its onions, and which rain gauges are lying?" },
            { title: "Data Science Intern", jobType: "Internship", salary: "₹35,000 a month", experience: "Students", hoursAgo: 5 * DAY + 5, requirements: ["Studying statistics, computer science or economics", "Python with pandas", "Curiosity about farming helps"], description: "One project, six months, your name on the report. The last intern predicted tomato prices a week ahead, and wrote honestly about the weeks it failed." },
            { title: "Data Engineer, Pipelines", jobType: "Remote", salary: "₹16–24 LPA", experience: "3–5 years", hoursAgo: 14 * DAY + 3, requirements: ["Python and SQL", "Airflow or something like it", "Data that arrives late, twice or in the wrong units"], description: "We pull from 600 weather stations, 90 markets and several spreadsheets that arrive by email. You'll make that reliable, tested and boring.\n\nRemote within India. You'll be on call one week in six, and it's usually quiet." }
        ]
    }
};

export const companies = Object.entries(listed).map(([key, { jobs, ...company }]) => ({
    ...company,
    logo: `live/logo-${key}.webp`,
    gallery: photos[key],
    jobs: jobs.map((job) => ({ position: 1, ...job }))
}));

export const students = [
    {
        fullname: "Priya Nambiar", email: "priya.nambiar@nextstop.example", contact: "+91 90000 00201", photo: "live/priya.webp", resume: "live/Priya_Nambiar_Resume.pdf",
        bio: "Final-year BBA student in Bengaluru. I ran the online shop for our college fest and found out I like fixing listings more than making posters.",
        skills: ["Google Sheets", "Excel", "Shopify", "Instagram ads", "Product listings", "Canva"],
        portfolio: [{ file: "live/work-priya.webp", title: "Campus shop, 3 weeks of sales", description: "A tracker for the 412 orders our fest shop took, with stock and refunds by day." }]
    },
    {
        fullname: "Aditya Kulkarni", email: "aditya.kulkarni@nextstop.example", contact: "+91 90000 00202", photo: "live/aditya.webp", resume: "live/Aditya_Kulkarni_CV.pdf",
        bio: "BCom graduate, CA Inter cleared. I spent a year of articleship auditing small workshops around Pune, mostly by counting things.",
        skills: ["Tally Prime", "Excel", "GST returns", "Financial statements", "Audit", "Marathi"],
        portfolio: [{ file: "live/work-aditya.webp", title: "Working capital, one page", description: "A one-page view of where a small workshop's cash is stuck, made during my articleship. The figures are changed." }]
    },
    {
        fullname: "Sneha Pillai", email: "sneha.pillai@nextstop.example", contact: "+91 90000 00203", photo: "live/sneha.webp", resume: "live/Sneha_Pillai_Resume.pdf",
        bio: "BSc in medical laboratory technology, finishing in April. Six months of hospital posting in haematology and biochemistry.",
        skills: ["Haematology", "Biochemistry", "Phlebotomy", "Quality control", "Malayalam", "Tamil"],
        portfolio: []
    },
    {
        fullname: "Rahul Verma", email: "rahul.verma@nextstop.example", contact: "+91 90000 00204", photo: "live/rahul.webp", resume: "live/rahul-verma-resume.pdf",
        bio: "Computer science, final year. I build small things people in my hostel actually use. The mess menu bot has 230 users and one very loud critic.",
        skills: ["JavaScript", "React", "Node.js", "MongoDB", "Python", "Git"],
        portfolio: [
            { file: "live/work-rahul-1.webp", title: "Mess Menu", description: "Shows today's hostel menu and lets people rate it. React and Node.js, used by 230 students." },
            { file: "live/work-rahul-2.webp", title: "Lab slot booking", description: "Replaced a paper sheet on the door. Handles clashes, and frees a slot if nobody shows up." }
        ]
    },
    {
        fullname: "Zoya Khan", email: "zoya.khan@nextstop.example", contact: "+91 90000 00205", photo: "live/zoya.webp", resume: "live/Zoya_Khan_Resume.pdf",
        bio: "Communication design student. Type, packaging and too many notebooks. I like the part where it comes back from the printer.",
        skills: ["Illustrator", "InDesign", "Figma", "Typography", "Packaging", "Screen printing"],
        portfolio: photos.zoya
    },
    {
        fullname: "Karan Patil", email: "karan.patil@nextstop.example", contact: "+91 90000 00206", photo: "live/karan.webp", resume: "live/Karan_Patil_CV.pdf",
        bio: "MBA in operations, second year. Summer internship at a parcel hub, where I cut the loading wait from 52 minutes to 31.",
        skills: ["Supply chain", "Excel", "Power BI", "Process mapping", "Lean basics", "Marathi"],
        portfolio: []
    },
    {
        fullname: "Meher Contractor", email: "meher.contractor@nextstop.example", contact: "+91 90000 00207", photo: "live/meher.webp", resume: "live/Meher_Contractor_Resume.pdf",
        bio: "Culinary arts, final year. My grandmother's dhansak is the standard I'm measured against, and I'm losing.",
        skills: ["Indian regional cooking", "Bread", "Pastry basics", "Food safety", "Menu costing"],
        portfolio: photos.meher
    },
    {
        fullname: "Devansh Solanki", email: "devansh.solanki@nextstop.example", contact: "+91 90000 00208", photo: "live/devansh.webp", resume: "live/Devansh_Solanki_Resume.pdf",
        bio: "Fifth-year architecture student in Ahmedabad. Interested in brick, shade and buildings that don't need air conditioning.",
        skills: ["AutoCAD", "SketchUp", "Rhino", "Model making", "Site measurement", "Gujarati"],
        portfolio: photos.devansh
    },
    {
        fullname: "Ritika Sen", email: "ritika.sen@nextstop.example", contact: "+91 90000 00209", photo: "live/ritika.webp", resume: "live/Ritika_Sen_CV.pdf",
        bio: "Maths graduate doing my BEd. I teach fractions with chapatis and it works better than the textbook.",
        skills: ["Mathematics", "Lesson planning", "Classroom teaching", "Bengali", "Hindi", "Worksheet design"],
        portfolio: []
    },
    {
        fullname: "Nikhil Reddy", email: "nikhil.reddy@nextstop.example", contact: "+91 90000 00210", resume: "live/Nikhil_Reddy_Resume.pdf",
        bio: "MSc Statistics. I like rainfall data, honest error bars and explaining both to my father, who farms.",
        skills: ["Python", "pandas", "SQL", "R", "Statistics", "Data visualisation"],
        portfolio: [{ file: "live/work-nikhil.webp", title: "When does the monsoon really start?", description: "Forty years of daily rainfall for one district, and how much the start date moves depending on how you define it." }]
    }
];

// [student index, job title, status, viewed by the recruiter]
export const applications = [
    [0, "E-commerce Operations Executive", "pending", true],
    [0, "Digital Marketing Associate", "pending", false],
    [0, "Merchandising Intern", "accepted", true],
    [0, "Inventory Planner", "rejected", true],
    [1, "Credit Analyst, Small Business Lending", "pending", true],
    [1, "Finance Intern", "accepted", true],
    [1, "Accounts Executive", "pending", false],
    [1, "Financial Analyst", "rejected", true],
    [2, "Medical Laboratory Technician", "pending", true],
    [2, "Phlebotomist, Home Collection", "accepted", true],
    [3, "Frontend Developer, React", "pending", false],
    [3, "Software Engineering Intern", "accepted", true],
    [3, "Full-stack Developer", "pending", true],
    [3, "Backend Engineer, Node.js", "rejected", true],
    [4, "Graphic Designer, Packaging", "pending", true],
    [4, "Design Intern, Brand and Print", "accepted", true],
    [4, "Motion Graphics Artist", "rejected", true],
    [5, "Fleet Operations Executive", "pending", false],
    [5, "Supply Chain Management Trainee", "pending", true],
    [5, "Inventory Control Analyst", "accepted", true],
    [6, "Commis Chef", "pending", true],
    [6, "Pastry Intern", "accepted", true],
    [6, "Baker, Early Shift", "pending", false],
    [7, "Architectural Intern", "pending", true],
    [7, "Junior Architect", "rejected", true],
    [8, "Mathematics Teacher, Classes 8 to 10", "pending", true],
    [8, "English Tutor, Weekends", "rejected", true],
    [8, "Education Content Intern", "accepted", true],
    [9, "Data Analyst", "pending", false],
    [9, "Data Science Intern", "pending", true]
];

export const savedJobs = [
    [0, "Category Manager, Fresh Produce"],
    [0, "Marketplace Manager"],
    [1, "Risk and Compliance Associate"],
    [2, "Clinic Coordinator"],
    [3, "QA Engineer"],
    [3, "Data Science Intern"],
    [4, "Video Editor, Documentary"],
    [5, "Warehouse Shift Supervisor"],
    [6, "Restaurant Manager"],
    [7, "Quantity Surveyor"],
    [8, "Curriculum Writer, Primary Maths"],
    [9, "Data Engineer, Pipelines"]
];
