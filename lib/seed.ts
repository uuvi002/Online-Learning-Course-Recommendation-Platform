import { DB, Course, Lesson, User } from "./types";
import crypto from "crypto";

const now = "2025-01-01T00:00:00.000Z";
const demoPasswordHash = crypto.createHash("sha256").update("demo1234").digest("hex");

function uid(prefix: string, n: number) {
  return `${prefix}-${String(n).padStart(3, "0")}`;
}

const users: User[] = [
  { id: uid("usr", 1), email: "student@demo.com", password: demoPasswordHash, name: "Aarav Sharma", role: "STUDENT", skills: ["JavaScript", "HTML", "CSS"], goalSkills: ["React", "Node.js", "Python", "Machine Learning"], createdAt: now },
  { id: uid("usr", 2), email: "instructor@demo.com", password: demoPasswordHash, name: "Dr. Meera Iyer", role: "INSTRUCTOR", skills: ["Python", "Data Science", "Machine Learning"], goalSkills: [], createdAt: now },
  { id: uid("usr", 3), email: "admin@demo.com", password: demoPasswordHash, name: "Rahul Verma", role: "ADMIN", skills: [], goalSkills: [], createdAt: now },
  { id: uid("usr", 4), email: "sneha@demo.com", password: demoPasswordHash, name: "Sneha Patel", role: "STUDENT", skills: ["Python", "SQL"], goalSkills: ["Data Science", "Machine Learning", "Deep Learning"], createdAt: now },
  { id: uid("usr", 5), email: "vikram@demo.com", password: demoPasswordHash, name: "Vikram Singh", role: "STUDENT", skills: ["Java", "SQL"], goalSkills: ["Spring Boot", "Docker", "Kubernetes"], createdAt: now },
];

const courses: Course[] = [
  { id: uid("crs", 1), title: "Complete React & Next.js Developer Bootcamp", subtitle: "From zero to production React apps with hooks, state, and the App Router.", desc: "Master modern React with functional components, hooks, context, and Next.js 15. Build a full e-commerce store, learn data fetching, server components, and deployment.", level: "BEGINNER", skills: ["React", "Next.js", "JavaScript", "Tailwind CSS"], tags: ["Frontend", "JavaScript", "Web Development"], thumbUrl: "", color: "#0ea5e9", emoji: "⚛️", authorId: uid("usr", 2), price: 499, createdAt: now },
  { id: uid("crs", 2), title: "Node.js & Express: Build REST APIs", subtitle: "Design scalable RESTful APIs with Node, Express, and MongoDB.", desc: "Learn Node.js from the ground up. Build REST APIs with Express, model data with Mongoose, add auth with JWT, and write tests. Deploy to production.", level: "BEGINNER", skills: ["Node.js", "Express", "REST APIs", "MongoDB"], tags: ["Backend", "JavaScript"], thumbUrl: "", color: "#16a34a", emoji: "🟢", authorId: uid("usr", 2), price: 399, createdAt: now },
  { id: uid("crs", 3), title: "Data Science & Machine Learning A-Z", subtitle: "Python, Pandas, scikit-learn, and real ML projects.", desc: "A complete hands-on path: Python, NumPy, Pandas, data visualization, statistics, and machine learning with scikit-learn. Work on regression, classification, clustering, and a capstone project.", level: "INTERMEDIATE", skills: ["Python", "Pandas", "scikit-learn", "Machine Learning", "Data Science"], tags: ["Data Science", "AI", "Python"], thumbUrl: "", color: "#7c3aed", emoji: "🤖", authorId: uid("usr", 2), price: 799, createdAt: now },
  { id: uid("crs", 4), title: "Deep Learning & Neural Networks", subtitle: "TensorFlow/Keras: CNNs, RNNs, and transformers for real problems.", desc: "Understand neural networks deeply. Build CNNs for image classification, RNNs for time series, and work with attention models. Hands-on projects with TensorFlow and Keras.", level: "ADVANCED", skills: ["Deep Learning", "TensorFlow", "Python", "Neural Networks"], tags: ["AI", "Data Science", "Python"], thumbUrl: "", color: "#db2777", emoji: "🧠", authorId: uid("usr", 2), price: 999, createdAt: now },
  { id: uid("crs", 5), title: "PostgreSQL & SQL Mastery", subtitle: "Design relational databases and write powerful SQL queries.", desc: "Master SQL and PostgreSQL: joins, indexing, transactions, window functions, and performance tuning. Build a normalized schema for a real-world LMS.", level: "BEGINNER", skills: ["SQL", "PostgreSQL", "Databases"], tags: ["Backend", "Databases"], thumbUrl: "", color: "#f59e0b", emoji: "🐘", authorId: uid("usr", 2), price: 349, createdAt: now },
  { id: uid("crs", 6), title: "CSS & Tailwind CSS: Modern Styling", subtitle: "Build beautiful, responsive interfaces fast with Tailwind.", desc: "Learn modern CSS layout with Flexbox and Grid, then speed up with Tailwind CSS. Build responsive landing pages, dashboards, and design systems.", level: "BEGINNER", skills: ["CSS", "Tailwind CSS", "UI Design"], tags: ["Frontend", "Design"], thumbUrl: "", color: "#06b6d4", emoji: "🎨", authorId: uid("usr", 2), price: 299, createdAt: now },
  { id: uid("crs", 7), title: "Docker & Kubernetes for Developers", subtitle: "Containerize apps and orchestrate them at scale.", desc: "Containerize Node/Python apps with Docker, write Dockerfiles, use Docker Compose, then move to Kubernetes: pods, deployments, services, and ingress.", level: "INTERMEDIATE", skills: ["Docker", "Kubernetes", "DevOps"], tags: ["DevOps", "Backend"], thumbUrl: "", color: "#2563eb", emoji: "🐳", authorId: uid("usr", 2), price: 599, createdAt: now },
  { id: uid("crs", 8), title: "Python for Everybody: Zero to Hero", subtitle: "Programming fundamentals and automation with Python 3.", desc: "Learn Python from scratch: syntax, data structures, functions, OOP, file I/O, and automation scripts. Perfect first language.", level: "BEGINNER", skills: ["Python", "Automation"], tags: ["Programming", "Python"], thumbUrl: "", color: "#ca8a04", emoji: "🐍", authorId: uid("usr", 2), price: 249, createdAt: now },
  { id: uid("crs", 9), title: "Flutter & Mobile App Development", subtitle: "Build iOS and Android apps from one Dart codebase.", desc: "Create cross-platform mobile apps with Flutter. Learn widgets, state management, navigation, and publish to app stores.", level: "INTERMEDIATE", skills: ["Flutter", "Dart", "Mobile Development"], tags: ["Mobile", "Frontend"], thumbUrl: "", color: "#0d9488", emoji: "📱", authorId: uid("usr", 2), price: 699, createdAt: now },
  { id: uid("crs", 10), title: "System Design & Architecture", subtitle: "Design scalable systems: load balancers, caching, queues, sharding.", desc: "Learn to design large-scale distributed systems. Cover caching with Redis, message queues, CDNs, database sharding, and microservices. Includes whiteboarding practice.", level: "ADVANCED", skills: ["System Design", "Microservices", "Redis"], tags: ["Backend", "Architecture"], thumbUrl: "", color: "#dc2626", emoji: "🏗️", authorId: uid("usr", 2), price: 899, createdAt: now },
  { id: uid("crs", 11), title: "Cybersecurity Fundamentals", subtitle: "Network security, encryption, and ethical hacking basics.", desc: "Learn core security concepts: threats, cryptography, network security, and OWASP top 10. Hands-on labs with basic tooling.", level: "INTERMEDIATE", skills: ["Cybersecurity", "Networking"], tags: ["Security"], thumbUrl: "", color: "#4b5563", emoji: "🔐", authorId: uid("usr", 2), price: 549, createdAt: now },
  { id: uid("crs", 12), title: "Product Management for Tech Teams", subtitle: "Roadmaps, prioritization, and shipping great products.", desc: "Learn the full product lifecycle: discovery, user research, PRDs, prioritization, metrics, and working with engineering/design.", level: "BEGINNER", skills: ["Product Management", "Strategy"], tags: ["Management", "Business"], thumbUrl: "", color: "#9333ea", emoji: "📦", authorId: uid("usr", 2), price: 449, createdAt: now },
];

const lessonLibrary: Record<string, { title: string; dur: number; content: string; quiz?: { q: string; options: string[]; answerIndex: number }[] }[]> = {
  [courses[0].id]: [
    { title: "Course Overview & Setup", dur: 480, content: "Welcome! In this module you'll set up Node.js, VS Code, and create your first Next.js app with create-next-app.\n\n... Install Node 20+, run `npx create-next-app@latest`, and explore the project structure. We'll build a real e-commerce store step by step.\n\n## Key takeaways\n- Scaffold a Next.js app\n- Understand the App Router\n- Run a dev server" },
    { title: "React Fundamentals: JSX & Components", dur: 900, content: "Learn JSX, functional components, props, and composition. We'll build reusable UI components.\n\n## Components\nComponents are functions that return JSX. Props let parents pass data to children.\n\n```jsx\nfunction Card({ title }) { return <div className=\"card\">{title}</div>; }\n```" },
    { title: "Hooks: useState & useEffect", dur: 760, content: "Manage state and side effects with hooks. We'll build a counter, a form, and fetch data with useEffect.\n\n## useState\n`const [count, setCount] = useState(0)` returns state and a setter.\n\n## useEffect\nRun code after render, e.g. fetching data." },
    { title: "Next.js App Router & Data Fetching", dur: 840, content: "Use Server Components, Client Components, layout files, and fetch data. We'll also cover `next/link` and routing." },
    { title: "Final Project: Build a Store", dur: 1200, content: "Combine everything into a production-ready store with cart, routing, and styling." },
  ],
  [courses[1].id]: [
    { title: "Node.js Setup & First Server", dur: 600, content: "Install Node, create a project, and build a minimal HTTP server with Express.\n\n## First server\n```js\nconst express = require('express');\nconst app = express();\napp.get('/', (req,res)=>res.send('Hello'));\napp.listen(3000);\n```" },
    { title: "RESTful API Design", dur: 720, content: "Learn REST conventions: resources, methods, status codes, and routing." },
    { title: "Express Middleware & Error Handling", dur: 660, content: "Write middleware for logging, auth, and centralized error handling." },
    { title: "Authentication with JWT", dur: 900, content: "Implement register/login with hashed passwords and JWT tokens." },
  ],
  [courses[2].id]: [
    { title: "Python & NumPy Primer", dur: 600, content: "Quick Python review and vectorized computing with NumPy." },
    { title: "Data Analysis with Pandas", dur: 840, content: "Load, clean, reshape, and aggregate data with DataFrames." },
    { title: "Feature Engineering & Visualization", dur: 720, content: "Create features and explore distributions with matplotlib/seaborn." },
    { title: "Intro to scikit-learn & Regression", dur: 900, content: "Train linear regression on real data, evaluate with metrics." },
    { title: "Classification & Clustering", dur: 960, content: "Logistic regression, decision trees, and K-Means." },
    { title: "Capstone: End-to-end ML Pipeline", dur: 1500, content: "Build a full pipeline: data → model → evaluation → deployment." },
  ],
  [courses[3].id]: [
    { title: "Neural Networks from Scratch", dur: 900, content: "Understand perceptrons, activation functions, backpropagation." },
    { title: "TensorFlow & Keras Basics", dur: 840, content: "Build your first NN with Keras on MNIST." },
    { title: "Convolutional Neural Networks", dur: 1080, content: "Architecture, pooling, and augmentation for image tasks." },
    { title: "RNNs & Sequence Models", dur: 1080, content: "LSTM/GRU for time series and text." },
    { title: "Attention & Transformers", dur: 1200, content: "Self-attention, positional encoding, and modern transformer architecture." },
  ],
  [courses[4].id]: [
    { title: "Databases & Relational Design", dur: 660, content: "Why relational? Keys, normalization, and schema design." },
    { title: "SQL Essentials: SELECT, JOIN, GROUP BY", dur: 840, content: "Write queries with joins, aggregations, and subqueries." },
    { title: "Indexing & Performance", dur: 720, content: "How indexes speed up reads and when they hurt writes." },
    { title: "Transactions & Window Functions", dur: 780, content: "ACID, transactions, and analytical window functions." },
  ],
  [courses[5].id]: [
    { title: "CSS Layout: Flexbox & Grid", dur: 900, content: "Modern layout with Flexbox and CSS Grid for responsive UI." },
    { title: "Responsive Design Basics", dur: 600, content: "Media queries, fluid typography, and mobile-first approach." },
    { title: "Tailwind CSS Fundamentals", dur: 780, content: "Utility classes, theming, and rapid UI development." },
    { title: "Build a Design System", dur: 900, content: "Create a reusable component library with Tailwind." },
  ],
  [courses[6].id]: [
    { title: "Containerization with Docker", dur: 960, content: "Images, containers, Dockerfiles, and Docker Compose." },
    { title: "Docker Compose for Microservices", dur: 720, content: "Orchestrate multiple services with compose." },
    { title: "Kubernetes Fundamentals", dur: 1080, content: "Pods, deployments, services, config maps, and ingress." },
    { title: "Scaling & Observability", dur: 900, content: "Horizontal scaling, probes, and logging/monitoring." },
  ],
  [courses[7].id]: [
    { title: "Hello, Python!", dur: 480, content: "Syntax, variables, and your first Python program." },
    { title: "Data Structures & Control Flow", dur: 720, content: "Lists, dicts, tuples, sets, loops, and conditionals." },
    { title: "Functions & OOP", dur: 780, content: "Write reusable functions and classes." },
    { title: "Automation & File Handling", dur: 660, content: "Script tasks, read/write files, and parse CSV/JSON." },
  ],
  [courses[8].id]: [
    { title: "Flutter Setup & Widgets", dur: 720, content: "Install Flutter, understand widget tree, build a first screen." },
    { title: "Layout & Navigation", dur: 720, content: "Rows, columns, stacks, and routes." },
    { title: "State Management", dur: 900, content: "setState, Provider, and inherited widgets." },
    { title: "Publishing Your App", dur: 600, content: "Build for iOS/Android and ship to stores." },
  ],
  [courses[9].id]: [
    { title: "Scaling Fundamentals", dur: 900, content: "Vertical vs horizontal scaling, availability, and consistency." },
    { title: "Caching with Redis", dur: 840, content: "Caching strategies, TTL, and cache invalidation." },
    { title: "Message Queues & Async", dur: 900, content: "Decouple services with queues: RabbitMQ, Kafka." },
    { title: "Database Sharding & Replication", dur: 900, content: "Partition data, read replicas, and consistency models." },
    { title: "Microservices Best Practices", dur: 960, content: "Service boundaries, API gateways, and observability." },
  ],
  [courses[10].id]: [
    { title: "Threat Modeling Basics", dur: 600, content: "Identify assets, threats, and attack surfaces." },
    { title: "Cryptography Fundamentals", dur: 840, content: "Symmetric/asymmetric encryption, hashing, and PKI." },
    { title: "Network Security", dur: 720, content: "Firewalls, VPNs, TLS, and secure protocols." },
    { title: "Web Application Security (OWASP)", dur: 900, content: "Top 10 risks: injection, XSS, CSRF, broken auth." },
  ],
  [courses[11].id]: [
    { title: "What is Product Management?", dur: 600, content: "Role of a PM, the product lifecycle, and stakeholders." },
    { title: "Discovery & User Research", dur: 720, content: "Interviews, surveys, and defining user problems." },
    { title: "PRDs & Prioritization", dur: 780, content: "Write clear requirements and prioritize with frameworks." },
    { title: "Metrics & Shipping", dur: 660, content: "Define KPIs, launch, iterate, and learn." },
  ],
};

const lessons: Lesson[] = [];
let lessonSeq = 1;
for (const c of courses) {
  const arr = lessonLibrary[c.id] || [];
  arr.forEach((l, i) => {
    lessons.push({
      id: uid("lsn", lessonSeq++),
      courseId: c.id,
      title: l.title,
      contentMd: l.content,
      order: i + 1,
      durationS: l.dur,
      ...(i === arr.length - 1
        ? {
            quiz: {
              title: `${c.title} — Final Quiz`,
              passPct: 70,
              items: [
                { q: `Which statement about ${c.skills[0] || "this topic"} is correct?`, options: ["Option A is correct", "Option B is correct", "Option C is correct", "All are wrong"], answerIndex: 0 },
                { q: "What does this course primarily cover?", options: [c.title, "Cooking", "Gardening", "History"], answerIndex: 0 },
                { q: "How is progress tracked in this LMS?", options: ["By completing lessons and quizzes", "By email", "Not tracked", "Manually"], answerIndex: 0 },
              ],
            },
          }
        : {}),
    });
  });
}

export const seedData: DB = {
  users,
  courses,
  lessons,
  enrollments: [
    { id: uid("enr", 1), userId: uid("usr", 1), courseId: uid("crs", 1), status: "ACTIVE", startedAt: now },
    { id: uid("enr", 2), userId: uid("usr", 1), courseId: uid("crs", 5), status: "COMPLETED", startedAt: now, completedAt: now },
    { id: uid("enr", 3), userId: uid("usr", 4), courseId: uid("crs", 3), status: "ACTIVE", startedAt: now },
    { id: uid("enr", 4), userId: uid("usr", 5), courseId: uid("crs", 7), status: "ACTIVE", startedAt: now },
  ],
  progress: [],
  ratings: [
    { id: uid("rtg", 1), userId: uid("usr", 1), courseId: uid("crs", 1), stars: 5, comment: "Excellent course!", createdAt: now },
    { id: uid("rtg", 2), userId: uid("usr", 1), courseId: uid("crs", 5), stars: 4, comment: "Great SQL primer.", createdAt: now },
    { id: uid("rtg", 3), userId: uid("usr", 4), courseId: uid("crs", 3), stars: 5, comment: "Loved the ML projects.", createdAt: now },
    { id: uid("rtg", 4), userId: uid("usr", 5), courseId: uid("crs", 7), stars: 4, comment: "Solid Docker content.", createdAt: now },
  ],
  interactions: [
    { id: uid("int", 1), userId: uid("usr", 1), courseId: uid("crs", 2), event: "view", ts: now },
    { id: uid("int", 2), userId: uid("usr", 1), courseId: uid("crs", 4), event: "wishlist", ts: now },
    { id: uid("int", 3), userId: uid("usr", 1), courseId: uid("crs", 5), event: "enroll", ts: now },
    { id: uid("int", 4), userId: uid("usr", 1), courseId: uid("crs", 1), event: "enroll", ts: now },
    { id: uid("int", 5), userId: uid("usr", 4), courseId: uid("crs", 4), event: "view", ts: now },
    { id: uid("int", 6), userId: uid("usr", 4), courseId: uid("crs", 3), event: "enroll", ts: now },
    { id: uid("int", 7), userId: uid("usr", 5), courseId: uid("crs", 7), event: "enroll", ts: now },
    { id: uid("int", 8), userId: uid("usr", 5), courseId: uid("crs", 10), event: "view", ts: now },
  ],
  wishlists: [{ id: uid("wsh", 1), userId: uid("usr", 1), courseId: uid("crs", 4), createdAt: now }],
  sessions: [],
};
