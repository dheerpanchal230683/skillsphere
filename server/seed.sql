-- SkillSphere Production-Grade Cyberpunk Seed Data

-- Clear existing records gracefully
TRUNCATE TABLE user_skills CASCADE;
TRUNCATE TABLE connection_requests CASCADE;
TRUNCATE TABLE ratings CASCADE;
TRUNCATE TABLE feedback CASCADE;
TRUNCATE TABLE notifications CASCADE;
TRUNCATE TABLE community_posts CASCADE;
TRUNCATE TABLE sessions CASCADE;
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE skills CASCADE;

-- Insert Seed Users with standard hashed values
INSERT INTO users (id, name, email, password_hash, college, branch, year, bio, profile_photo, availability, rating, total_sessions, badges, bookmarked_users, github, linkedin, created_at)
VALUES
(
  'user-1', 
  'Aarav Sharma', 
  'aarav@college.edu', 
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', -- Hash of 'password'
  'Indian Institute of Technology, Bombay', 
  'Computer Science', 
  '3rd Year', 
  'Passionate Full-Stack Developer specializing in React, Next.js, and Node.js. Always eager to build beautiful user interfaces. Looking to learn professional UI/UX Design to perfect my frontend projects!', 
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200', 
  'Weekends and Weekday Evenings (after 6 PM)', 
  4.9, 
  14, 
  '["First Mentor", "Knowledge Champion", "Top Teacher"]'::jsonb, 
  '[]'::jsonb, 
  'github.com/aaravdev', 
  'linkedin.com/in/aaravsharma', 
  '2026-01-15T08:30:00.000Z'
),
(
  'user-2', 
  'Ananya Iyer', 
  'ananya@college.edu', 
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 
  'Indian Institute of Technology, Bombay', 
  'Design & Creative Arts', 
  '2nd Year', 
  'UI/UX Designer who loves crafting pristine wireframes, interactive prototypes, and vibrant color palettes in Figma. I want to learn React to bring my designs to life dynamically in HTML/CSS/JS!', 
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200', 
  'Tuesday, Thursday afternoon & Saturdays', 
  4.8, 
  8, 
  '["First Learner", "Skill Master"]'::jsonb, 
  '[]'::jsonb, 
  'github.com/ananyadesigns', 
  'linkedin.com/in/ananyaiyer', 
  '2026-02-10T10:00:00.000Z'
),
(
  'user-3', 
  'Kabir Malik', 
  'kabir@college.edu', 
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 
  'Delhi Technological University', 
  'Information Technology', 
  '4th Year', 
  'Data Science student diving deep into Machine Learning, PyTorch, and NLP. I want to learn Video Editing and Storytelling to launch a YouTube channel explaining complex AI topics in simple language.', 
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', 
  'Mondays & Wednesdays (flexible)', 
  4.7, 
  11, 
  '["First Mentor", "First Learner"]'::jsonb, 
  '[]'::jsonb, 
  'github.com/kabirdata', 
  'linkedin.com/in/kabirmalik', 
  '2026-03-05T14:20:00.000Z'
),
(
  'user-4', 
  'Riya Sen', 
  'riya@college.edu', 
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 
  'Delhi Technological University', 
  'Electronics & Communication', 
  '3rd Year', 
  'Freelance creator and YouTube editor. I edit visual storytelling using Premiere Pro & After Effects. Seeking someone to teach me basic Python and SQL to do data analytics on my videos and viewers.', 
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200', 
  'Weekday afternoons and Sundays', 
  4.95, 
  19, 
  '["First Mentor", "Top Learner", "Knowledge Champion"]'::jsonb, 
  '[]'::jsonb, 
  'github.com/riyacreates', 
  'linkedin.com/in/riyasen', 
  '2026-02-28T09:15:00.000Z'
),
(
  'user-5', 
  'Dev Patel', 
  'dev@college.edu', 
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 
  'BITS Pilani', 
  'Mechanical Engineering', 
  '4th Year', 
  'Classical guitarist and bedroom music producer. I love teaching music theory and instrumental playing. Keen on finding a peer who can teach me Node.js and full-stack development to host my portfolio.', 
  'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200', 
  'Friday evenings & Weekends', 
  4.6, 
  6, 
  '["First Mentor"]'::jsonb, 
  '[]'::jsonb, 
  'github.com/devmusic', 
  'linkedin.com/in/devpatel', 
  '2026-04-12T11:45:00.000Z'
);

-- Master Skills list
INSERT INTO skills (name) VALUES 
('React.js'), ('Node.js'), ('Java'), ('REST APIs'), ('Tailwind CSS'),
('UI/UX Design'), ('Figma'), ('Illustrator'), ('Typography'), ('Prototyping'),
('Python'), ('Machine Learning'), ('Data Analysis'), ('SQL'), ('Git & GitHub'),
('Video Editing'), ('Premiere Pro'), ('After Effects'), ('Content Writing'), ('Photography'),
('Guitar'), ('Music Theory'), ('Public Speaking');


-- User skills relational data mapping
INSERT INTO user_skills (user_id, skill_name, type) VALUES
('user-1', 'React.js', 'teach'),
('user-1', 'Node.js', 'teach'),
('user-1', 'Java', 'teach'),
('user-1', 'REST APIs', 'teach'),
('user-1', 'Tailwind CSS', 'teach'),
('user-1', 'UI/UX Design', 'learn'),
('user-1', 'Figma', 'learn'),
('user-1', 'Video Editing', 'learn'),
('user-1', 'Content Writing', 'learn'),

('user-2', 'UI/UX Design', 'teach'),
('user-2', 'Figma', 'teach'),
('user-2', 'Illustrator', 'teach'),
('user-2', 'Typography', 'teach'),
('user-2', 'Prototyping', 'teach'),
('user-2', 'React.js', 'learn'),
('user-2', 'Tailwind CSS', 'learn'),
('user-2', 'Git & GitHub', 'learn'),

('user-3', 'Python', 'teach'),
('user-3', 'Machine Learning', 'teach'),
('user-3', 'Data Analysis', 'teach'),
('user-3', 'SQL', 'teach'),
('user-3', 'Git & GitHub', 'teach'),
('user-3', 'Video Editing', 'learn'),
('user-3', 'Content Writing', 'learn'),
('user-3', 'Public Speaking', 'learn'),

('user-4', 'Video Editing', 'teach'),
('user-4', 'Premiere Pro', 'teach'),
('user-4', 'After Effects', 'teach'),
('user-4', 'Content Writing', 'teach'),
('user-4', 'Photography', 'teach'),
('user-4', 'Python', 'learn'),
('user-4', 'SQL', 'learn'),
('user-4', 'Public Speaking', 'learn'),

('user-5', 'Guitar', 'teach'),
('user-5', 'Music Theory', 'teach'),
('user-5', 'Photography', 'teach'),
('user-5', 'Public Speaking', 'teach'),
('user-5', 'Node.js', 'learn'),
('user-5', 'React.js', 'learn'),
('user-5', 'REST APIs', 'learn');


-- Connection Requests
INSERT INTO connection_requests (id, sender_id, receiver_id, teach_skill, learn_skill, notes, status, created_at)
VALUES
('req-1', 'user-2', 'user-1', 'UI/UX Design', 'React.js', 'Hey Aarav! I saw your portfolio and it holds incredible coding logic. However, the styling of elements could be improved with standard visual hierarchies. I would love to teach you Figma prototyping and UI principles in exchange for React basics!', 'pending', '2026-06-03T10:00:00.000Z'),
('req-2', 'user-4', 'user-3', 'Video Editing', 'Python', 'Hi Kabir, I saw that you want to create a YouTube channel. I can teach you Adobe Premiere Pro and how to structure engaging educational videos, if you could help me learn basic Python scripting for automation. Let me know!', 'accepted', '2026-06-02T15:30:00.000Z');


-- Sessions table
INSERT INTO sessions (id, request_id, teacher_id, learner_id, topic, date, time, duration, location_type, meeting_link, notes, status, ai_agenda, ai_summary, created_at)
VALUES
(
  'sess-1',
  'req-2',
  'user-4',
  'user-3',
  'Engaging Hook Construction & Timeline Setup',
  '2026-06-08',
  '15:00',
  '60 mins',
  'online',
  'https://meet.google.com/abc-defg-hij',
  'Let''s review Kabir''s YouTube video script drafts and configure his Premiere project assets list.',
  'scheduled',
  '{"agenda":["0-10m: Overview of premiere timeline panel workspace layout.","10-30m: Review audio hook scripts and sync overlay points.","30-50m: Practical audio cut practice & video text-template overlays.","50-60m: Assignment prep & feedback."], "objectives":["Learn the Premiere timeline keyboard shortcuts.","Understand pacing for introductory hooks (first 15 seconds)."], "checklist":["Have Premiere Pro installed and loaded.","Gather 3 raw video clips and 1 stock audio clip for practice."]}'::jsonb,
  '{}'::jsonb,
  '2026-06-03T09:00:00.000Z'
),
(
  'sess-2',
  NULL,
  'user-1',
  'user-5',
  'Building an HTTP server from Scratch in Node.js',
  '2026-05-25',
  '18:00',
  '90 mins',
  'online',
  'https://meet.google.com/xyz-pdqr-lmn',
  'Successful introduction to Node.js HTTP core modules.',
  'completed',
  '{"agenda":["0-30m: Introduction to event loops and async JS.","30-70m: Coding process.env port listener manually.","70-90m: Routing URL params and response streams."], "objectives":["Understand Node modules vs CommonJS vs ES Modules.","Build a server without third-party libraries."], "checklist":["Ensure Node.js is installed locally."]}'::jsonb,
  '{"summary":"Dev learned Node Core modules brilliantly, showing sharp programming logic and structured coding execution. We reviewed callback structures and successfully coded error-handling exceptions.","learnings":["Configured environment key values.","Created active routing rules for custom path requests."],"suggestions":"Dev should practice mapping JSON files as an active mock database endpoint before we proceed to routing frameworks."}'::jsonb,
  '2026-05-24T12:00:00.000Z'
);


-- Ratings and feedback tables
INSERT INTO ratings (id, session_id, reviewer_id, reviewee_id, communication, knowledge, helpfulness, created_at)
VALUES
('rev-1-r', 'sess-2', 'user-5', 'user-1', 5, 5, 5, '2026-05-25T20:00:00.000Z');

INSERT INTO feedback (id, session_id, reviewer_id, reviewee_id, comment, ai_sentiment, created_at)
VALUES
('rev-1-f', 'sess-2', 'user-5', 'user-1', 'Aarav is an absolute genius! He explained NodeJS callbacks using musical note timers, which clicked instantly. Eager for our next session!', 'Positive', '2026-05-25T20:00:00.000Z');


-- Seed community posts
INSERT INTO community_posts (id, user_id, user_name, user_photo, content, likes, comments, created_at)
VALUES
(
  'post-1', 
  'user-1', 
  'Aarav Sharma', 
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200', 
  'Absolutely thrilled! Completed a 90-minute core Node.js mentoring session with Dev. Explaining full-stack structure forced me to simplify concepts I took for granted. Highly recommend exchanging skills!', 
  '["user-2", "user-5"]'::jsonb, 
  '[{"id": "c-1", "userId": "user-5", "userName": "Dev Patel", "userPhoto": "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200", "content": "Thanks Aarav! Best coding teacher ever.", "createdAt": "2026-05-25T20:15:00.000Z"}]'::jsonb, 
  '2026-05-25T20:05:00.000Z'
),
(
  'post-2', 
  'user-2', 
  'Ananya Iyer', 
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200', 
  'Just finalized my latest mobile UX prototype for a community farming app in Figma! Used a glassmorphism theme and custom radial gradients. If anyone wants to learn autolayout constraints, hit me up! 🎨🚀', 
  '["user-1", "user-4"]'::jsonb, 
  '[]'::jsonb, 
  '2026-06-03T12:00:00.000Z'
);


-- Seed default notifications
INSERT INTO notifications (id, user_id, content, is_read, type, created_at)
VALUES
('notif-1', 'user-1', 'Ananya Iyer requested you for UI/UX Design & React.js skill exchange swap.', FALSE, 'swap_request', '2026-06-03T10:00:00.000Z'),
('notif-2', 'user-3', 'Riya Sen accepted your exchange request for learning Python. Session scheduled!', FALSE, 'session', '2026-06-02T15:30:00.000Z');
