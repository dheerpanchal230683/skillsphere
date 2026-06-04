import fs from "fs";
import path from "path";
import pg from "pg";
import { MongoClient, Db } from "mongodb";

const { Pool } = pg;

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  college: string;
  branch: string;
  year: string;
  bio: string;
  profilePhoto: string;
  skillsToTeach: string[];
  skillsToLearn: string[];
  availability: string;
  github?: string;
  linkedin?: string;
  rating: number;
  totalSessions: number;
  badges: string[];
  bookmarkedUsers: string[];
  createdAt: string;
}

export interface Request {
  id: string;
  senderId: string;
  receiverId: string;
  teachSkill: string;
  learnSkill: string;
  notes: string;
  status: "pending" | "accepted" | "rejected" | "completed";
  createdAt: string;
}

export interface Session {
  id: string;
  requestId?: string;
  teacherId: string;
  learnerId: string;
  topic: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: string;
  locationType: "online" | "offline";
  meetingLink: string;
  notes: string;
  status: "pending" | "scheduled" | "completed" | "cancelled";
  aiAgenda?: {
    agenda: string[];
    objectives: string[];
    checklist: string[];
  };
  aiSummary?: {
    summary: string;
    learnings: string[];
    suggestions: string;
  };
  createdAt: string;
}

export interface Review {
  id: string;
  sessionId: string;
  reviewerId: string;
  revieweeId: string;
  communication: number; // 1-5
  knowledge: number; // 1-5
  helpfulness: number; // 1-5
  comment: string;
  aiSentiment?: "Positive" | "Neutral" | "Negative";
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  title?: string;
  category?: string;
  tags?: string[];
  content: string;
  likes: string[]; // user IDs
  comments: Array<{
    id: string;
    userId: string;
    userName: string;
    userPhoto: string;
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
}

export interface CommunityPostResponse {
  id: string;
  postId: string;
  postTitle: string;
  senderId: string;
  senderName: string;
  senderPhoto: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

export interface FullDatabase {
  users: User[];
  requests: Request[];
  sessions: Session[];
  reviews: Review[];
  posts: Post[];
  feedResponses?: CommunityPostResponse[];
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "db.json");

// --- MongoDB Seed Data ---
const MONGO_SEED_USERS: User[] = [
  {
    id: "user-1",
    name: "Aarav Sharma",
    email: "aarav@college.edu",
    passwordHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92",
    college: "Indian Institute of Technology, Bombay",
    branch: "Computer Science",
    year: "3rd Year",
    bio: "Passionate Full-Stack Developer specializing in React, Next.js, and Node.js. Always eager to build beautiful user interfaces. Looking to learn professional UI/UX Design to perfect my frontend projects!",
    profilePhoto: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
    skillsToTeach: ["React.js", "Node.js", "Java", "REST APIs", "Tailwind CSS"],
    skillsToLearn: ["UI/UX Design", "Figma", "Video Editing", "Content Writing"],
    availability: "Weekends and Weekday Evenings (after 6 PM)",
    github: "github.com/aaravdev",
    linkedin: "linkedin.com/in/aaravsharma",
    rating: 4.9,
    totalSessions: 14,
    badges: ["First Mentor", "Knowledge Champion", "Top Teacher"],
    bookmarkedUsers: [],
    createdAt: "2026-01-15T08:30:00.000Z"
  },
  {
    id: "user-2",
    name: "Ananya Iyer",
    email: "ananya@college.edu",
    passwordHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92",
    college: "Indian Institute of Technology, Bombay",
    branch: "Design & Creative Arts",
    year: "2nd Year",
    bio: "UI/UX Designer who loves crafting pristine wireframes, interactive prototypes, and vibrant color palettes in Figma. I want to learn React to bring my designs to life dynamically in HTML/CSS/JS!",
    profilePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    skillsToTeach: ["UI/UX Design", "Figma", "Illustrator", "Typography", "Prototyping"],
    skillsToLearn: ["React.js", "Tailwind CSS", "Git & GitHub"],
    availability: "Tuesday, Thursday afternoon & Saturdays",
    github: "github.com/ananyadesigns",
    linkedin: "linkedin.com/in/ananyaiyer",
    rating: 4.8,
    totalSessions: 8,
    badges: ["First Learner", "Skill Master"],
    bookmarkedUsers: [],
    createdAt: "2026-02-10T10:00:00.000Z"
  },
  {
    id: "user-3",
    name: "Kabir Malik",
    email: "kabir@college.edu",
    passwordHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92",
    college: "Delhi Technological University",
    branch: "Information Technology",
    year: "4th Year",
    bio: "Data Science student diving deep into Machine Learning, PyTorch, and NLP. I want to learn Video Editing and Storytelling to launch a YouTube channel explaining complex AI topics in simple language.",
    profilePhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    skillsToTeach: ["Python", "Machine Learning", "Data Analysis", "SQL", "Git & GitHub"],
    skillsToLearn: ["Video Editing", "Content Writing", "Public Speaking"],
    availability: "Mondays & Wednesdays (flexible)",
    github: "github.com/kabirdata",
    linkedin: "linkedin.com/in/kabirmalik",
    rating: 4.7,
    totalSessions: 11,
    badges: ["First Mentor", "First Learner"],
    bookmarkedUsers: [],
    createdAt: "2026-03-05T14:20:00.000Z"
  },
  {
    id: "user-4",
    name: "Riya Sen",
    email: "riya@college.edu",
    passwordHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92",
    college: "Delhi Technological University",
    branch: "Electronics & Communication",
    year: "3rd Year",
    bio: "Freelance creator and YouTube editor. I edit visual storytelling using Premiere Pro & After Effects. Seeking someone to teach me basic Python and SQL to do data analytics on my videos and viewers.",
    profilePhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    skillsToTeach: ["Video Editing", "Premiere Pro", "After Effects", "Content Writing", "Photography"],
    skillsToLearn: ["Python", "SQL", "Public Speaking"],
    availability: "Weekday afternoons and Sundays",
    github: "github.com/riyacreates",
    linkedin: "linkedin.com/in/riyasen",
    rating: 4.95,
    totalSessions: 19,
    badges: ["First Mentor", "Top Learner", "Knowledge Champion"],
    bookmarkedUsers: [],
    createdAt: "2026-02-28T09:15:00.000Z"
  },
  {
    id: "user-5",
    name: "Dev Patel",
    email: "dev@college.edu",
    passwordHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92",
    college: "BITS Pilani",
    branch: "Mechanical Engineering",
    year: "4th Year",
    bio: "Classical guitarist and bedroom music producer. I love teaching music theory and instrumental playing. Keen on finding a peer who can teach me Node.js and full-stack development to host my portfolio.",
    profilePhoto: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200",
    skillsToTeach: ["Guitar", "Music Theory", "Photography", "Public Speaking"],
    skillsToLearn: ["Node.js", "React.js", "REST APIs"],
    availability: "Friday evenings & Weekends",
    github: "github.com/devmusic",
    linkedin: "linkedin.com/in/devpatel",
    rating: 4.6,
    totalSessions: 6,
    badges: ["First Mentor"],
    bookmarkedUsers: [],
    createdAt: "2026-04-12T11:45:00.000Z"
  }
];

const MONGO_SEED_REQUESTS: Request[] = [
  {
    id: "req-1",
    senderId: "user-2",
    receiverId: "user-1",
    teachSkill: "UI/UX Design",
    learnSkill: "React.js",
    notes: "Hey Aarav! I saw your portfolio and it holds incredible coding logic. However, the styling of elements could be improved with standard visual hierarchies. I would love to teach you Figma prototyping and UI principles in exchange for React basics!",
    status: "pending",
    createdAt: "2026-06-03T10:00:00.000Z"
  },
  {
    id: "req-2",
    senderId: "user-4",
    receiverId: "user-3",
    teachSkill: "Video Editing",
    learnSkill: "Python",
    notes: "Hi Kabir, I saw that you want to create a YouTube channel. I can teach you Adobe Premiere Pro and how to structure engaging educational videos, if you could help me learn basic Python scripting for automation. Let me know!",
    status: "accepted",
    createdAt: "2026-06-02T15:30:00.000Z"
  }
];

const MONGO_SEED_SESSIONS: Session[] = [
  {
    id: "sess-1",
    requestId: "req-2",
    teacherId: "user-4",
    learnerId: "user-3",
    topic: "Engaging Hook Construction & Timeline Setup",
    date: "2026-06-08",
    time: "15:00",
    duration: "60 mins",
    locationType: "online",
    meetingLink: "https://meet.google.com/abc-defg-hij",
    notes: "Let's review Kabir's YouTube video script drafts and configure his Premiere project assets list.",
    status: "scheduled",
    aiAgenda: {
      agenda: [
        "0-10m: Overview of premiere timeline panel workspace layout.",
        "10-30m: Review audio hook scripts and sync overlay points.",
        "30-50m: Practical audio cut practice & video text-template overlays.",
        "50-60m: Assignment prep & feedback."
      ],
      objectives: [
        "Learn the Premiere timeline keyboard shortcuts.",
        "Understand pacing for introductory hooks (first 15 seconds)."
      ],
      checklist: [
        "Have Premiere Pro installed and loaded.",
        "Gather 3 raw video clips and 1 stock audio clip for practice."
      ]
    },
    createdAt: "2026-06-03T09:00:00.000Z"
  },
  {
    id: "sess-2",
    teacherId: "user-1",
    learnerId: "user-5",
    topic: "Building an HTTP server from Scratch in Node.js",
    date: "2026-05-25",
    time: "18:00",
    duration: "90 mins",
    locationType: "online",
    meetingLink: "https://meet.google.com/xyz-pdqr-lmn",
    notes: "Successful introduction to Node.js HTTP core modules.",
    status: "completed",
    aiAgenda: {
      agenda: [
        "0-30m: Introduction to event loops and async JS.",
        "30-70m: Coding process.env port listener manually.",
        "70-90m: Routing URL params and response streams."
      ],
      objectives: [
        "Understand Node modules vs CommonJS vs ES Modules.",
        "Build a server without third-party libraries."
      ],
      checklist: [
        "Ensure Node.js is installed locally."
      ]
    },
    aiSummary: {
      summary: "Dev learned Node Core modules brilliantly, showing sharp programming logic and structured coding execution. We reviewed callback structures and successfully coded error-handling exceptions.",
      learnings: [
        "Configured environment key values.",
        "Created active routing rules for custom path requests."
      ],
      suggestions: "Dev should practice mapping JSON files as an active mock database endpoint before we proceed to routing frameworks."
    },
    createdAt: "2026-05-24T12:00:00.000Z"
  }
];

const MONGO_SEED_REVIEWS: Review[] = [
  {
    id: "rev-1",
    sessionId: "sess-2",
    reviewerId: "user-5",
    revieweeId: "user-1",
    communication: 5,
    knowledge: 5,
    helpfulness: 5,
    comment: "Aarav is an absolute genius! He explained NodeJS callbacks using musical note timers, which clicked instantly. Eager for our next session!",
    aiSentiment: "Positive",
    createdAt: "2026-05-25T20:00:00.000Z"
  }
];

const MONGO_SEED_POSTS: Post[] = [
  {
    id: "post-1",
    userId: "user-1",
    userName: "Aarav Sharma",
    userPhoto: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
    content: "Absolutely thrilled! Completed a 90-minute core Node.js mentoring session with Dev. Explaining full-stack structure forced me to simplify concepts I took for granted. Highly recommend exchanging skills!",
    likes: ["user-2", "user-5"],
    comments: [
      {
        id: "c-1",
        userId: "user-5",
        userName: "Dev Patel",
        userPhoto: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200",
        content: "Thanks Aarav! Best coding teacher ever.",
        createdAt: "2026-05-25T20:15:00.000Z"
      }
    ],
    createdAt: "2026-05-25T20:05:00.000Z",
    title: "General Collaboration Thread",
    category: "Technical Swap Help",
    tags: []
  },
  {
    id: "post-2",
    userId: "user-2",
    userName: "Ananya Iyer",
    userPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    content: "Just finalized my latest mobile UX prototype for a community farming app in Figma! Used a glassmorphism theme and custom radial gradients. If anyone wants to learn autolayout constraints, hit me up! 🎨🚀",
    likes: ["user-1", "user-4"],
    comments: [],
    createdAt: "2026-06-03T12:00:00.000Z",
    title: "General Collaboration Thread",
    category: "Technical Swap Help",
    tags: []
  }
];

// --- MongoDB Client Connection Lazy Setup ---
let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let mongoSeeded = false;
let mongoConnectionFailed = false;

export async function getMongoDb(): Promise<Db | null> {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri || mongoConnectionFailed) {
    return null;
  }
  if (!mongoDb) {
    console.log("[MongoDB Gateway] Connecting to MongoDB instance...");
    try {
      mongoClient = new MongoClient(mongoUri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 15000,
      });
      await mongoClient.connect();
      mongoDb = mongoClient.db();
      console.log("[MongoDB Gateway] Connected successfully to database:", mongoDb.databaseName);
      await checkAndRunMongoSeed(mongoDb);
    } catch (err: any) {
      mongoConnectionFailed = true;
      console.error("[MongoDB Gateway] Connection failed:", err?.message || err);
      console.warn("[MongoDB Gateway] Falling back to local data. If using MongoDB Atlas, ensure your IP is whitelisted in Network Access.");
      return null;
    }
  }
  return mongoDb;
}

async function checkAndRunMongoSeed(db: Db) {
  if (mongoSeeded) return;
  try {
    const userCount = await db.collection("users").countDocuments();
    if (userCount === 0) {
      console.log("[MongoDB Setup] Seeding database with initial records...");
      await db.collection("users").insertMany(MONGO_SEED_USERS);
      await db.collection("requests").insertMany(MONGO_SEED_REQUESTS);
      await db.collection("sessions").insertMany(MONGO_SEED_SESSIONS);
      await db.collection("reviews").insertMany(MONGO_SEED_REVIEWS);
      await db.collection("posts").insertMany(MONGO_SEED_POSTS);
      console.log("[MongoDB Setup] Database seeded successfully.");
    } else {
      console.log("[MongoDB Setup] Database already contains records. Skipping seed.");
    }
    mongoSeeded = true;
  } catch (err) {
    console.error("[MongoDB Setup] Failed to run database seed:", err);
  }
}

// --- PG Client Connection Lazy Setup ---
let pgPool: pg.Pool | null = null;
let migrationCompleted = false;

export function getPostgresPool(): pg.Pool | null {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return null;
  }
  if (!pgPool) {
    console.log("[Postgres Gateway] Connecting to Cloud SQL database instance...");
    pgPool = new Pool({
      connectionString: dbUrl,
      // For standard secure Cloud Run / Cloud SQL connections
      ssl: dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1") ? false : { rejectUnauthorized: false }
    });

    // Check and run migration hooks on connection init
    checkAndRunMigrations(pgPool);
  }
  return pgPool;
}

async function checkAndRunMigrations(poolInstance: pg.Pool) {
  if (migrationCompleted) return;
  try {
    const tableCheck = await poolInstance.query("SELECT to_regclass('public.users') as exists");
    if (!tableCheck.rows[0]?.exists) {
      console.log("[Postgres Setup] Schema users table not found. Executing incremental migrations.sql...");
      const schemaPath = path.join(process.cwd(), "server", "migrations.sql");
      const seedPath = path.join(process.cwd(), "server", "seed.sql");

      if (fs.existsSync(schemaPath)) {
        const sqlSchema = fs.readFileSync(schemaPath, "utf-8");
        await poolInstance.query(sqlSchema);
        console.log("[Postgres Setup] Relational model migrated successfully.");
      } else {
        console.warn("[Postgres Setup] Schema migrations.sql file missing!");
      }

      if (fs.existsSync(seedPath)) {
        const sqlSeed = fs.readFileSync(seedPath, "utf-8");
        await poolInstance.query(sqlSeed);
        console.log("[Postgres Setup] Relational dummy records seeded successfully.");
      } else {
        console.warn("[Postgres Setup] Seed.sql file missing!");
      }
    } else {
      console.log("[Postgres Setup] Found existing relational schema. Bypassing state load.");
    }

    // Always guarantee community_post_responses exists
    await poolInstance.query(`
      CREATE TABLE IF NOT EXISTS community_post_responses (
        id VARCHAR(255) PRIMARY KEY,
        post_id VARCHAR(255) NOT NULL,
        post_title TEXT NOT NULL,
        sender_id VARCHAR(255) NOT NULL,
        sender_name VARCHAR(255) NOT NULL,
        sender_photo TEXT,
        receiver_id VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure community_posts table has title, category, tags
    await poolInstance.query(`
      ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS title TEXT;
      ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS category VARCHAR(255);
      ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]'::jsonb;
    `);

    migrationCompleted = true;
  } catch (err) {
    console.error("[Postgres Setup] Failed to verify / execute database migrations: ", err);
  }
}

// Map PostgreSQL Row fields to proper CamelCase UI state parameters
function mapUserRow(row: any): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    college: row.college,
    branch: row.branch,
    year: row.year,
    bio: row.bio,
    profilePhoto: row.profile_photo || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
    skillsToTeach: Array.isArray(row.skills_to_teach) ? row.skills_to_teach : (row.skills_to_teach ? JSON.parse(row.skills_to_teach) : []),
    skillsToLearn: Array.isArray(row.skills_to_learn) ? row.skills_to_learn : (row.skills_to_learn ? JSON.parse(row.skills_to_learn) : []),
    availability: row.availability || "Weekends",
    rating: parseFloat(row.rating || "5.0"),
    totalSessions: row.total_sessions || 0,
    badges: Array.isArray(row.badges) ? row.badges : (row.badges ? JSON.parse(row.badges) : []),
    bookmarkedUsers: Array.isArray(row.bookmarked_users) ? row.bookmarked_users : (row.bookmarked_users ? JSON.parse(row.bookmarked_users) : []),
    github: row.github || undefined,
    linkedin: row.linkedin || undefined,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString()
  };
}

function mapRequestRow(row: any): Request {
  return {
    id: row.id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    teachSkill: row.teach_skill,
    learnSkill: row.learn_skill,
    notes: row.notes || "",
    status: row.status as any,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString()
  };
}

function mapSessionRow(row: any): Session {
  return {
    id: row.id,
    requestId: row.request_id || undefined,
    teacherId: row.teacher_id,
    learnerId: row.learner_id,
    topic: row.topic,
    date: row.date,
    time: row.time,
    duration: row.duration,
    locationType: row.location_type as any,
    meetingLink: row.meeting_link || "",
    notes: row.notes || "",
    status: row.status as any,
    aiAgenda: row.ai_agenda && typeof row.ai_agenda === "object" ? row.ai_agenda : (row.ai_agenda ? JSON.parse(row.ai_agenda) : undefined),
    aiSummary: row.ai_summary && typeof row.ai_summary === "object" ? row.ai_summary : (row.ai_summary ? JSON.parse(row.ai_summary) : undefined),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString()
  };
}

// Unified Review object built via relational ratings JOIN feedback SQL query
function mapReviewRow(row: any): Review {
  return {
    id: row.id,
    sessionId: row.session_id,
    reviewerId: row.reviewer_id,
    revieweeId: row.reviewee_id,
    communication: Number(row.communication || 5),
    knowledge: Number(row.knowledge || 5),
    helpfulness: Number(row.helpfulness || 5),
    comment: row.comment || "",
    aiSentiment: row.ai_sentiment as any,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString()
  };
}

function mapPostRow(row: any): Post {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    userPhoto: row.user_photo || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
    title: row.title || "General Collaboration Thread",
    category: row.category || "Technical Swap Help",
    tags: Array.isArray(row.tags) ? row.tags : (row.tags ? (typeof row.tags === "string" ? JSON.parse(row.tags) : row.tags) : []),
    content: row.content,
    likes: Array.isArray(row.likes) ? row.likes : (row.likes ? JSON.parse(row.likes) : []),
    comments: Array.isArray(row.comments) ? row.comments : (row.comments ? JSON.parse(row.comments) : []),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString()
  };
}

// Base SEED values preserved for JSON Fallback mode
const SEED_USERS: User[] = [
  {
    id: "user-1",
    name: "Aarav Sharma",
    email: "aarav@college.edu",
    passwordHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92",
    college: "Indian Institute of Technology, Bombay",
    branch: "Computer Science",
    year: "3rd Year",
    bio: "Passionate Full-Stack Developer specializing in React, Next.js, and Node.js. Always eager to build beautiful user interfaces. Looking to learn professional UI/UX Design to perfect my frontend projects!",
    profilePhoto: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
    skillsToTeach: ["React.js", "Node.js", "Java", "REST APIs", "Tailwind CSS"],
    skillsToLearn: ["UI/UX Design", "Figma", "Video Editing", "Content Writing"],
    availability: "Weekends and Weekday Evenings (after 6 PM)",
    github: "github.com/aaravdev",
    linkedin: "linkedin.com/in/aaravsharma",
    rating: 4.9,
    totalSessions: 14,
    badges: ["First Mentor", "Knowledge Champion", "Top Teacher"],
    bookmarkedUsers: [],
    createdAt: "2026-01-15T08:30:00.000Z"
  },
  {
    id: "user-2",
    name: "Ananya Iyer",
    email: "ananya@college.edu",
    passwordHash: "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92",
    college: "Indian Institute of Technology, Bombay",
    branch: "Design & Creative Arts",
    year: "2nd Year",
    bio: "UI/UX Designer who loves crafting pristine wireframes, interactive prototypes, and vibrant color palettes in Figma. I want to learn React to bring my designs to life dynamically in HTML/CSS/JS!",
    profilePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    skillsToTeach: ["UI/UX Design", "Figma", "Illustrator", "Typography", "Prototyping"],
    skillsToLearn: ["React.js", "Tailwind CSS", "Git & GitHub"],
    availability: "Tuesday, Thursday afternoon & Saturdays",
    github: "github.com/ananyadesigns",
    linkedin: "linkedin.com/in/ananyaiyer",
    rating: 4.8,
    totalSessions: 8,
    badges: ["First Learner", "Skill Master"],
    bookmarkedUsers: [],
    createdAt: "2026-02-10T10:00:00.000Z"
  }
];

export class UnifiedDatabase {
  private memDb: FullDatabase;

  constructor() {
    this.memDb = { users: [], requests: [], sessions: [], reviews: [], posts: [], feedResponses: [] };
    this.loadJsonDb();
  }

  private loadJsonDb() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        this.memDb = JSON.parse(raw);
        if (!this.memDb.feedResponses) {
          this.memDb.feedResponses = [];
        }
      } else {
        this.memDb = {
          users: SEED_USERS,
          requests: [],
          sessions: [],
          reviews: [],
          posts: [],
          feedResponses: []
        };
        this.saveJsonDb();
      }
    } catch (err) {
      console.warn("[JSON DB Fallback] Loading in-memory default sets.", err);
      this.memDb = { users: SEED_USERS, requests: [], sessions: [], reviews: [], posts: [], feedResponses: [] };
    }
  }

  private saveJsonDb() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.memDb, null, 2), "utf-8");
    } catch (err) {
      console.error("[JSON DB Fallback] Saving error: ", err);
    }
  }

  // --- Users Operations ---
  async getUsers(): Promise<User[]> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("users").find({}).toArray()) as any as User[];
      } catch (err) {
        console.error("[MongoDB API Error] getUsers, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const sql = `
          SELECT u.*, 
                 COALESCE((SELECT json_agg(skill_name) FROM user_skills WHERE user_id = u.id AND type = 'teach'), '[]'::json) as skills_to_teach,
                 COALESCE((SELECT json_agg(skill_name) FROM user_skills WHERE user_id = u.id AND type = 'learn'), '[]'::json) as skills_to_learn
          FROM users u
        `;
        const res = await pgP.query(sql);
        return res.rows.map(mapUserRow);
      } catch (err) {
        console.error("[Postgres API Error] getUsers fallback to JSON", err);
      }
    }
    return this.memDb.users;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("users").findOne({ id })) as any as User | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] getUserById, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const sql = `
          SELECT u.*, 
                 COALESCE((SELECT json_agg(skill_name) FROM user_skills WHERE user_id = u.id AND type = 'teach'), '[]'::json) as skills_to_teach,
                 COALESCE((SELECT json_agg(skill_name) FROM user_skills WHERE user_id = u.id AND type = 'learn'), '[]'::json) as skills_to_learn
          FROM users u
          WHERE u.id = $1
        `;
        const res = await pgP.query(sql, [id]);
        return res.rows[0] ? mapUserRow(res.rows[0]) : undefined;
      } catch (err) {
        console.error("[Postgres API Error] getUserById fallback to JSON", err);
      }
    }
    return this.memDb.users.find(u => u.id === id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("users").findOne({ email: { $regex: new RegExp("^" + email + "$", "i") } })) as any as User | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] getUserByEmail, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const sql = `
          SELECT u.*, 
                 COALESCE((SELECT json_agg(skill_name) FROM user_skills WHERE user_id = u.id AND type = 'teach'), '[]'::json) as skills_to_teach,
                 COALESCE((SELECT json_agg(skill_name) FROM user_skills WHERE user_id = u.id AND type = 'learn'), '[]'::json) as skills_to_learn
          FROM users u
          WHERE LOWER(u.email) = LOWER($1)
        `;
        const res = await pgP.query(sql, [email]);
        return res.rows[0] ? mapUserRow(res.rows[0]) : undefined;
      } catch (err) {
        console.error("[Postgres API Error] getUserByEmail fallback to JSON", err);
      }
    }
    return this.memDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  async createUser(user: User): Promise<User> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("users").insertOne(user);
        return user;
      } catch (err) {
        console.error("[MongoDB API Error] createUser, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      const client = await pgP.connect();
      try {
        await client.query("BEGIN");
        await client.query(`
          INSERT INTO users (id, name, email, password_hash, college, branch, year, bio, profile_photo, availability, rating, total_sessions, badges, bookmarked_users, github, linkedin, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        `, [
          user.id, user.name, user.email, user.passwordHash, user.college, user.branch, user.year, user.bio, user.profilePhoto, user.availability,
          user.rating, user.totalSessions, JSON.stringify(user.badges), JSON.stringify(user.bookmarkedUsers), user.github, user.linkedin, user.createdAt
        ]);

        if (user.skillsToTeach?.length > 0) {
          for (const s of user.skillsToTeach) {
            await client.query("INSERT INTO user_skills (user_id, skill_name, type) VALUES ($1, $2, 'teach') ON CONFLICT DO NOTHING", [user.id, s]);
          }
        }
        if (user.skillsToLearn?.length > 0) {
          for (const s of user.skillsToLearn) {
            await client.query("INSERT INTO user_skills (user_id, skill_name, type) VALUES ($1, $2, 'learn') ON CONFLICT DO NOTHING", [user.id, s]);
          }
        }
        await client.query("COMMIT");
        return user;
      } catch (err) {
        await client.query("ROLLBACK");
        console.error("[Postgres API Error] createUser transaction failed", err);
      } finally {
        client.release();
      }
    }

    // JSON fallback
    this.memDb.users.push(user);
    this.saveJsonDb();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("users").updateOne({ id }, { $set: updates });
        return (await mongoDbInstance.collection("users").findOne({ id })) as any as User | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] updateUser, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      const client = await pgP.connect();
      try {
        await client.query("BEGIN");
        const setTerms: string[] = [];
        const params: any[] = [];
        let index = 1;

        for (const [key, rawVal] of Object.entries(updates)) {
          if (key === "skillsToTeach" || key === "skillsToLearn") continue;

          let dbKey = key;
          if (key === "passwordHash") dbKey = "password_hash";
          else if (key === "profilePhoto") dbKey = "profile_photo";
          else if (key === "totalSessions") dbKey = "total_sessions";
          else if (key === "bookmarkedUsers") dbKey = "bookmarked_users";

          setTerms.push(`${dbKey} = $${index++}`);
          if (key === "badges" || key === "bookmarkedUsers") {
            params.push(JSON.stringify(rawVal));
          } else {
            params.push(rawVal);
          }
        }

        if (setTerms.length > 0) {
          params.push(id);
          await client.query(`UPDATE users SET ${setTerms.join(", ")} WHERE id = $${index}`, params);
        }

        if (updates.skillsToTeach !== undefined) {
          await client.query("DELETE FROM user_skills WHERE user_id = $1 AND type = 'teach'", [id]);
          for (const s of updates.skillsToTeach) {
            await client.query("INSERT INTO user_skills (user_id, skill_name, type) VALUES ($1, $2, 'teach') ON CONFLICT DO NOTHING", [id, s]);
          }
        }

        if (updates.skillsToLearn !== undefined) {
          await client.query("DELETE FROM user_skills WHERE user_id = $1 AND type = 'learn'", [id]);
          for (const s of updates.skillsToLearn) {
            await client.query("INSERT INTO user_skills (user_id, skill_name, type) VALUES ($1, $2, 'learn') ON CONFLICT DO NOTHING", [id, s]);
          }
        }

        await client.query("COMMIT");
        client.release();

        return this.getUserById(id);
      } catch (err) {
        await client.query("ROLLBACK");
        client.release();
        console.error("[Postgres API Error] updateUser transactions errored: ", err);
      }
    }

    // JSON fallback
    const user = this.memDb.users.find(u => u.id === id);
    if (!user) return undefined;
    Object.assign(user, updates);
    this.saveJsonDb();
    return user;
  }

  // --- Connection Requests Operations ---
  async getRequests(): Promise<Request[]> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("requests").find({}).toArray()) as any as Request[];
      } catch (err) {
        console.error("[MongoDB API Error] getRequests, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const res = await pgP.query("SELECT * FROM connection_requests");
        return res.rows.map(mapRequestRow);
      } catch (err) {
        console.error("[Postgres API Error] getRequests", err);
      }
    }
    return this.memDb.requests;
  }

  async getRequestById(id: string): Promise<Request | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("requests").findOne({ id })) as any as Request | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] getRequestById, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const res = await pgP.query("SELECT * FROM connection_requests WHERE id = $1", [id]);
        return res.rows[0] ? mapRequestRow(res.rows[0]) : undefined;
      } catch (err) {
        console.error("[Postgres API Error] getRequestById", err);
      }
    }
    return this.memDb.requests.find(r => r.id === id);
  }

  async createRequest(req: Request): Promise<Request> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("requests").insertOne(req);
        return req;
      } catch (err) {
        console.error("[MongoDB API Error] createRequest, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        await pgP.query(`
          INSERT INTO connection_requests (id, sender_id, receiver_id, teach_skill, learn_skill, notes, status, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [req.id, req.senderId, req.receiverId, req.teachSkill, req.learnSkill, req.notes, req.status, req.createdAt]);
        return req;
      } catch (err) {
        console.error("[Postgres API Error] createRequest", err);
      }
    }
    this.memDb.requests.push(req);
    this.saveJsonDb();
    return req;
  }

  async updateRequest(id: string, updates: Partial<Request>): Promise<Request | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("requests").updateOne({ id }, { $set: updates });
        return (await mongoDbInstance.collection("requests").findOne({ id })) as any as Request | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] updateRequest, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const terms: string[] = [];
        const params: any[] = [];
        let index = 1;
        for (const [key, val] of Object.entries(updates)) {
          let dbKey = key;
          if (key === "senderId") dbKey = "sender_id";
          else if (key === "receiverId") dbKey = "receiver_id";
          else if (key === "teachSkill") dbKey = "teach_skill";
          else if (key === "learnSkill") dbKey = "learn_skill";

          terms.push(`${dbKey} = $${index++}`);
          params.push(val);
        }
        params.push(id);
        await pgP.query(`UPDATE connection_requests SET ${terms.join(", ")} WHERE id = $${index}`, params);
        return this.getRequestById(id);
      } catch (err) {
        console.error("[Postgres API Error] updateRequest", err);
      }
    }
    const r = this.memDb.requests.find(req => req.id === id);
    if (!r) return undefined;
    Object.assign(r, updates);
    this.saveJsonDb();
    return r;
  }

  // --- Sessions Operations ---
  async getSessions(): Promise<Session[]> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("sessions").find({}).toArray()) as any as Session[];
      } catch (err) {
        console.error("[MongoDB API Error] getSessions, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const res = await pgP.query("SELECT * FROM sessions");
        return res.rows.map(mapSessionRow);
      } catch (err) {
        console.error("[Postgres API Error] getSessions", err);
      }
    }
    return this.memDb.sessions;
  }

  async getSessionById(id: string): Promise<Session | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("sessions").findOne({ id })) as any as Session | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] getSessionById, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const res = await pgP.query("SELECT * FROM sessions WHERE id = $1", [id]);
        return res.rows[0] ? mapSessionRow(res.rows[0]) : undefined;
      } catch (err) {
        console.error("[Postgres API Error] getSessionById", err);
      }
    }
    return this.memDb.sessions.find(s => s.id === id);
  }

  async createSession(sess: Session): Promise<Session> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("sessions").insertOne(sess);
        return sess;
      } catch (err) {
        console.error("[MongoDB API Error] createSession, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        await pgP.query(`
          INSERT INTO sessions (id, request_id, teacher_id, learner_id, topic, date, time, duration, location_type, meeting_link, notes, status, ai_agenda, ai_summary, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        `, [
          sess.id, sess.requestId || null, sess.teacherId, sess.learnerId, sess.topic, sess.date, sess.time, sess.duration,
          sess.locationType, sess.meetingLink, sess.notes, sess.status, JSON.stringify(sess.aiAgenda || {}), JSON.stringify(sess.aiSummary || {}), sess.createdAt
        ]);
        return sess;
      } catch (err) {
        console.error("[Postgres API Error] createSession", err);
      }
    }
    this.memDb.sessions.push(sess);
    this.saveJsonDb();
    return sess;
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<Session | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("sessions").updateOne({ id }, { $set: updates });
        return (await mongoDbInstance.collection("sessions").findOne({ id })) as any as Session | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] updateSession, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const terms: string[] = [];
        const params: any[] = [];
        let index = 1;
        for (const [key, val] of Object.entries(updates)) {
          let dbKey = key;
          if (key === "requestId") dbKey = "request_id";
          else if (key === "teacherId") dbKey = "teacher_id";
          else if (key === "learnerId") dbKey = "learner_id";
          else if (key === "locationType") dbKey = "location_type";
          else if (key === "meetingLink") dbKey = "meeting_link";
          else if (key === "aiAgenda") dbKey = "ai_agenda";
          else if (key === "aiSummary") dbKey = "ai_summary";

          terms.push(`${dbKey} = $${index++}`);
          if (key === "aiAgenda" || key === "aiSummary") {
            params.push(JSON.stringify(val));
          } else {
            params.push(val);
          }
        }
        params.push(id);
        await pgP.query(`UPDATE sessions SET ${terms.join(", ")} WHERE id = $${index}`, params);
        return this.getSessionById(id);
      } catch (err) {
        console.error("[Postgres API Error] updateSession", err);
      }
    }
    const s = this.memDb.sessions.find(sess => sess.id === id);
    if (!s) return undefined;
    Object.assign(s, updates);
    this.saveJsonDb();
    return s;
  }

  // --- Reviews (Ratings & Feedback) Operations ---
  async getReviews(): Promise<Review[]> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("reviews").find({}).toArray()) as any as Review[];
      } catch (err) {
        console.error("[MongoDB API Error] getReviews, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const sql = `
          SELECT r.id, r.session_id, r.reviewer_id, r.reviewee_id, r.communication, r.knowledge, r.helpfulness, f.comment, f.ai_sentiment, r.created_at
          FROM ratings r 
          JOIN feedback f ON r.session_id = f.session_id AND r.reviewer_id = f.reviewer_id
        `;
        const res = await pgP.query(sql);
        return res.rows.map(mapReviewRow);
      } catch (err) {
        console.error("[Postgres API Error] getReviews", err);
      }
    }
    return this.memDb.reviews;
  }

  async createReview(rev: Review): Promise<Review> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("reviews").insertOne(rev);
        return rev;
      } catch (err) {
        console.error("[MongoDB API Error] createReview, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      const client = await pgP.connect();
      try {
        await client.query("BEGIN");
        // Insert into Ratings table
        await client.query(`
          INSERT INTO ratings (id, session_id, reviewer_id, reviewee_id, communication, knowledge, helpfulness, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [rev.id, rev.sessionId, rev.reviewerId, rev.revieweeId, rev.communication, rev.knowledge, rev.helpfulness, rev.createdAt]);

        // Insert into Feedback table
        await client.query(`
          INSERT INTO feedback (id, session_id, reviewer_id, reviewee_id, comment, ai_sentiment, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [rev.id, rev.sessionId, rev.reviewerId, rev.revieweeId, rev.comment, rev.aiSentiment || 'Positive', rev.createdAt]);

        await client.query("COMMIT");
        return rev;
      } catch (err) {
        await client.query("ROLLBACK");
        console.error("[Postgres API Error] createReview transaction failed", err);
      } finally {
        client.release();
      }
    }
    this.memDb.reviews.push(rev);
    this.saveJsonDb();
    return rev;
  }

  // --- Community Posts Operations ---
  async getPosts(): Promise<Post[]> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("posts").find({}).sort({ createdAt: -1 }).toArray()) as any as Post[];
      } catch (err) {
        console.error("[MongoDB API Error] getPosts, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const res = await pgP.query("SELECT * FROM community_posts ORDER BY created_at DESC");
        return res.rows.map(mapPostRow);
      } catch (err) {
        console.error("[Postgres API Error] getPosts", err);
      }
    }
    return this.memDb.posts;
  }

  async getPostById(id: string): Promise<Post | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("posts").findOne({ id })) as any as Post | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] getPostById, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const res = await pgP.query("SELECT * FROM community_posts WHERE id = $1", [id]);
        return res.rows[0] ? mapPostRow(res.rows[0]) : undefined;
      } catch (err) {
        console.error("[Postgres API Error] getPostById", err);
      }
    }
    return this.memDb.posts.find(p => p.id === id);
  }

  async createPost(post: Post): Promise<Post> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("posts").insertOne(post);
        return post;
      } catch (err) {
        console.error("[MongoDB API Error] createPost, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        await pgP.query(`
          INSERT INTO community_posts (id, user_id, user_name, user_photo, content, likes, comments, created_at, title, category, tags)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [
          post.id,
          post.userId,
          post.userName,
          post.userPhoto,
          post.content,
          JSON.stringify(post.likes),
          JSON.stringify(post.comments),
          post.createdAt,
          post.title || "",
          post.category || "Technical Swap Help",
          JSON.stringify(post.tags || [])
        ]);
        return post;
      } catch (err) {
        console.error("[Postgres API Error] createPost", err);
      }
    }
    this.memDb.posts.unshift(post);
    this.saveJsonDb();
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("posts").updateOne({ id }, { $set: updates });
        return (await mongoDbInstance.collection("posts").findOne({ id })) as any as Post | undefined;
      } catch (err) {
        console.error("[MongoDB API Error] updatePost, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const terms: string[] = [];
        const params: any[] = [];
        let index = 1;
        for (const [key, val] of Object.entries(updates)) {
          let dbKey = key;
          if (key === "userId") dbKey = "user_id";
          else if (key === "userName") dbKey = "user_name";
          else if (key === "userPhoto") dbKey = "user_photo";

          terms.push(`${dbKey} = $${index++}`);
          if (key === "likes" || key === "comments" || key === "tags") {
            params.push(JSON.stringify(val));
          } else {
            params.push(val);
          }
        }
        params.push(id);
        await pgP.query(`UPDATE community_posts SET ${terms.join(", ")} WHERE id = $${index}`, params);
        return this.getPostById(id);
      } catch (err) {
        console.error("[Postgres API Error] updatePost", err);
      }
    }
    const p = this.memDb.posts.find(post => post.id === id);
    if (!p) return undefined;
    Object.assign(p, updates);
    this.saveJsonDb();
    return p;
  }

  async createFeedResponse(response: CommunityPostResponse): Promise<CommunityPostResponse> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        await mongoDbInstance.collection("feedResponses").insertOne(response);
        return response;
      } catch (err) {
        console.error("[MongoDB API Error] createFeedResponse, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        await pgP.query(`
          INSERT INTO community_post_responses (id, post_id, post_title, sender_id, sender_name, sender_photo, receiver_id, content, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `, [
          response.id,
          response.postId,
          response.postTitle,
          response.senderId,
          response.senderName,
          response.senderPhoto,
          response.receiverId,
          response.content,
          response.createdAt
        ]);
        return response;
      } catch (err) {
        console.error("[Postgres API Error] createFeedResponse", err);
      }
    }
    if (!this.memDb.feedResponses) {
      this.memDb.feedResponses = [];
    }
    this.memDb.feedResponses.unshift(response);
    this.saveJsonDb();
    return response;
  }

  async getFeedResponsesReceived(receiverId: string): Promise<CommunityPostResponse[]> {
    const mongoDbInstance = await getMongoDb();
    if (mongoDbInstance) {
      try {
        return (await mongoDbInstance.collection("feedResponses").find({ receiverId }).sort({ createdAt: -1 }).toArray()) as any as CommunityPostResponse[];
      } catch (err) {
        console.error("[MongoDB API Error] getFeedResponsesReceived, fallback to PG/JSON", err);
      }
    }
    const pgP = getPostgresPool();
    if (pgP) {
      try {
        const res = await pgP.query(
          "SELECT * FROM community_post_responses WHERE receiver_id = $1 ORDER BY created_at DESC",
          [receiverId]
        );
        return res.rows.map(mapFeedResponseRow);
      } catch (err) {
        console.error("[Postgres API Error] getFeedResponsesReceived", err);
      }
    }
    if (!this.memDb.feedResponses) {
      this.memDb.feedResponses = [];
    }
    return this.memDb.feedResponses.filter(r => r.receiverId === receiverId);
  }
}

function mapFeedResponseRow(row: any): CommunityPostResponse {
  return {
    id: row.id,
    postId: row.post_id,
    postTitle: row.post_title,
    senderId: row.sender_id,
    senderName: row.sender_name,
    senderPhoto: row.sender_photo || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
    receiverId: row.receiver_id,
    content: row.content,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString()
  };
}

export const dbInstance = new UnifiedDatabase();
