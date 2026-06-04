export interface User {
  id: string;
  name: string;
  email: string;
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
  bookmarkedUsers?: string[];
  createdAt: string;
}

export interface SwapRequest {
  id: string;
  senderId: string;
  receiverId: string;
  teachSkill: string;
  learnSkill: string;
  notes: string;
  status: "pending" | "accepted" | "rejected" | "completed";
  createdAt: string;
  sender?: {
    id: string;
    name: string;
    profilePhoto: string;
    college: string;
  } | null;
  receiver?: {
    id: string;
    name: string;
    profilePhoto: string;
    college: string;
  } | null;
}

export interface LearningSession {
  id: string;
  requestId?: string;
  teacherId: string;
  learnerId: string;
  topic: string;
  date: string;
  time: string;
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
  teacher?: { id: string; name: string; profilePhoto: string } | null;
  learner?: { id: string; name: string; profilePhoto: string } | null;
}

export interface FeedbackReview {
  id: string;
  sessionId: string;
  reviewerId: string;
  revieweeId: string;
  communication: number;
  knowledge: number;
  helpfulness: number;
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
  likes: string[];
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

export interface LeaderboardEntry {
  id: string;
  name: string;
  college: string;
  profilePhoto: string;
  rating: number;
  totalSessions: number;
  badges: string[];
  skillsToTeach: string[];
  score: number;
}

export interface SparkMatchAnalysis {
  matchPercentage: number;
  collaborationScore: number;
  explanation: string;
  suggestedOpportunities: string[];
}

export interface CareerRoadmap {
  careerGoal: string;
  timeline: string;
  missingSkills: string[];
  phases: Array<{
    phaseName: string;
    duration: string;
    topics: string[];
    practicalMilestone: string;
  }>;
  expertTip: string;
}

export interface SkillGapResponse {
  alignmentPercentage: number;
  missingTechnical: string[];
  missingSoftSkills: string[];
  highPrioritySuggestions: string[];
  briefAdvice: string;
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

