-- SQL Migration / Schema Initialization Script
-- SkillSphere Relational Schema Optimization for PostgreSQL

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  college VARCHAR(255) NOT NULL,
  branch VARCHAR(255) NOT NULL,
  year VARCHAR(255) NOT NULL,
  bio TEXT NOT NULL,
  profile_photo TEXT,
  availability VARCHAR(255),
  rating DECIMAL(3, 2) DEFAULT 5.0,
  total_sessions INT DEFAULT 0,
  badges JSONB DEFAULT '[]'::jsonb,
  bookmarked_users JSONB DEFAULT '[]'::jsonb,
  github VARCHAR(255),
  linkedin VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Skills Lookup Table
CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL
);

-- 3. User Skills (Relational Mapping)
CREATE TABLE IF NOT EXISTS user_skills (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  skill_name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'teach' or 'learn'
  CONSTRAINT uniq_user_skill_type UNIQUE(user_id, skill_name, type)
);

-- 4. Connection Requests
CREATE TABLE IF NOT EXISTS connection_requests (
  id VARCHAR(255) PRIMARY KEY,
  sender_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  receiver_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  teach_skill VARCHAR(255) NOT NULL,
  learn_skill VARCHAR(255) NOT NULL,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'accepted', 'rejected', 'completed'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Sessions Table
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(255) PRIMARY KEY,
  request_id VARCHAR(255),
  teacher_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  learner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  topic VARCHAR(255) NOT NULL,
  date VARCHAR(50) NOT NULL,
  time VARCHAR(50) NOT NULL,
  duration VARCHAR(50) DEFAULT '60 mins',
  location_type VARCHAR(50) DEFAULT 'online', -- 'online' or 'offline'
  meeting_link TEXT,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'scheduled', -- 'scheduled', 'completed', 'cancelled'
  ai_agenda JSONB DEFAULT '{}'::jsonb,
  ai_summary JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Ratings Table
CREATE TABLE IF NOT EXISTS ratings (
  id VARCHAR(255) PRIMARY KEY,
  session_id VARCHAR(255) REFERENCES sessions(id) ON DELETE CASCADE,
  reviewer_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  reviewee_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  communication INT NOT NULL,
  knowledge INT NOT NULL,
  helpfulness INT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Feedback Table
CREATE TABLE IF NOT EXISTS feedback (
  id VARCHAR(255) PRIMARY KEY,
  session_id VARCHAR(255) REFERENCES sessions(id) ON DELETE CASCADE,
  reviewer_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  reviewee_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  ai_sentiment VARCHAR(50) DEFAULT 'Positive',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  type VARCHAR(50) DEFAULT 'info',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Community Posts Table
CREATE TABLE IF NOT EXISTS community_posts (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  user_name VARCHAR(255) NOT NULL,
  user_photo TEXT,
  content TEXT NOT NULL,
  likes JSONB DEFAULT '[]'::jsonb, -- Array of strings (User IDs)
  comments JSONB DEFAULT '[]'::jsonb, -- Array of comment objects
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Database Indexes for High-Velocity Queries
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_sender ON connection_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_receiver ON connection_requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_sessions_teacher ON sessions(teacher_id);
CREATE INDEX IF NOT EXISTS idx_sessions_learner ON sessions(learner_id);
CREATE INDEX IF NOT EXISTS idx_ratings_reviewee ON ratings(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_feedback_reviewee ON feedback(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_community_posts_user ON community_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
