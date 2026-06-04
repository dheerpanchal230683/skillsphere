import dotenv from "dotenv";
import fs from "fs";
import path from "path";

// Initialize environment variables securely
dotenv.config();
if (!process.env.GEMINI_API_KEY) {
  const envExamplePath = path.join(process.cwd(), ".env.example");
  if (fs.existsSync(envExamplePath)) {
    dotenv.config({ path: envExamplePath });
  }
}

import express from "express";
import crypto from "crypto";
import { Storage } from "@google-cloud/storage";
import { createServer as createViteServer } from "vite";
import { dbInstance } from "./server/db.js"; // Import database
import {
  getSkillMatchAnalysis,
  getSkillRoadmap,
  getSkillGapAnalysis,
  getSessionPlanning,
  getSessionSummaryAndReviews,
  getSentimentAnalysis,
  maskApiKey,
  testModelAccessibility,
  getDebugDiagnostics
} from "./server/geminiService.js";

// Startup validation: GEMINI_API_KEY must be configured
console.log("⚙️ [Server Startup] Validating configuration...");
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey || apiKey.trim() === "" || apiKey === "MY_GEMINI_API_KEY") {
  console.error("❌ [Server Startup] CRITICAL Startup Validation Failure: GEMINI_API_KEY is missing or empty.");
  throw new Error("GEMINI_API_KEY is missing");
}
console.log(`🔑 [Server Startup] GEMINI_API_KEY loaded successfully (masked): ${maskApiKey(apiKey)}`);

const app = express();
const PORT = 3000;

// Lazy instantiation for Google Cloud Storage client
let storageClient: Storage | null = null;
function getGCSBucket() {
  const bucketName = process.env.GCS_BUCKET_NAME;
  if (!bucketName) return null;
  try {
    if (!storageClient) {
      storageClient = new Storage({
        projectId: process.env.GOOGLE_CLOUD_PROJECT_ID
      });
    }
    return storageClient.bucket(bucketName);
  } catch (err) {
    console.warn("[GCS Setup] Lazy loading Storage client failed, using local fallback uploads:", err);
    return null;
  }
}

// Body parser - expanded for image/attachment data payloads
app.use(express.json({ limit: "10mb" }));

// Helper: Passive cryptography helper (SHA-256 hash) for security audits
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Simple Authorization Middleware using Bearer Tokens
function getAuthenticatedUser(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.replace("Bearer ", "");
  // Simple session check: token is "token-<userId>" or "userId"
  if (token.startsWith("token-")) {
    return token.replace("token-", "");
  }
  return token; // Fallback
}

async function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const userId = getAuthenticatedUser(req);
  if (!userId) {
    return res.status(401).json({ error: "Access denied. Authenticative validation token missing." });
  }
  const user = await dbInstance.getUserById(userId);
  if (!user) {
    return res.status(401).json({ error: "User session not active." });
  }
  (req as any).user = user;
  next();
}

// --- API ROUTES ---

// 1. Auth Endpoints
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password, college, branch, year, bio, skillsToTeach, skillsToLearn, availability } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }

  const existing = await dbInstance.getUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: "User with this email already exists." });
  }

  const defaultPhotoCount = Math.floor(Math.random() * 5) + 1;
  const mockPhotoMap: Record<number, string> = {
    1: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
    2: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200",
    3: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    4: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    5: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200",
  };

  const newUser = await dbInstance.createUser({
    id: `user-${Date.now()}`,
    name,
    email,
    passwordHash: hashPassword(password),
    college: college || "Indian Institute of Science",
    branch: branch || "Engineering",
    year: year || "1st Year",
    bio: bio || "Enthusiastic learner looking to share my knowledge and gain practical skills.",
    profilePhoto: mockPhotoMap[defaultPhotoCount],
    skillsToTeach: skillsToTeach && Array.isArray(skillsToTeach) ? skillsToTeach : [],
    skillsToLearn: skillsToLearn && Array.isArray(skillsToLearn) ? skillsToLearn : [],
    availability: availability || "Weekends",
    badges: ["First Learner"],
    rating: 5.0,
    totalSessions: 0,
    bookmarkedUsers: [],
    createdAt: new Date().toISOString()
  });

  res.status(201).json({
    token: `token-${newUser.id}`,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      college: newUser.college,
      branch: newUser.branch,
      year: newUser.year,
      bio: newUser.bio,
      profilePhoto: newUser.profilePhoto,
      skillsToTeach: newUser.skillsToTeach,
      skillsToLearn: newUser.skillsToLearn,
      availability: newUser.availability,
      badges: newUser.badges,
      rating: newUser.rating,
      totalSessions: newUser.totalSessions,
      bookmarkedUsers: newUser.bookmarkedUsers
    }
  });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = await dbInstance.getUserByEmail(email);
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: "Invalid email or credentials schema." });
  }

  res.json({
    token: `token-${user.id}`,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      college: user.college,
      branch: user.branch,
      year: user.year,
      bio: user.bio,
      profilePhoto: user.profilePhoto,
      skillsToTeach: user.skillsToTeach,
      skillsToLearn: user.skillsToLearn,
      availability: user.availability,
      badges: user.badges,
      rating: user.rating,
      totalSessions: user.totalSessions,
      bookmarkedUsers: user.bookmarkedUsers,
      linkedin: user.linkedin,
      github: user.github
    }
  });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: (req as any).user });
});

app.post("/api/auth/update", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const { name, bio, college, branch, year, availability, skillsToTeach, skillsToLearn, linkedin, github, profilePhoto } = req.body;

  const updated = await dbInstance.updateUser(user.id, {
    name: name || user.name,
    bio: bio !== undefined ? bio : user.bio,
    college: college || user.college,
    branch: branch || user.branch,
    year: year || user.year,
    availability: availability || user.availability,
    skillsToTeach: Array.isArray(skillsToTeach) ? skillsToTeach : user.skillsToTeach,
    skillsToLearn: Array.isArray(skillsToLearn) ? skillsToLearn : user.skillsToLearn,
    linkedin: linkedin !== undefined ? linkedin : user.linkedin,
    github: github !== undefined ? github : user.github,
    profilePhoto: profilePhoto || user.profilePhoto
  });

  res.json({ user: updated });
});

app.post("/api/auth/bookmark", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const { targetId } = req.body;
  if (!targetId) return res.status(400).json({ error: "targetId is required" });

  let newBookmarks = [...(user.bookmarkedUsers || [])];
  if (newBookmarks.includes(targetId)) {
    newBookmarks = newBookmarks.filter(id => id !== targetId);
  } else {
    newBookmarks.push(targetId);
  }

  const updated = await dbInstance.updateUser(user.id, { bookmarkedUsers: newBookmarks });
  res.json({ bookmarkedUsers: updated?.bookmarkedUsers || [] });
});

// GCS File Attachment and Media Upload Endpoint
app.post("/api/upload", requireAuth, async (req, res) => {
  const { filename, fileData } = req.body;
  if (!filename || !fileData) {
    return res.status(400).json({ error: "filename and fileData (base64 string) are required." });
  }

  try {
    // Decode base64 payload
    const base64Match = fileData.match(/^data:([^;]+);base64,(.+)$/);
    if (!base64Match) {
      return res.status(400).json({ error: "Invalid dataUrl format. Must be a schema base64 payload." });
    }

    const contentType = base64Match[1];
    const rawBase64 = base64Match[2];
    const binaryBuffer = Buffer.from(rawBase64, "base64");

    const fileExtension = path.extname(filename) || ".png";
    const uniqueFilename = `skillsphere-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${fileExtension}`;

    const bucket = getGCSBucket();
    if (bucket) {
      console.log(`[Google Cloud Storage] Streaming ${uniqueFilename} to GCS bucket ${bucket.name}...`);
      const gcsFile = bucket.file(uniqueFilename);
      
      await gcsFile.save(binaryBuffer, {
        metadata: {
          contentType: contentType,
          cacheControl: "public, max-age=31536000",
        },
        resumable: false
      });

      // Public read URL inside GCP cloud storage infrastructure
      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${uniqueFilename}`;
      return res.json({ fileUrl: publicUrl });
    } else {
      console.log(`[GCS Fallback] Serving attachment locally. Saving upload: ${uniqueFilename}...`);
      const localUploadDir = path.join(process.cwd(), "public", "uploads");
      
      if (!fs.existsSync(localUploadDir)) {
        fs.mkdirSync(localUploadDir, { recursive: true });
      }

      fs.writeFileSync(path.join(localUploadDir, uniqueFilename), binaryBuffer);

      // Return sandbox-accessible URL
      return res.json({ fileUrl: `/uploads/${uniqueFilename}` });
    }
  } catch (err: any) {
    console.error("[Attachment uploader failed] ", err);
    res.status(500).json({ error: "File upload halted due to internal stream errors: " + err.message });
  }
});

// Configure local uploads directory statically (so fallback works seamlessly)
app.use("/uploads", express.static(path.join(process.cwd(), "public", "uploads")));

// 2. Discover Students with filters
app.get("/api/users", async (req, res) => {
  const currentUserId = getAuthenticatedUser(req) || "";
  let list = (await dbInstance.getUsers()).filter(u => u.id !== currentUserId);

  const { skill, college, year, branch, rating, query } = req.query;

  if (query) {
    const q = String(query).toLowerCase();
    list = list.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.bio.toLowerCase().includes(q) ||
      u.skillsToTeach.some(s => s.toLowerCase().includes(q)) ||
      u.skillsToLearn.some(s => s.toLowerCase().includes(q))
    );
  }

  if (skill) {
    const s = String(skill).toLowerCase();
    list = list.filter(u =>
      u.skillsToTeach.some(sk => sk.toLowerCase().includes(s)) ||
      u.skillsToLearn.some(sk => sk.toLowerCase().includes(s))
    );
  }

  if (college) {
    list = list.filter(u => u.college.toLowerCase().includes(String(college).toLowerCase()));
  }

  if (year) {
    list = list.filter(u => u.year === String(year));
  }

  if (branch) {
    list = list.filter(u => u.branch.toLowerCase().includes(String(branch).toLowerCase()));
  }

  if (rating) {
    const minRating = parseFloat(String(rating));
    list = list.filter(u => u.rating >= minRating);
  }

  // Map to public profiles
  const secureList = list.map(u => ({
    id: u.id,
    name: u.name,
    college: u.college,
    branch: u.branch,
    year: u.year,
    bio: u.bio,
    profilePhoto: u.profilePhoto,
    skillsToTeach: u.skillsToTeach,
    skillsToLearn: u.skillsToLearn,
    availability: u.availability,
    rating: u.rating,
    totalSessions: u.totalSessions,
    badges: u.badges,
    linkedin: u.linkedin,
    github: u.github
  }));

  res.json({ users: secureList });
});

// User details + Match recommendations
app.get("/api/users/:id", async (req, res) => {
  const user = await dbInstance.getUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  // Remove credentials before delivering
  const profile = {
    id: user.id,
    name: user.name,
    email: user.email,
    college: user.college,
    branch: user.branch,
    year: user.year,
    bio: user.bio,
    profilePhoto: user.profilePhoto,
    skillsToTeach: user.skillsToTeach,
    skillsToLearn: user.skillsToLearn,
    availability: user.availability,
    rating: user.rating,
    totalSessions: user.totalSessions,
    badges: user.badges,
    linkedin: user.linkedin,
    github: user.github,
    bookmarkedUsers: user.bookmarkedUsers,
    createdAt: user.createdAt
  };

  res.json({ user: profile });
});

// Gemini Skill Matching endpoint
app.get("/api/users/:id/match", requireAuth, async (req, res) => {
  const activeUser = (req as any).user;
  const targetUser = await dbInstance.getUserById(req.params.id);

  if (!targetUser) {
    return res.status(404).json({ error: "Target student not found." });
  }

  try {
    const matchAnalysis = await getSkillMatchAnalysis(activeUser, targetUser);
    res.json({ match: matchAnalysis });
  } catch (err: any) {
    res.status(500).json({ error: "Match generation halted: " + err.message });
  }
});

// 3. Swap Requests Endpoints
app.get("/api/requests", requireAuth, async (req, res) => {
  const userId = (req as any).user.id;
  const allRequests = await dbInstance.getRequests();

  // Filter requests involving this user
  const userRequests = allRequests.filter(r => r.senderId === userId || r.receiverId === userId);

  // Hydrate profiles
  const hydrated = await Promise.all(userRequests.map(async (r) => {
    const sender = await dbInstance.getUserById(r.senderId);
    const receiver = await dbInstance.getUserById(r.receiverId);
    return {
      ...r,
      sender: sender ? { id: sender.id, name: sender.name, profilePhoto: sender.profilePhoto, college: sender.college } : null,
      receiver: receiver ? { id: receiver.id, name: receiver.name, profilePhoto: receiver.profilePhoto, college: receiver.college } : null
    };
  }));

  res.json({ requests: hydrated });
});

app.post("/api/requests", requireAuth, async (req, res) => {
  const senderId = (req as any).user.id;
  const { receiverId, teachSkill, learnSkill, notes } = req.body;

  if (!receiverId || !teachSkill || !learnSkill) {
    return res.status(400).json({ error: "receiverId, teachSkill, and learnSkill are required." });
  }

  const newRequest = await dbInstance.createRequest({
    id: `req-${Date.now()}`,
    senderId,
    receiverId,
    teachSkill,
    learnSkill,
    notes: notes || "I would love to exchange our knowledge areas!",
    status: "pending",
    createdAt: new Date().toISOString()
  });

  res.status(201).json({ request: newRequest });
});

app.patch("/api/requests/:id", requireAuth, async (req, res) => {
  const userId = (req as any).user.id;
  const { status } = req.body; // 'accepted', 'rejected', etc.

  const reqObj = await dbInstance.getRequestById(req.params.id);
  if (!reqObj) {
    return res.status(404).json({ error: "Exchange request not found." });
  }

  if (reqObj.receiverId !== userId && reqObj.senderId !== userId) {
    return res.status(403).json({ error: "Access denied." });
  }

  const updated = await dbInstance.updateRequest(reqObj.id, { status });

  // If request is accepted, optionally we can create a scheduled placeholder session
  if (status === "accepted") {
    // We can auto-initialize an open scheduled session
  }

  res.json({ request: updated });
});

// 4. Learning Session Scheduler Actions
app.get("/api/sessions", requireAuth, async (req, res) => {
  const userId = (req as any).user.id;
  const allSessions = await dbInstance.getSessions();

  // Find sessions where this student is teacher OR learner
  const list = allSessions.filter(s => s.teacherId === userId || s.learnerId === userId);

  // Hydrate teacher and learner properties
  const hydrated = await Promise.all(list.map(async (s) => {
    const teacher = await dbInstance.getUserById(s.teacherId);
    const learner = await dbInstance.getUserById(s.learnerId);
    return {
      ...s,
      teacher: teacher ? { id: teacher.id, name: teacher.name, profilePhoto: teacher.profilePhoto } : null,
      learner: learner ? { id: learner.id, name: learner.name, profilePhoto: learner.profilePhoto } : null
    };
  }));

  res.json({ sessions: hydrated });
});

app.post("/api/sessions", requireAuth, async (req, res) => {
  const activeUser = (req as any).user;
  const { targetId, topic, date, time, duration, locationType, notes, isMentorOfThisSession } = req.body;

  if (!targetId || !topic || !date || !time) {
    return res.status(400).json({ error: "targetId, topic, date, and time are required." });
  }

  // Determine who teaches and who learns
  const teacherId = isMentorOfThisSession ? activeUser.id : targetId;
  const learnerId = isMentorOfThisSession ? targetId : activeUser.id;

  const targetUser = await dbInstance.getUserById(targetId);
  const desc = `Peer session exchanging insights on: ${topic}. Notes: ${notes || ""}`;

  let aiAgendaData;
  try {
    aiAgendaData = await getSessionPlanning(topic, desc);
  } catch (err) {
    aiAgendaData = {
      agenda: ["0-15m Overview of concept", "15-50m Interactive practice", "50-60m Summary review"],
      objectives: ["Acknowledge foundational patterns"],
      checklist: ["Stable workspace active"]
    };
  }

  const newSession = await dbInstance.createSession({
    id: `sess-${Date.now()}`,
    teacherId,
    learnerId,
    topic,
    date,
    time,
    duration: duration || "60 mins",
    locationType: locationType || "online",
    meetingLink: locationType === "online" ? `https://meet.google.com/${Math.random().toString(36).substring(2, 5)}-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}` : "Room 302, Library Block",
    notes: notes || "",
    status: "scheduled",
    aiAgenda: aiAgendaData,
    createdAt: new Date().toISOString()
  });

  res.status(201).json({ session: newSession });
});

// Post action: Generate active summary and close session
app.post("/api/sessions/:id/complete", requireAuth, async (req, res) => {
  const session = await dbInstance.getSessionById(req.params.id);
  if (!session) {
    return res.status(404).json({ error: "Session not found." });
  }

  const { notes } = req.body;
  const combinedNotes = `${session.notes}. Final completion log: ${notes || ""}`;

  let aiSummaryData;
  try {
    aiSummaryData = await getSessionSummaryAndReviews(session.topic, combinedNotes);
  } catch (e) {
    aiSummaryData = {
      summary: "Completed collaborative learning session successfully.",
      learnings: ["Identified core architectural patterns"],
      suggestions: "Continue repeating practical code drills."
    };
  }

  const updatedSession = await dbInstance.updateSession(session.id, {
    status: "completed",
    aiSummary: aiSummaryData
  });

  // Increment total sessions for both teacher and learner
  const teacherObj = await dbInstance.getUserById(session.teacherId);
  const learnerObj = await dbInstance.getUserById(session.learnerId);

  if (teacherObj) {
    const updatedCount = (teacherObj.totalSessions || 0) + 1;
    const additionalBadges = [...(teacherObj.badges || [])];
    if (updatedCount >= 1 && !additionalBadges.includes("Top Teacher")) {
      additionalBadges.push("Top Teacher");
    }
    if (updatedCount >= 5 && !additionalBadges.includes("Knowledge Champion")) {
      additionalBadges.push("Knowledge Champion");
    }
    await dbInstance.updateUser(teacherObj.id, {
      totalSessions: updatedCount,
      badges: Array.from(new Set(additionalBadges))
    });
  }

  if (learnerObj) {
    const updatedCount = (learnerObj.totalSessions || 0) + 1;
    const additionalBadges = [...(learnerObj.badges || [])];
    if (updatedCount >= 1 && !additionalBadges.includes("Top Learner")) {
      additionalBadges.push("Top Learner");
    }
    await dbInstance.updateUser(learnerObj.id, {
      totalSessions: updatedCount,
      badges: Array.from(new Set(additionalBadges))
    });
  }

  res.json({ session: updatedSession });
});

// Submit Feedback and peer review with AI Sentiment analysis
app.post("/api/sessions/:id/review", requireAuth, async (req, res) => {
  const activeUser = (req as any).user;
  const session = await dbInstance.getSessionById(req.params.id);

  if (!session) {
    return res.status(404).json({ error: "Session not found." });
  }

  const { communication, knowledge, helpfulness, comment } = req.body;
  if (!comment || !communication) {
    return res.status(400).json({ error: "Communication rating and text review comment are required." });
  }

  // Determine who is being reviewed
  const revieweeId = activeUser.id === session.teacherId ? session.learnerId : session.teacherId;

  let sentiment: any = "Positive";
  try {
    sentiment = await getSentimentAnalysis(comment);
  } catch (err) {
    sentiment = "Positive";
  }

  const newReview = await dbInstance.createReview({
    id: `rev-${Date.now()}`,
    sessionId: session.id,
    reviewerId: activeUser.id,
    revieweeId,
    communication: Number(communication),
    knowledge: Number(knowledge || 5),
    helpfulness: Number(helpfulness || 5),
    comment,
    aiSentiment: sentiment,
    createdAt: new Date().toISOString()
  });

  // Calculate new average rating for reviewee
  const allReviewsForUser = (await dbInstance.getReviews()).filter(r => r.revieweeId === revieweeId);
  allReviewsForUser.push(newReview);

  const avg = allReviewsForUser.reduce((acc, current) => {
    const score = (current.communication + current.knowledge + current.helpfulness) / 3;
    return acc + score;
  }, 0) / allReviewsForUser.length;

  const roundedAvg = Math.round(avg * 100) / 100;

  await dbInstance.updateUser(revieweeId, {
    rating: roundedAvg
  });

  res.status(201).json({ review: newReview, finalRating: roundedAvg });
});

// 5. Active Innovation features (Roadmap & Gap Analysis)
app.get("/api/ai/health", async (req, res) => {
  console.log("🏥 [API Route] Received GET /api/ai/health container probe request");
  try {
    const hasKey = !!process.env.GEMINI_API_KEY;
    const isNotPlaceholder = hasKey && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" && process.env.GEMINI_API_KEY.trim() !== "";
    let modelAccessible = false;
    
    if (isNotPlaceholder) {
      modelAccessible = await testModelAccessibility();
    }
    
    res.json({
      geminiConfigured: isNotPlaceholder,
      apiKeyPresent: hasKey,
      modelAccessible,
    });
  } catch (err: any) {
    console.error("❌ [API Route] Health probe check failed:", err.message || err);
    res.status(500).json({
      geminiConfigured: false,
      apiKeyPresent: !!process.env.GEMINI_API_KEY,
      modelAccessible: false,
      error: err.message || err
    });
  }
});

app.get("/api/ai/debug", async (req, res) => {
  console.log("🛠️ [API Route] Received GET /api/ai/debug diagnostics request");
  try {
    const diagnostics = await getDebugDiagnostics();
    res.json(diagnostics);
  } catch (err: any) {
    console.error("❌ [API Route] Diagnostics failure:", err.message || err);
    res.status(500).json({
      apiKeyPresent: !!process.env.GEMINI_API_KEY,
      apiKeyMasked: "n/a",
      projectId: process.env.GOOGLE_CLOUD_PROJECT || "n/a",
      model: "gemini-2.5-flash",
      sdkMode: "unknown",
      testConnection: false,
      error: err.message || String(err)
    });
  }
});

app.post("/api/ai/roadmap", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const { goal } = req.body;

  console.log(`🛣️ [API Route] POST /api/ai/roadmap request initiated by [User: ${user.name} | ID: ${user.id}]`);

  if (!goal) {
    console.warn("⚠️ [API Route] Roadmap generation requested, but 'goal' parameter is missing.");
    return res.status(400).json({ error: "Target career goal is required." });
  }

  try {
    const roadmap = await getSkillRoadmap(goal, user.skillsToTeach || []);
    console.log("✅ [API Route] Roadmap successfully compiled by Gemini service.");
    res.json({ success: true, roadmap });
  } catch (err: any) {
    console.error("❌ [API Route] Roadmap generation route encountered error:", err.message || err);
    res.status(500).json({ success: false, error: "AI Roadmap failed: " + err.message });
  }
});

app.post("/api/ai/gap-analysis", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const { career } = req.body;

  console.log(`🔍 [API Route] POST /api/ai/gap-analysis request initiated by [User: ${user.name} | ID: ${user.id}]`);

  if (!career) {
    console.warn("⚠️ [API Route] Gap analysis requested, but 'career' parameter is missing.");
    return res.status(400).json({ error: "Desired career is required." });
  }

  try {
    const analysis = await getSkillGapAnalysis(user.skillsToTeach || [], career);
    console.log("✅ [API Route] Gap analysis successfully processed by Gemini service.");
    res.json({ success: true, analysis });
  } catch (err: any) {
    console.error("❌ [API Route] Gap analysis route encountered error:", err.message || err);
    res.status(500).json({ success: false, error: "Gap Analysis failed: " + err.message });
  }
});

// 6. Community Feed Routes
app.get("/api/posts", async (req, res) => {
  res.json({ posts: await dbInstance.getPosts() });
});

app.post("/api/posts", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const { content } = req.body;

  if (!content || content.length < 5) {
    return res.status(400).json({ error: "Post content must be at least 5 characters." });
  }

  const newPost = await dbInstance.createPost({
    id: `post-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userPhoto: user.profilePhoto,
    content,
    likes: [],
    comments: [],
    createdAt: new Date().toISOString()
  });

  res.status(201).json({ post: newPost });
});

app.post("/api/posts/:id/like", requireAuth, async (req, res) => {
  const userId = (req as any).user.id;
  const post = await dbInstance.getPostById(req.params.id);

  if (!post) {
    return res.status(404).json({ error: "Post not found." });
  }

  let newLikes = [...(post.likes || [])];
  if (newLikes.includes(userId)) {
    newLikes = newLikes.filter(id => id !== userId);
  } else {
    newLikes.push(userId);
  }

  const updated = await dbInstance.updatePost(post.id, { likes: newLikes });
  res.json({ likes: updated?.likes || [] });
});

app.post(["/api/posts/:id/comments", "/api/posts/:id/comment"], requireAuth, async (req, res) => {
  const user = (req as any).user;
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({ error: "Comment text is required." });
  }

  const post = await dbInstance.getPostById(req.params.id);
  if (!post) {
    return res.status(404).json({ error: "Post not found." });
  }

  const newCommentId = `c-${Date.now()}`;
  const timestamp = new Date().toISOString();

  const newComments = [...(post.comments || [])];
  newComments.push({
    id: newCommentId,
    userId: user.id,
    userName: user.name,
    userPhoto: user.profilePhoto,
    content,
    createdAt: timestamp
  });

  const updated = await dbInstance.updatePost(post.id, { comments: newComments });

  // Store direct post comment in responses database for the post creator
  if (post.userId) {
    await dbInstance.createFeedResponse({
      id: `response-${Date.now()}`,
      postId: post.id,
      postTitle: (post as any).title || "General Task Thread",
      senderId: user.id,
      senderName: user.name,
      senderPhoto: user.profilePhoto,
      receiverId: post.userId,
      content,
      createdAt: timestamp
    });
  }

  res.json({ comments: updated?.comments || [] });
});

// GET all responses received on your community posts
app.get("/api/feed-responses", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const responses = await dbInstance.getFeedResponsesReceived(user.id);
  res.json({ responses });
});

// 7. Global Leaderboards
app.get("/api/leaderboard", async (req, res) => {
  const users = await dbInstance.getUsers();

  // Weighted score: 40% rating, 40% sessions, 20% badges count
  const scored = users.map(u => {
    const score = (u.rating * 10) + ((u.totalSessions || 0) * 5) + ((u.badges || []).length * 15);
    return {
      id: u.id,
      name: u.name,
      college: u.college,
      profilePhoto: u.profilePhoto,
      rating: u.rating,
      totalSessions: u.totalSessions,
      badges: u.badges,
      skillsToTeach: u.skillsToTeach,
      score: Math.round(score * 10) / 10
    };
  });

  scored.sort((a, b) => b.score - a.score);
  res.json({ leaderboard: scored });
});

// Standard Server start loop
async function startServer() {
  // Vite integration middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static frontend assets built in dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SkillSphere REST Endpoint] Full-stack engine running on port ${PORT}`);
  });
}

startServer();
