-- Destiny Ireland — Seed Data 001: Universities + Courses
-- Run AFTER 001_initial.sql
-- psql $DATABASE_URL -f database/seeds/001_universities_courses.sql

-- ─────────────────────────────────────
-- UNIVERSITIES
-- ─────────────────────────────────────
INSERT INTO universities (id, name, short_name, city, province, website_url, qs_ranking, total_students, international_students_pct, is_qqi_recognised, description) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Trinity College Dublin', 'TCD', 'Dublin', 'Leinster', 'https://www.tcd.ie', 81, 17000, 22.0, true, 'Ireland''s oldest and most prestigious university, founded in 1592. Home to world-class research in science, law, business, and arts.'),
  ('a1000000-0000-0000-0000-000000000002', 'University College Dublin', 'UCD', 'Dublin', 'Leinster', 'https://www.ucd.ie', 171, 35000, 23.0, true, 'Ireland''s largest university and a global research leader. Strong industry links especially in tech, business, and life sciences.'),
  ('a1000000-0000-0000-0000-000000000003', 'University College Cork', 'UCC', 'Cork', 'Munster', 'https://www.ucc.ie', 303, 22000, 18.0, true, 'Ireland''s second oldest university. Renowned for business, law, science, and medicine. Vibrant city campus.'),
  ('a1000000-0000-0000-0000-000000000004', 'University of Galway', 'UoG', 'Galway', 'Connacht', 'https://www.universityofgalway.ie', 345, 18000, 16.0, true, 'Located on Ireland''s wild Atlantic coast. Strong in biomedical science, IT, and engineering with deep industry ties.'),
  ('a1000000-0000-0000-0000-000000000005', 'Dublin City University', 'DCU', 'Dublin', 'Leinster', 'https://www.dcu.ie', 551, 18000, 20.0, true, 'Innovation-focused university with Ireland''s highest graduate employment rate. Strong in tech, communication, and education.'),
  ('a1000000-0000-0000-0000-000000000006', 'Maynooth University', 'MU', 'Maynooth', 'Leinster', 'https://www.maynoothuniversity.ie', 601, 14000, 12.0, true, 'Fast-growing university west of Dublin. Strong in computer science, business, finance, and the humanities.'),
  ('a1000000-0000-0000-0000-000000000007', 'TU Dublin', 'TUD', 'Dublin', 'Leinster', 'https://www.tudublin.ie', 751, 28000, 14.0, true, 'Ireland''s largest technological university. Practical, industry-oriented programmes across engineering, IT, and business.'),
  ('a1000000-0000-0000-0000-000000000008', 'MTU Cork', 'MTU', 'Cork', 'Munster', 'https://www.mtu.ie', 901, 18000, 11.0, true, 'Munster Technological University — Cork and Kerry campuses. Strong in engineering, IT, and business.'),
  ('a1000000-0000-0000-0000-000000000009', 'RCSI University of Medicine', 'RCSI', 'Dublin', 'Leinster', 'https://www.rcsi.com', 250, 5000, 60.0, true, 'World-ranked health sciences university. Specialises in medicine, pharmacy, nursing, and healthcare management.'),
  ('a1000000-0000-0000-0000-000000000010', 'ATU Galway', 'ATU', 'Galway', 'Connacht', 'https://www.atu.ie', 1001, 15000, 10.0, true, 'Atlantic Technological University. Strong in engineering, business, and creative arts across the west of Ireland.'),
  ('a1000000-0000-0000-0000-000000000011', 'SETU Waterford', 'SETU', 'Waterford', 'Munster', 'https://www.setu.ie', 1001, 20000, 9.0, true, 'South East Technological University. Ireland''s newest university. Growing rapidly in tech, business, and engineering.'),
  ('a1000000-0000-0000-0000-000000000012', 'Dundalk Institute of Technology', 'DKIT', 'Dundalk', 'Leinster', 'https://www.dkit.ie', 1001, 7000, 10.0, true, 'Close to the Dublin-Belfast corridor. Strong in engineering, business, and hospitality management.'),
  ('a1000000-0000-0000-0000-000000000013', 'Griffith College Dublin', 'GCD', 'Dublin', 'Leinster', 'https://www.griffith.ie', NULL, 8000, 40.0, true, 'Private college in Dublin city centre. Popular with international students. Strong in journalism, business, and law.'),
  ('a1000000-0000-0000-0000-000000000014', 'National College of Ireland', 'NCI', 'Dublin', 'Leinster', 'https://www.ncirl.ie', NULL, 7000, 35.0, true, 'Specialist in technology and business. Located in the International Financial Services Centre (IFSC), Dublin.'),
  ('a1000000-0000-0000-0000-000000000015', 'Ulster University (Belfast)', 'UU', 'Belfast', 'Ulster', 'https://www.ulster.ac.uk', 801, 27000, 17.0, true, 'Northern Ireland university accepting EU/Irish student rates. Strong in computer science, business, and nursing.');

-- ─────────────────────────────────────
-- COURSES — UCD (a1000000...002)
-- ─────────────────────────────────────
INSERT INTO courses (university_id, name, nfq_level, field_of_study, sub_field, duration_months, mode, annual_fee_eur, total_fee_eur, intakes, min_gpa, min_ielts, work_exp_required_months, scholarship_available, employment_rate, avg_graduate_salary_eur, modules, course_url) VALUES

('a1000000-0000-0000-0000-000000000002', 'MSc Artificial Intelligence', 9, 'sci-tech', 'AI & Machine Learning', 12, 'full_time', 22000, 22000, ARRAY['September'], 3.2, 6.5, 0, true, 94, 68000,
'[{"semester":1,"modules":[{"name":"Machine Learning Fundamentals","credits":10},{"name":"Deep Neural Networks","credits":10},{"name":"Natural Language Processing","credits":10},{"name":"Research Methods in AI","credits":5}]},{"semester":2,"modules":[{"name":"Computer Vision","credits":10},{"name":"Reinforcement Learning","credits":10},{"name":"AI Ethics & Governance","credits":5},{"name":"Industry Research Thesis","credits":30}]}]',
'https://www.ucd.ie/ecs/study/postgraduate/mscartificialintelligence/'),

('a1000000-0000-0000-0000-000000000002', 'MSc Computer Science (Negotiated Learning)', 9, 'sci-tech', 'Computer Science', 12, 'full_time', 21500, 21500, ARRAY['September'], 3.0, 6.5, 0, false, 93, 62000,
'[{"semester":1,"modules":[{"name":"Algorithms & Data Structures","credits":10},{"name":"Cloud Architectures","credits":10},{"name":"Human-Computer Interaction","credits":10},{"name":"Research Skills","credits":5}]},{"semester":2,"modules":[{"name":"Distributed Systems","credits":10},{"name":"Software Architecture","credits":10},{"name":"Team Software Project","credits":15},{"name":"Dissertation","credits":20}]}]',
'https://www.ucd.ie/ecs/study/postgraduate/msccomputerscience/'),

('a1000000-0000-0000-0000-000000000002', 'MSc Business Analytics', 9, 'business', 'Data Science', 12, 'full_time', 19500, 19500, ARRAY['September'], 3.0, 6.5, 0, true, 90, 58000,
'[{"semester":1,"modules":[{"name":"Data Analytics Fundamentals","credits":10},{"name":"Statistics for Business","credits":10},{"name":"Database Management","credits":10},{"name":"Business Intelligence","credits":5}]},{"semester":2,"modules":[{"name":"Predictive Modelling","credits":10},{"name":"Big Data Technologies","credits":10},{"name":"Tableau & Power BI","credits":5},{"name":"Research Project","credits":30}]}]',
'https://www.ucd.ie/quinlanschool/study/postgraduate/mscbusinessanalytics/');

-- ─────────────────────────────────────
-- COURSES — TCD (a1000000...001)
-- ─────────────────────────────────────
INSERT INTO courses (university_id, name, nfq_level, field_of_study, sub_field, duration_months, mode, annual_fee_eur, total_fee_eur, intakes, min_gpa, min_ielts, work_exp_required_months, scholarship_available, employment_rate, avg_graduate_salary_eur, modules, course_url) VALUES

('a1000000-0000-0000-0000-000000000001', 'MSc Data Science', 9, 'sci-tech', 'Data Science & Analytics', 12, 'full_time', 24500, 24500, ARRAY['September'], 3.3, 6.5, 0, true, 96, 72000,
'[{"semester":1,"modules":[{"name":"Statistical Learning","credits":10},{"name":"Big Data Analytics","credits":10},{"name":"Python for Data Science","credits":10},{"name":"Database Systems","credits":5}]},{"semester":2,"modules":[{"name":"Machine Learning Applications","credits":10},{"name":"Data Visualisation","credits":10},{"name":"Industry Consulting Project","credits":10},{"name":"Dissertation","credits":25}]}]',
'https://www.tcd.ie/courses/postgraduate/az/course.php?id=DPTW-BUSE-1F09'),

('a1000000-0000-0000-0000-000000000001', 'MSc Computer Science (Future Networked Systems)', 9, 'sci-tech', 'Computer Science', 12, 'full_time', 23500, 23500, ARRAY['September'], 3.2, 6.5, 0, false, 95, 65000,
'[{"semester":1,"modules":[{"name":"Networks & Distributed Systems","credits":10},{"name":"Cloud Computing","credits":10},{"name":"Security Engineering","credits":10},{"name":"Research Methods","credits":5}]},{"semester":2,"modules":[{"name":"5G & IoT Technologies","credits":10},{"name":"Edge Computing","credits":10},{"name":"Capstone Project","credits":15},{"name":"Dissertation","credits":20}]}]',
'https://www.tcd.ie/scss/courses/postgraduate/'),

('a1000000-0000-0000-0000-000000000001', 'MSc Finance', 9, 'business', 'Finance', 12, 'full_time', 22000, 22000, ARRAY['September'], 3.2, 6.5, 0, true, 91, 70000,
'[{"semester":1,"modules":[{"name":"Corporate Finance","credits":10},{"name":"Financial Econometrics","credits":10},{"name":"Investment Theory","credits":10},{"name":"Derivatives & Risk","credits":5}]},{"semester":2,"modules":[{"name":"Portfolio Management","credits":10},{"name":"Fixed Income","credits":10},{"name":"FinTech & Blockchain","credits":5},{"name":"Research Dissertation","credits":30}]}]',
'https://business.tcd.ie/courses/msc-finance/');

-- ─────────────────────────────────────
-- COURSES — DCU (a1000000...005)
-- ─────────────────────────────────────
INSERT INTO courses (university_id, name, nfq_level, field_of_study, sub_field, duration_months, mode, annual_fee_eur, total_fee_eur, intakes, min_gpa, min_ielts, work_exp_required_months, scholarship_available, employment_rate, avg_graduate_salary_eur, modules, course_url) VALUES

('a1000000-0000-0000-0000-000000000005', 'MSc Computing (Cloud & DevOps)', 9, 'sci-tech', 'Cloud Computing & DevOps', 12, 'full_time', 16500, 16500, ARRAY['September','January'], 2.8, 6.0, 0, false, 91, 58000,
'[{"semester":1,"modules":[{"name":"Cloud Architecture (AWS/Azure/GCP)","credits":10},{"name":"DevOps Principles & Practices","credits":10},{"name":"Containerization with Docker","credits":10},{"name":"Agile & Scrum","credits":5}]},{"semester":2,"modules":[{"name":"Kubernetes & Orchestration","credits":10},{"name":"Security in Cloud","credits":10},{"name":"Infrastructure as Code","credits":10},{"name":"Capstone Industry Project","credits":25}]}]',
'https://www.dcu.ie/courses/postgraduate/engineering-computing/msc-computing'),

('a1000000-0000-0000-0000-000000000005', 'MSc Cybersecurity & Forensic Computing', 9, 'sci-tech', 'Cybersecurity', 12, 'full_time', 17000, 17000, ARRAY['September'], 2.8, 6.0, 0, false, 93, 61000,
'[{"semester":1,"modules":[{"name":"Network Security","credits":10},{"name":"Cryptography & PKI","credits":10},{"name":"Ethical Hacking & Penetration Testing","credits":10},{"name":"Incident Response","credits":5}]},{"semester":2,"modules":[{"name":"Digital Forensics","credits":10},{"name":"Security Governance & Compliance","credits":10},{"name":"Malware Analysis","credits":5},{"name":"Research Project","credits":30}]}]',
'https://www.dcu.ie/courses/postgraduate/engineering-computing/msc-cybersecurity');

-- ─────────────────────────────────────
-- COURSES — University of Galway (a1000000...004)
-- ─────────────────────────────────────
INSERT INTO courses (university_id, name, nfq_level, field_of_study, sub_field, duration_months, mode, annual_fee_eur, total_fee_eur, intakes, min_gpa, min_ielts, work_exp_required_months, scholarship_available, employment_rate, avg_graduate_salary_eur, modules, course_url) VALUES

('a1000000-0000-0000-0000-000000000004', 'MSc Artificial Intelligence (Machine Learning)', 9, 'sci-tech', 'AI & Machine Learning', 12, 'full_time', 15500, 15500, ARRAY['September'], 3.0, 6.0, 0, true, 92, 62000,
'[{"semester":1,"modules":[{"name":"Machine Learning","credits":10},{"name":"Statistical Analysis","credits":10},{"name":"Programming for AI","credits":10},{"name":"Research Design","credits":5}]},{"semester":2,"modules":[{"name":"Deep Learning","credits":10},{"name":"Intelligent Systems","credits":10},{"name":"Industry Partnership Project","credits":15},{"name":"Thesis","credits":30}]}]',
'https://www.universityofgalway.ie/courses/taught-postgraduate-courses/artificial-intelligence.html'),

('a1000000-0000-0000-0000-000000000004', 'MSc Biomedical Engineering', 9, 'engineering', 'Mechanical Engineering', 12, 'full_time', 14000, 14000, ARRAY['September'], 2.8, 6.0, 0, false, 89, 55000,
'[{"semester":1,"modules":[{"name":"Biomechanics","credits":10},{"name":"Medical Devices","credits":10},{"name":"Biomedical Signal Processing","credits":10},{"name":"Regulatory Affairs","credits":5}]},{"semester":2,"modules":[{"name":"Clinical Trials & Research","credits":10},{"name":"Healthcare Innovation","credits":10},{"name":"Industry Placement","credits":10},{"name":"Research Dissertation","credits":25}]}]',
'https://www.universityofgalway.ie/courses/taught-postgraduate-courses/biomedical-engineering.html');

-- ─────────────────────────────────────
-- COURSES — UCC (a1000000...003)
-- ─────────────────────────────────────
INSERT INTO courses (university_id, name, nfq_level, field_of_study, sub_field, duration_months, mode, annual_fee_eur, total_fee_eur, intakes, min_gpa, min_ielts, work_exp_required_months, scholarship_available, employment_rate, avg_graduate_salary_eur, modules, course_url) VALUES

('a1000000-0000-0000-0000-000000000003', 'MBA (Cork)', 9, 'business', 'MBA', 12, 'full_time', 20000, 20000, ARRAY['September'], 3.0, 6.5, 24, true, 89, 65000,
'[{"semester":1,"modules":[{"name":"Strategic Management","credits":10},{"name":"Financial Management","credits":10},{"name":"Marketing Management","credits":10},{"name":"Leadership & Organisational Behaviour","credits":5}]},{"semester":2,"modules":[{"name":"International Business","credits":10},{"name":"Operations Management","credits":10},{"name":"Entrepreneurship & Innovation","credits":5},{"name":"Business Consulting Dissertation","credits":30}]}]',
'https://www.ucc.ie/en/ckbm5/'),

('a1000000-0000-0000-0000-000000000003', 'MSc Data Science & Analytics', 9, 'sci-tech', 'Data Science & Analytics', 12, 'full_time', 15500, 15500, ARRAY['September'], 2.8, 6.0, 0, false, 90, 56000,
'[{"semester":1,"modules":[{"name":"Data Wrangling with Python/R","credits":10},{"name":"Statistical Inference","credits":10},{"name":"Machine Learning Fundamentals","credits":10},{"name":"Database Engineering","credits":5}]},{"semester":2,"modules":[{"name":"Deep Learning","credits":10},{"name":"Data Visualisation","credits":10},{"name":"Ethics in Data","credits":5},{"name":"Applied Research Project","credits":30}]}]',
'https://www.ucc.ie/en/ckwdz/');

-- ─────────────────────────────────────
-- COURSES — RCSI (a1000000...009)
-- ─────────────────────────────────────
INSERT INTO courses (university_id, name, nfq_level, field_of_study, sub_field, duration_months, mode, annual_fee_eur, total_fee_eur, intakes, min_gpa, min_ielts, work_exp_required_months, scholarship_available, employment_rate, avg_graduate_salary_eur, modules, course_url) VALUES

('a1000000-0000-0000-0000-000000000009', 'MSc Healthcare Management', 9, 'healthcare', 'Healthcare Management', 12, 'full_time', 19500, 19500, ARRAY['September'], 3.0, 6.5, 0, false, 95, 60000,
'[{"semester":1,"modules":[{"name":"Health Systems & Policy","credits":10},{"name":"Quality & Patient Safety","credits":10},{"name":"Healthcare Finance & Economics","credits":10},{"name":"Leadership in Healthcare","credits":5}]},{"semester":2,"modules":[{"name":"Digital Health & e-Health","credits":10},{"name":"Healthcare Law & Ethics","credits":10},{"name":"Project Management","credits":5},{"name":"Management Dissertation","credits":30}]}]',
'https://www.rcsi.com/dublin/postgraduate/taught-programmes/healthcare-management');

-- ─────────────────────────────────────
-- COURSES — Maynooth (a1000000...006)
-- ─────────────────────────────────────
INSERT INTO courses (university_id, name, nfq_level, field_of_study, sub_field, duration_months, mode, annual_fee_eur, total_fee_eur, intakes, min_gpa, min_ielts, work_exp_required_months, scholarship_available, employment_rate, avg_graduate_salary_eur, modules, course_url) VALUES

('a1000000-0000-0000-0000-000000000006', 'MSc Finance', 9, 'business', 'Finance', 12, 'full_time', 14000, 14000, ARRAY['September'], 2.8, 6.0, 0, false, 88, 58000,
'[{"semester":1,"modules":[{"name":"Corporate Finance","credits":10},{"name":"Investment Analysis","credits":10},{"name":"Derivatives","credits":10},{"name":"Financial Modelling","credits":5}]},{"semester":2,"modules":[{"name":"Risk Management","credits":10},{"name":"Portfolio Theory","credits":10},{"name":"FinTech Applications","credits":5},{"name":"Research Dissertation","credits":30}]}]',
'https://www.maynoothuniversity.ie/study-maynooth/postgraduate-studies/courses/msc-finance'),

('a1000000-0000-0000-0000-000000000006', 'MSc Computer Science', 9, 'sci-tech', 'Computer Science', 12, 'full_time', 13000, 13000, ARRAY['September','January'], 2.5, 6.0, 0, false, 89, 54000,
'[{"semester":1,"modules":[{"name":"Advanced Algorithms","credits":10},{"name":"Software Development","credits":10},{"name":"Networks & Security","credits":10},{"name":"Research Methods","credits":5}]},{"semester":2,"modules":[{"name":"Machine Learning","credits":10},{"name":"Distributed Systems","credits":10},{"name":"Team Project","credits":10},{"name":"Dissertation","credits":25}]}]',
'https://www.maynoothuniversity.ie/study-maynooth/postgraduate-studies/courses/msc-computer-science');

-- ─────────────────────────────────────
-- COMMUNITY GROUPS
-- ─────────────────────────────────────
INSERT INTO community_groups (name, platform, members, category, is_verified, sort_order) VALUES
  ('Indians in Ireland – Official', 'WhatsApp', 4200, 'general', true, 1),
  ('Telugu Community Ireland 🇮🇪', 'WhatsApp', 2800, 'regional', true, 2),
  ('Study in Ireland (Students 2025–27)', 'Telegram', 6100, 'general', true, 3),
  ('Destiny Ireland Alumni Network', 'Instagram', 3400, 'general', true, 4),
  ('Ireland Student Jobs & Internships', 'Telegram', 5000, 'jobs', false, 5),
  ('UCD Indian Students Society', 'WhatsApp', 1200, 'university', false, 6),
  ('TCD South Asian Society', 'WhatsApp', 800, 'university', false, 7),
  ('Indian Accommodation Ireland', 'Facebook', 9500, 'housing', false, 8),
  ('Andhra Pradesh Students Ireland', 'WhatsApp', 1500, 'regional', false, 9),
  ('Ireland Part-Time Jobs for Students', 'Telegram', 7200, 'jobs', false, 10);

-- ─────────────────────────────────────
-- ALUMNI
-- ─────────────────────────────────────
INSERT INTO alumni (name, university_id, course, graduation_year, current_employer, "current_role", current_city, is_contactable, is_verified) VALUES
  ('Priya Reddy', 'a1000000-0000-0000-0000-000000000002', 'MSc Artificial Intelligence', 2023, 'Google Ireland', 'ML Engineer', 'Dublin', true, true),
  ('Ravi Kumar', 'a1000000-0000-0000-0000-000000000001', 'MSc Finance', 2022, 'Deutsche Bank', 'Associate Analyst', 'Dublin', true, true),
  ('Anjali Sharma', 'a1000000-0000-0000-0000-000000000003', 'MBA', 2024, 'HubSpot', 'Product Manager', 'Dublin', true, true),
  ('Suresh Babu', 'a1000000-0000-0000-0000-000000000005', 'MSc Computing', 2023, 'Microsoft', 'Cloud Engineer', 'Dublin', true, true),
  ('Meena Iyer', 'a1000000-0000-0000-0000-000000000009', 'MSc Healthcare Management', 2022, 'HSE Ireland', 'Operations Manager', 'Dublin', false, true),
  ('Arjun Nair', 'a1000000-0000-0000-0000-000000000004', 'MSc AI (Machine Learning)', 2024, 'Accenture Ireland', 'AI Consultant', 'Galway', true, true),
  ('Deepa Varma', 'a1000000-0000-0000-0000-000000000001', 'MSc Data Science', 2023, 'PayPal', 'Data Scientist', 'Dublin', true, true),
  ('Kiran Reddy', 'a1000000-0000-0000-0000-000000000006', 'MSc Computer Science', 2024, 'Workday', 'Software Engineer', 'Maynooth', true, true);

-- ─────────────────────────────────────
-- DATA ACCURACY CORRECTIONS
-- ─────────────────────────────────────
UPDATE universities SET
  description = 'Northern Ireland university near the border. Indian students pay international fees (approx. £16,000–20,000/year). Strong in computer science, business, and nursing. Note: Indian students do NOT receive EU or domestic student fee rates.'
WHERE short_name = 'UU';

UPDATE universities SET
  description = 'One of Ireland''s oldest universities, founded in 1845, located in Cork city. Renowned for business, law, science, and medicine. Vibrant city campus with a strong Irish culture.'
WHERE short_name = 'UCC';

UPDATE universities SET
  description = 'Innovation-focused university with strong graduate employability record. Located in Dublin with excellent industry links, especially in tech, communications, and education.'
WHERE short_name = 'DCU';

UPDATE universities SET qs_ranking = NULL
WHERE short_name IN ('MTU', 'ATU', 'SETU', 'DKIT');

ALTER TABLE universities ADD COLUMN IF NOT EXISTS data_last_verified DATE DEFAULT '2026-01-01';
ALTER TABLE universities ADD COLUMN IF NOT EXISTS data_source VARCHAR(255) DEFAULT 'university official website';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS data_last_verified DATE DEFAULT '2026-01-01';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS data_source VARCHAR(255) DEFAULT 'university official website';
