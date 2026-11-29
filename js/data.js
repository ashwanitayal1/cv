/* ==========================================================================
   PORTFOLIO DATA — edit this file to update the site. No build step needed.
   ========================================================================== */
window.PORTFOLIO = {
  profile: {
    name: "Ashwani Tayal",
    url: "https://ashwanitayal1.github.io/cv/",   // canonical site URL (used for SEO structured data)
    title: "Senior System Manager · Solution Architect",
    company: "Primus Partners",
    location: "Delhi, India",
    email: "ashwani.tayal1990@gmail.com",
    phone: "+91 98111 99110",
    phoneRaw: "+919811199110",
    linkedin: "https://www.linkedin.com/in/ashwanitayal/",
    github: "https://github.com/ashwanitayal1",
    cv: "assets/Ashwani_Tayal_CV.pdf",
    summary:
      "14+ years designing and shipping digital public infrastructure, from state-wide identity platforms to national health surveillance, used by millions of citizens across India."
  },

  roles: [
    "digital public infrastructure.",
    "state-wide citizen platforms.",
    "API-first ecosystems.",
    "national health surveillance.",
    "offline-first field apps.",
    "scalable engineering teams."
  ],

  stats: [
    { value: 14, suffix: "+", label: "Years building" },
    { value: 20, suffix: "", label: "Platforms delivered" },
    { value: 9, suffix: "", label: "Organisations" },
    { value: 90, prefix: "<", suffix: "", label: "Days to launch Divyang Sahayak" }
  ],

  highlights: [
    {
      icon: "users",
      title: "Engineering Leadership",
      text: "Strategic technical leader architecting and deploying large-scale digital governance and enterprise-grade software."
    },
    {
      icon: "rocket",
      title: "Rapid Product Delivery",
      text: "Takes complex systems from concept to launch on tight deadlines, most recently the Divyang Sahayak Portal in under 90 days."
    },
    {
      icon: "code",
      title: "Technical Breadth",
      text: "High-availability systems in PHP (Yii2/Laravel), Python (Django) and microservices on AWS, GCP and Azure."
    },
    {
      icon: "landmark",
      title: "Public Sector Impact",
      text: "Mission-critical platforms for MoHFW, NCDC, Digital India and the Governments of Maharashtra, Uttarakhand and Meghalaya."
    },
    {
      icon: "grid",
      title: "Architecture Specialist",
      text: "API-first design, PostgreSQL/MongoDB optimisation and turning complex requirements into HLD/LLD roadmaps."
    }
  ],

  orgs: [
    "Ministry of Health & Family Welfare", "NCDC", "Digital India Corporation", "MeitY",
    "Govt. of Maharashtra", "Govt. of Uttarakhand", "Govt. of Meghalaya", "UMANG",
    "IIT Bombay", "CDAC", "Cisco", "Tata Medical & Diagnostics", "Spiceworks Ziff Davis", "Shapeways"
  ],

  /* ring: 0 = inner, 1 = middle, 2 = outer orbit */
  skills: [
    { id: "arch", group: "Architecture", ring: 0, color: "var(--accent)",
      items: ["System Design", "HLD / LLD", "Microservices", "API-First", "Serverless"] },
    { id: "backend", group: "Backend", ring: 1, color: "var(--accent-2)",
      items: ["PHP · Yii2", "Laravel", "Python · Django", "REST APIs", "CodeIgniter"] },
    { id: "data", group: "Data", ring: 1, color: "var(--accent-3)",
      items: ["PostgreSQL", "MySQL", "MongoDB", "Apache Superset", "ETL"] },
    { id: "cloud", group: "Cloud & Ops", ring: 2, color: "var(--accent-4)",
      items: ["AWS", "GCP", "Azure", "Linux", "Git"] },
    { id: "front", group: "Frontend & Mobile", ring: 2, color: "var(--accent-5)",
      items: ["React", "JavaScript ES6+", "jQuery", "Offline-first Sync", "Mobile-Web Bridge"] },
    { id: "lead", group: "Strategy", ring: 2, color: "var(--accent)",
      items: ["SRS / FRS", "Tech Roadmaps", "Stakeholders", "Agile / Scrum"] }
  ],

  /* Chronological, oldest first: the journey scrolls forward in time */
  experience: [
    {
      company: "I.I.T. Bombay", role: "Jr. Software Engineer", period: "Jan 2012 – Nov 2012", year: "2012",
      summary: "Started on NMEICT, building an automated seat allotment engine for national workshops across 180+ remote centres.",
      projects: ["nmeict"]
    },
    {
      company: "Stratbeans Consulting", role: "Software Engineer", period: "Jul 2013 – Sep 2013", year: "2013",
      summary: "Built LMS and evaluation engines with multi-tier RBAC for corporate training and CAT exam preparation.",
      projects: ["atp", "vomozo"]
    },
    {
      company: "CDAC Delhi (via GA Digital)", role: "Web Developer", period: "Sep 2013 – Oct 2015", year: "2013",
      summary: "Owned MeitY's Centre for e-Governance portal end to end, from development to hosting and STQC security clearance.",
      projects: ["ceg", "quiz"]
    },
    {
      company: "Digital India Corporation (MeitY)", role: "Web Developer · Lead Role", period: "Oct 2015 – Nov 2020", year: "2015",
      summary: "Sole architect and developer of IIDS, which scaled from 5 states to the PAN-India Krishi Sarathi with UMANG and IVRS.",
      projects: ["iids", "qr3cms", "ipmp"]
    },
    {
      company: "Cisco Systems (Velocis)", role: "Sr. Software Engineer", period: "Nov 2020 – Aug 2021", year: "2020",
      summary: "Built full-stack features and APIs for Cisco's Network Automation & Analytics Platform.",
      projects: ["cnaap"]
    },
    {
      company: "Spiceworks Ziff Davis", role: "Software Engineer SE II", period: "Aug 2021 – Jan 2022", year: "2021",
      summary: "Worked on a high-traffic B2B lead-generation engine and a cross-platform verification desktop app.",
      projects: ["launchpad"]
    },
    {
      company: "Tata Medical & Diagnostics", role: "Senior Software Engineer", period: "Jan 2022 – Jun 2023", year: "2022",
      summary: "Architected the PAN-India AMR surveillance platform whose analytics inform National Treatment Guidelines.",
      projects: ["amr", "konnifel"]
    },
    {
      company: "Critical Rivers", role: "Senior Software Engineer · Team Lead", period: "Jun 2023 – Oct 2023", year: "2023",
      summary: "Led a team on Shapeways' global 3D-printing marketplace and its Shopify and Etsy integrations.",
      projects: ["shapeways"]
    },
    {
      company: "Primus Partners", role: "Senior System Manager · Solution Architect", period: "Oct 2023 – Present", year: "Now",
      summary: "Leads architecture for state and central GovTech: identity, welfare, health surveillance and field monitoring platforms.",
      projects: ["divyang", "ukppp", "tree", "pims", "lims", "poe", "aqi"],
      current: true
    }
  ],

  filters: [
    { id: "all", label: "All" },
    { id: "featured", label: "Featured" },
    { id: "citizen", label: "Citizen Services" },
    { id: "health", label: "Health" },
    { id: "field", label: "Field & Monitoring" },
    { id: "enterprise", label: "Enterprise" },
    { id: "edtech", label: "EdTech" }
  ],

  projects: [
    {
      id: "divyang", featured: true, tags: ["citizen"],
      title: "Divyang Sahayak Portal", client: "Government of Maharashtra", company: "Primus Partners",
      role: "Solution Architect & Lead Backend Developer",
      highlight: "Live in under 90 days · Inaugurated by the Chief Minister of Maharashtra",
      tech: ["PHP · Yii2", "PostgreSQL", "REST APIs"],
      bullets: [
        "Architected and deployed a state-wide digital empowerment portal for Persons with Disabilities (PwD) in under 3 months.",
        "Designed for seamless service delivery and welfare scheme access for the Divyang Welfare Department.",
        "Built a secure PHP/Yii2 and PostgreSQL backend that protects the integrity of sensitive citizen data.",
        "Used an API-driven architecture to connect with existing government databases for real-time verification."
      ],
      links: [{ label: "Visit portal", url: "https://divyangsahayakportal.maharashtra.gov.in/site/index" }]
    },
    {
      id: "ukppp", featured: true, tags: ["citizen"],
      title: "Uttarakhand Parivar Pechan Patra", client: "Government of Uttarakhand", company: "Primus Partners",
      role: "Solution Architect",
      highlight: "State-wide family identity framework for millions of families",
      tech: ["PHP · Yii2", "Python · Django", "React", "PostgreSQL", "API Gateway"],
      bullets: [
        "Designed a hybrid-stack digital identity framework: Django for high-performance services, Yii2 for administrative modules.",
        "Built a centralised API gateway for secure data exchange between multiple government departments.",
        "Modelled a complex PostgreSQL schema that keeps diverse datasets consistent with sub-second query performance.",
        "Owned the full SDLC, from system design to stakeholder alignment, under state digital-governance and security standards.",
        "Directed a responsive, citizen-centric React interface to improve accessibility."
      ]
    },
    {
      id: "pims", featured: true, tags: ["health", "field"],
      title: "PIMS: Project Information Management System", client: "Ministry of Health & Family Welfare", company: "Primus Partners",
      role: "Solution Architect",
      highlight: "Monitors AIIMS construction projects nationwide",
      tech: ["PHP · Yii2", "PostgreSQL", "Apache Superset", "REST APIs"],
      bullets: [
        "Designed the end-to-end architecture MoHFW uses to monitor AIIMS construction projects nationwide.",
        "Integrated Apache Superset to give senior ministry officials executive KPI dashboards.",
        "Oversaw cross-platform mobile tools that collect data offline from active construction sites.",
        "Streamlined monitoring of multi-billion-rupee projects, reducing reporting delays."
      ]
    },
    {
      id: "tree", tags: ["field"],
      title: "Maharashtra Tree Plantation Monitoring", client: "Government of Maharashtra", company: "Primus Partners",
      role: "Solution Architect & Lead Backend Developer",
      highlight: "Offline-first sync for field officers with zero connectivity",
      tech: ["PHP · Yii2", "PostgreSQL", "REST APIs", "Mobile Integration"],
      bullets: [
        "Architected a state-wide system to track large-scale plantation drives across dispersed regions.",
        "Engineered an offline-first sync module so field officers collect data anywhere and sync once online.",
        "Built high-performance REST APIs between mobile field units and the central dashboard.",
        "Built a Yii2/PostgreSQL reporting engine with an interactive dashboard for progress tracking."
      ]
    },
    {
      id: "lims", tags: ["health"],
      title: "LIMS: Laboratory Information Management", client: "National Centre for Disease Control", company: "Primus Partners",
      role: "Solution Architect",
      highlight: "Digitised national laboratory workflows",
      tech: ["PHP · Yii2", "PostgreSQL", "REST APIs", "IIHP Integration"],
      bullets: [
        "Led the digital transformation of NCDC lab workflows, automating test management and result processing.",
        "Architected REST APIs for secure, real-time data sharing with external healthcare systems.",
        "Shortened turnaround for critical diagnostic reports.",
        "Kept national health laboratory data intact and confidential in PostgreSQL."
      ]
    },
    {
      id: "poe", tags: ["health", "field"],
      title: "Point of Entry (POE) Surveillance", client: "NCDC · International Airports", company: "Primus Partners",
      role: "Solution Architect",
      highlight: "Real-time border health screening at airports",
      tech: ["PHP · Yii2", "PostgreSQL", "REST APIs", "Mobile"],
      bullets: [
        "Built a mobile-first app for officers at international airports to run questionnaire-based health screening.",
        "Implemented high-concurrency APIs that sync field data live with the IIHP platform.",
        "Replaced manual reporting, increasing the volume and accuracy of surveillance data."
      ]
    },
    {
      id: "aqi", tags: ["health"],
      title: "AQI Alert & Escalation System", client: "IIHP Platform", company: "Primus Partners",
      role: "Solution Architect",
      highlight: "Automated escalations on critical air-quality thresholds",
      tech: ["PHP · Yii2", "PostgreSQL", "REST APIs", "IIHP"],
      bullets: [
        "Engineered an alert engine that monitors air quality and escalates to officials at critical AQI thresholds.",
        "Integrated with the Integrated Health Information Platform for live sync and fast notifications.",
        "Built a command-centre dashboard that tracks authorities' response rates and accountability."
      ]
    },
    {
      id: "amr", featured: true, tags: ["health"],
      title: "AMR Surveillance Platform", client: "Tata Medical & Diagnostics", company: "Tata Medical & Diagnostics",
      role: "Technical Lead / Architect",
      highlight: "99.9% uptime for labs across India · Informs National Treatment Guidelines",
      tech: ["PHP", "MySQL", "REST APIs", "Bulk ETL", "Analytics"],
      bullets: [
        "Architected omni-channel ingestion of lab results from hospitals across India via APIs, web and bulk Excel.",
        "Built analytics that turn raw diagnostics into trend reports for National Treatment Guidelines.",
        "Built multi-layer filtering over millions of records by geography, pathogen and resistance pattern.",
        "Maintained 99.9% uptime for participating labs nationwide."
      ]
    },
    {
      id: "shapeways", tags: ["enterprise"],
      title: "Global 3D Manufacturing & E-Commerce", client: "Shapeways, New York", company: "Critical Rivers",
      role: "Senior Software Engineer / Team Lead",
      highlight: "Multi-channel commerce across international regions",
      tech: ["PHP", "Shopify API", "Etsy API", "API Orchestration"],
      bullets: [
        "Managed and optimised core operations of a global 3D-printing marketplace.",
        "Maintained high-volume Shopify and Etsy integrations for listings, orders and inventory.",
        "Mentored a junior team through code reviews and engineering best practices.",
        "Refined order-processing logic between the storefront and physical printing hubs."
      ]
    },
    {
      id: "konnifel", tags: ["edtech"],
      title: "Konnifel: Internship & Academic Portal", client: "Tata Medical & Diagnostics", company: "Tata Medical & Diagnostics",
      role: "Team Lead",
      highlight: "Marketplace connecting professors with interns",
      tech: ["PHP · Yii", "Payment Gateway", "Recommendations"],
      bullets: [
        "Led a cross-functional team through the full SDLC, from architecture to deployment.",
        "Built an automated exam engine, a student recommendation system and secure payment integration.",
        "Owned technical architecture decisions and mentored developers."
      ]
    },
    {
      id: "launchpad", tags: ["enterprise"],
      title: "Launchpad & Casper", client: "Spiceworks Ziff Davis", company: "Spiceworks Ziff Davis",
      role: "Full Stack Developer",
      highlight: "High-traffic B2B lead generation and verification",
      tech: ["PHP", "JavaScript", "Desktop App"],
      bullets: [
        "Developed Launchpad, a high-traffic app to capture and qualify leads for global B2B campaigns.",
        "Maintained Casper, a desktop app for cross-platform social verification of leads.",
        "Cut latency in the lead delivery pipeline by optimising capture forms and backend logic."
      ]
    },
    {
      id: "cnaap", tags: ["enterprise"],
      title: "CNAAP: Network Automation & Analytics", client: "Cisco Systems", company: "Velocis Systems",
      role: "Senior Full-Stack Developer",
      highlight: "Enterprise-scale network automation",
      tech: ["PHP", "REST APIs", "Analytics"],
      bullets: [
        "Led full-stack development of new modules for managing large enterprise networks.",
        "Optimised REST APIs between networking hardware and the central analytics dashboard.",
        "Debugged and tuned core modules to improve uptime and reliability.",
        "Built analytics components to visualise real-time trends and automate configuration."
      ]
    },
    {
      id: "iids", featured: true, tags: ["citizen", "field"],
      title: "IIDS → Krishi Sarathi", client: "Digital India Corporation (MeitY)", company: "Digital India Corporation",
      role: "Lead Architect & Full-Stack Developer (Sole Developer)",
      highlight: "Scaled from 5 states to PAN-India · Sole developer",
      tech: ["PHP", "PostgreSQL", "REST APIs", "UMANG", "IVRS"],
      bullets: [
        "Conceived, architected and single-handedly built the Interactive Information Dissemination System.",
        "Scaled from five states, including Andhra Pradesh and Telangana, to the PAN-India rollout as Krishi Sarathi.",
        "Engineered a push-pull advisory model linking farmers and experts over web, mobile and toll-free IVRS.",
        "Built the APIs that put agro-services on UMANG, the Government of India's single-window app."
      ],
      links: [
        { label: "AP & Telangana", url: "http://akps.in" },
        { label: "Meghalaya", url: "http://1917iteams.in" },
        { label: "Mizoram & Tripura", url: "http://m4agri.dic.gov.in" }
      ]
    },
    {
      id: "qr3cms", tags: ["field", "citizen"],
      title: "QR3CMS: QR-Coded Check Post Management", client: "Government of Meghalaya", company: "Digital India Corporation",
      role: "Full-Stack Developer",
      highlight: "Stopping illegal mineral transport with QR verification",
      tech: ["PHP", "QR", "IVRS Click-to-Call", "Mobile APIs"],
      bullets: [
        "Built web and mobile systems for mineral transport, replacing manual tracking with QR-coded verification.",
        "Integrated click-to-call IVRS for immediate verification at state check posts."
      ],
      links: [{ label: "Visit", url: "https://icms.digitalindiacorporation.in/I2CMS" }]
    },
    {
      id: "ipmp", tags: ["field"],
      title: "IPMP: Infra Project Management", client: "Chief Minister's Office, Meghalaya", company: "Digital India Corporation",
      role: "Full-Stack Developer",
      highlight: "Real-time infrastructure tracking for the CMO",
      tech: ["PHP", "REST APIs", "Analytics Dashboard"],
      bullets: [
        "Built a project tracker for the CMO to monitor infrastructure progress in real time.",
        "Engineered mobile APIs so site engineers could upload photos and progress straight to the dashboard."
      ],
      links: [{ label: "Visit", url: "https://pms.digitalindiacorporation.in/PMS" }]
    },
    {
      id: "ceg", tags: ["citizen"],
      title: "Centre for e-Governance Portal", client: "MeitY · CDAC Delhi", company: "CDAC Delhi",
      role: "Full Stack Developer",
      highlight: "STQC-cleared official government portal",
      tech: ["PHP · Yii", "MySQL", "Mercurial"],
      bullets: [
        "Owned full-stack development and maintenance of the official CeG portal.",
        "Led hosting and the mandatory STQC security audit clearance.",
        "Built a national discussion forum, conference registration and feedback modules.",
        "Engineered an admin backend for visits, moderation and live updates."
      ],
      links: [{ label: "Visit", url: "http://www.ceg.meity.gov.in" }]
    },
    {
      id: "quiz", tags: ["edtech"],
      title: "Online Assessment Engine", client: "CDAC Delhi", company: "CDAC Delhi",
      role: "Full Stack Developer",
      highlight: "Real-time quiz engine for visiting students",
      tech: ["PHP · Yii", "MySQL"],
      bullets: [
        "Designed a web quiz application with a real-time results engine.",
        "Built a CMS for question banks, topics and visitor performance analysis."
      ]
    },
    {
      id: "atp", tags: ["edtech", "enterprise"],
      title: "ATP: Autumn Test Pad LMS", client: "Stratbeans Consulting", company: "Stratbeans Consulting",
      role: "Backend Developer",
      highlight: "Corporate training and evaluation engine",
      tech: ["PHP · Yii", "MySQL", "RBAC"],
      bullets: [
        "Enhanced an LMS for corporate training and employee evaluation.",
        "Implemented RBAC workflows for administrators, managers and users.",
        "Improved the evaluation engine's scoring logic and UI scalability."
      ]
    },
    {
      id: "vomozo", tags: ["edtech"],
      title: "Vomozo: CAT Prep Portal", client: "Stratbeans Consulting", company: "Stratbeans Consulting",
      role: "Backend Developer",
      highlight: "Mock tests for MBA aspirants",
      tech: ["PHP · Yii", "MySQL"],
      bullets: [
        "Built mock-test and performance tracking modules for a high-traffic app.",
        "Iterated quickly as exam patterns and user feedback changed."
      ]
    },
    {
      id: "nmeict", tags: ["edtech"],
      title: "NMEICT Seat Allotment", client: "IIT Bombay · Ministry of Education", company: "I.I.T. Bombay",
      role: "Backend Developer",
      highlight: "Automated allotment across 180+ remote centres",
      tech: ["PostgreSQL", "JavaScript", "Linux"],
      bullets: [
        "Built an automated seat allotment module using preference and first-come-first-served logic.",
        "Engineered server- and client-side validation for thousands of participants.",
        "Optimised PostgreSQL for concurrent registration sessions.",
        "Contributed to the national 'Empowerment of Students & Teachers' initiative."
      ]
    }
  ],

  education: [
    { degree: "M.Tech, Computer Science & Engineering", school: "School of PG Engineering, Maharshi Dayanand University", period: "2012 – 2014", score: "72.59%" },
    { degree: "B.Tech, Information Technology", school: "Laxmi Devi Institute of Engineering & Technology, RTU", period: "2007 – 2011", score: "74.24%" }
  ]
};
