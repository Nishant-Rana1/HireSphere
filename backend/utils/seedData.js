const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: __dirname + '/../.env' });
if (!process.env.MONGO_URI) {
  dotenv.config({ path: __dirname + '/../../.env' });
}

const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const InterviewFeedback = require('../models/InterviewFeedback');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const { calculateMatchScore } = require('./matchScore');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hiresphere';
    console.log(`Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('Connected! Clearing existing collections...');

    // Clear old data
    await Promise.all([
      User.deleteMany(),
      Company.deleteMany(),
      Job.deleteMany(),
      CandidateProfile.deleteMany(),
      Application.deleteMany(),
      Interview.deleteMany(),
      InterviewFeedback.deleteMany(),
      SavedJob.deleteMany(),
      Notification.deleteMany(),
      ActivityLog.deleteMany(),
    ]);

    console.log('Old data cleared. Seeding initial users...');

    // 1. Create Users
    const plainPassword = 'password123';

    const adminUser = await User.create({
      name: 'Nishant Rana',
      email: 'admin@hiresphere.com',
      password: plainPassword,
      role: 'admin',
      phone: '+91 98140 12345',
      status: 'active',
      approvalStatus: 'approved',
      avatar: '',
    });

    const recruiterUser = await User.create({
      name: 'Priya Malhotra',
      email: 'recruiter@techcorp.com',
      password: plainPassword,
      role: 'recruiter',
      phone: '+91 98720 54321',
      status: 'active',
      approvalStatus: 'approved',
      avatar: '',
    });

    const recruiterUser2 = await User.create({
      name: 'Arjun Singhania',
      email: 'marcus@apexfintech.com',
      password: plainPassword,
      role: 'recruiter',
      phone: '+91 99150 98765',
      status: 'active',
      approvalStatus: 'approved',
      avatar: '',
    });

    const candidateUser = await User.create({
      name: 'Ananya Sharma',
      email: 'candidate@example.com',
      password: plainPassword,
      role: 'candidate',
      phone: '+91 98765 43210',
      status: 'active',
      approvalStatus: 'approved',
      avatar: '',
    });

    const candidateUser2 = await User.create({
      name: 'Rohan Verma',
      email: 'david.chen@example.com',
      password: plainPassword,
      role: 'candidate',
      phone: '+91 98112 34567',
      status: 'active',
      approvalStatus: 'approved',
      avatar: '',
    });

    console.log('Users created. Seeding Indian companies...');

    // 2. Create Companies
    const company1 = await Company.create({
      name: 'Net Solutions Technologies',
      description: 'Award-winning software product design and engineering firm headquartered in IT Park, Chandigarh.',
      logo: '',
      website: 'https://netsolutions.com',
      industry: 'Software & Technology Services',
      location: 'Chandigarh / Mohali',
      size: '201-500',
      recruiterId: recruiterUser._id,
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: adminUser._id,
    });

    recruiterUser.companyId = company1._id;
    await recruiterUser.save();

    const company2 = await Company.create({
      name: 'Tech Mahindra Digital',
      description: 'Global digital consulting and enterprise business solutions provider delivering engineering excellence across India.',
      logo: '',
      website: 'https://techmahindra.com',
      industry: 'IT Services & Consulting',
      location: 'Noida / Gurugram',
      size: '500+',
      recruiterId: recruiterUser2._id,
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: adminUser._id,
    });

    recruiterUser2.companyId = company2._id;
    await recruiterUser2.save();

    const companyPending = await Company.create({
      name: 'Zomato Tech Hub',
      description: 'Rapid-scale consumer technology and food delivery network infrastructure.',
      logo: '',
      website: 'https://zomato.com',
      industry: 'Consumer Internet & Logistics',
      location: 'Gurugram, Haryana',
      size: '500+',
      recruiterId: recruiterUser._id,
      verificationStatus: 'pending',
    });

    console.log('Companies created. Seeding candidate profile...');

    // 3. Create Candidate Profile for Ananya Sharma
    const candidateProfile = await CandidateProfile.create({
      userId: candidateUser._id,
      headline: 'Full-Stack Developer | MERN Stack, React.js, Node.js & TypeScript',
      bio: 'Software engineer with 3+ years of hands-on experience developing responsive web applications, microservices, and high-performance REST APIs across Indian startups and digital consultancies.',
      phone: '+91 98765 43210',
      location: 'Chandigarh (Open to Mohali & Remote)',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'Docker', 'REST API', 'Git'],
      education: [
        {
          degree: 'B.Tech in Computer Science & Engineering',
          institution: 'Punjab Engineering College (PEC), Chandigarh',
          fieldOfStudy: 'Computer Science',
          startYear: 2019,
          endYear: 2023,
          grade: '8.6 CGPA',
        },
      ],
      experience: [
        {
          title: 'Software Developer',
          company: 'CloudWorks Technologies',
          location: 'Mohali, Punjab',
          startDate: new Date('2023-07-01'),
          endDate: null,
          current: true,
          description: 'Engineered responsive single-page web applications using React.js, Redux Toolkit, and Node.js REST services. Reduced initial page bundle size by 32%.',
        },
        {
          title: 'Graduate Trainee Engineer',
          company: 'InfoSys Infotech',
          location: 'Chandigarh',
          startDate: new Date('2022-08-01'),
          endDate: new Date('2023-06-30'),
          current: false,
          description: 'Built reusable UI components with React and collaborated on MongoDB aggregation pipelines.',
        },
      ],
      certifications: [
        {
          name: 'AWS Certified Cloud Practitioner',
          issuingOrg: 'Amazon Web Services',
          issueDate: new Date('2024-03-15'),
          credentialUrl: 'https://aws.amazon.com/verification',
        },
      ],
      projects: [
        {
          title: 'Digital Payments Portal',
          description: 'Secure transaction processing interface integrated with UPI and razorpay webhooks.',
          link: 'https://github.com/ananya-dev/payment-flow',
          technologies: ['React', 'Node.js', 'Express', 'MongoDB'],
        },
      ],
      resumeUrl: '/uploads/resumes/ananya-sharma-resume.pdf',
      resumeOriginalName: 'Ananya_Sharma_CV_2026.pdf',
      resumeUploadedAt: new Date(),
      profileLinks: {
        linkedin: 'https://linkedin.com/in/ananya-sharma-dev',
        github: 'https://github.com/ananya-dev',
        portfolio: 'https://ananya-portfolio.in',
      },
      completionPercentage: 100,
    });

    console.log('Candidate profile created. Seeding jobs in Indian Rupees (LPA)...');

    // 4. Create Jobs with Indian Locations and INR Salary Packages
    const jobs = await Job.create([
      {
        title: 'MERN Stack Developer',
        description: 'We are looking for a skilled MERN Stack Developer to join our core digital engineering team. You will be responsible for creating modern web applications using React.js, Express, Node.js, and MongoDB.',
        companyId: company1._id,
        recruiterId: recruiterUser._id,
        requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript', 'REST API'],
        location: 'Chandigarh',
        jobType: 'Full-time',
        experienceLevel: 'Mid-Level',
        experienceYears: { min: 2, max: 5 },
        salaryRange: { min: 600000, max: 1000000, currency: 'INR', period: 'year' }, // 6 - 10 LPA
        responsibilities: [
          'Design and build responsive frontend components using React.js and Tailwind CSS.',
          'Develop modular, secure REST APIs with Node.js and Express.',
          'Optimize MongoDB schemas, indexes, and queries for maximum throughput.',
          'Collaborate with product designers and QA teams in sprints.',
        ],
        qualifications: [
          '2+ years of professional full-stack development experience.',
          'Strong proficiency in JavaScript ES6+, React hooks, and Node.js.',
          'Knowledge of Git version control and modern deployment workflows.',
        ],
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        vacancyCount: 3,
        status: 'active',
        moderationStatus: 'approved',
      },
      {
        title: 'React.js Frontend Developer',
        description: 'Join our customer experience team in Mohali to create engaging, accessible, and fast web applications used across India.',
        companyId: company1._id,
        recruiterId: recruiterUser._id,
        requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'Redux', 'TypeScript'],
        location: 'Mohali',
        jobType: 'Full-time',
        experienceLevel: 'Mid-Level',
        experienceYears: { min: 1, max: 4 },
        salaryRange: { min: 450000, max: 750000, currency: 'INR', period: 'year' }, // 4.5 - 7.5 LPA
        responsibilities: [
          'Translate Figma designs into clean, responsive React components.',
          'Manage state using Redux Toolkit and React Context.',
          'Ensure seamless browser compatibility and fast load times.',
        ],
        qualifications: [
          'Solid command of HTML5, modern CSS, and React component architecture.',
          'Experience working with REST API integration.',
        ],
        deadline: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
        vacancyCount: 2,
        status: 'active',
        moderationStatus: 'approved',
      },
      {
        title: 'Senior Java Backend Engineer',
        description: 'Tech Mahindra Digital is seeking an experienced Senior Java Developer for our Noida centre. You will architect enterprise microservices, implement Spring Boot APIs, and work on scalable data systems.',
        companyId: company2._id,
        recruiterId: recruiterUser2._id,
        requiredSkills: ['Java', 'Spring Boot', 'Microservices', 'PostgreSQL', 'Docker'],
        location: 'Noida',
        jobType: 'Full-time',
        experienceLevel: 'Senior',
        experienceYears: { min: 4, max: 8 },
        salaryRange: { min: 900000, max: 1500000, currency: 'INR', period: 'year' }, // 9 - 15 LPA
        deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        vacancyCount: 2,
        status: 'active',
        moderationStatus: 'approved',
      },
      {
        title: 'Software Quality Assurance (QA) Tester',
        description: 'Conduct manual and automated testing of web and mobile applications. Create test scripts, document bugs, and verify release readiness.',
        companyId: company2._id,
        recruiterId: recruiterUser2._id,
        requiredSkills: ['Manual Testing', 'Selenium', 'Automation Testing', 'Jira', 'API Testing'],
        location: 'Gurugram',
        jobType: 'Full-time',
        experienceLevel: 'Entry',
        experienceYears: { min: 1, max: 3 },
        salaryRange: { min: 350000, max: 550000, currency: 'INR', period: 'year' }, // 3.5 - 5.5 LPA
        deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        vacancyCount: 2,
        status: 'active',
        moderationStatus: 'approved',
      },
      {
        title: 'UI/UX Product Designer',
        description: 'Design intuitive wireframes, responsive visual mockups, and customer journey maps for enterprise applications.',
        companyId: company1._id,
        recruiterId: recruiterUser._id,
        requiredSkills: ['Figma', 'UI/UX', 'Design Systems', 'User Research', 'Prototyping'],
        location: 'Bangalore',
        jobType: 'Full-time',
        experienceLevel: 'Mid-Level',
        experienceYears: { min: 2, max: 5 },
        salaryRange: { min: 600000, max: 1100000, currency: 'INR', period: 'year' }, // 6 - 11 LPA
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        vacancyCount: 1,
        status: 'active',
        moderationStatus: 'approved',
      },
      {
        title: 'Python Data Engineer',
        description: 'Build ETL pipelines, aggregate business intelligence data, and collaborate with analytics teams on cloud data lakes.',
        companyId: company2._id,
        recruiterId: recruiterUser2._id,
        requiredSkills: ['Python', 'SQL', 'AWS', 'ETL', 'Docker'],
        location: 'Hyderabad',
        jobType: 'Full-time',
        experienceLevel: 'Senior',
        experienceYears: { min: 3, max: 7 },
        salaryRange: { min: 800000, max: 1400000, currency: 'INR', period: 'year' }, // 8 - 14 LPA
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        vacancyCount: 1,
        status: 'active',
        moderationStatus: 'approved',
      },
    ]);

    console.log('Jobs created. Seeding applications...');

    const jobMern = jobs[0];
    const jobReact = jobs[1];
    const jobJava = jobs[2];

    const matchMern = calculateMatchScore(candidateProfile.skills, jobMern.requiredSkills);
    const matchReact = calculateMatchScore(candidateProfile.skills, jobReact.requiredSkills);

    // 5. Create Applications
    const app1 = await Application.create({
      jobId: jobMern._id,
      candidateId: candidateUser._id,
      resumeUrl: candidateProfile.resumeUrl,
      coverLetter: 'I am excited to apply for the MERN Stack Developer role in Chandigarh. With 3+ years in React.js and Node.js REST services, I look forward to contributing to Net Solutions projects.',
      status: 'Interview Scheduled',
      matchScore: matchMern.score,
      matchedSkills: matchMern.matchedSkills,
      missingSkills: matchMern.missingSkills,
      recruiterNotes: 'Strong MERN profile and PEC CS degree. Strong communication and React proficiency.',
      statusHistory: [
        {
          status: 'Applied',
          updatedBy: candidateUser._id,
          updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          comment: 'Application submitted by candidate.',
        },
        {
          status: 'Under Review',
          updatedBy: recruiterUser._id,
          updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          comment: 'Candidate resume cleared technical review.',
        },
        {
          status: 'Shortlisted',
          updatedBy: recruiterUser._id,
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          comment: 'Shortlisted for technical video interview.',
        },
        {
          status: 'Interview Scheduled',
          updatedBy: recruiterUser._id,
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          comment: 'Technical Round 1 scheduled with Technical Lead.',
        },
      ],
      appliedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    });

    const app2 = await Application.create({
      jobId: jobReact._id,
      candidateId: candidateUser._id,
      resumeUrl: candidateProfile.resumeUrl,
      coverLetter: 'React frontend development has been my core focus for the past three years. I would welcome the opportunity to join the Mohali team.',
      status: 'Shortlisted',
      matchScore: matchReact.score,
      matchedSkills: matchReact.matchedSkills,
      missingSkills: matchReact.missingSkills,
      recruiterNotes: 'Impressive UI component samples.',
      statusHistory: [
        {
          status: 'Applied',
          updatedBy: candidateUser._id,
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          comment: 'Applied via HireSphere.',
        },
        {
          status: 'Shortlisted',
          updatedBy: recruiterUser._id,
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          comment: 'High match on React and Tailwind.',
        },
      ],
      appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    });

    // Application 3 for Rohan Verma
    const app3 = await Application.create({
      jobId: jobMern._id,
      candidateId: candidateUser2._id,
      resumeUrl: '/uploads/resumes/rohan-verma-resume.pdf',
      coverLetter: 'Experienced full stack developer with backend focus.',
      status: 'Selected',
      matchScore: 85,
      matchedSkills: ['Node.js', 'MongoDB', 'Docker', 'TypeScript'],
      missingSkills: ['React'],
      recruiterNotes: 'Selected after clearing two technical rounds and hiring manager review.',
      statusHistory: [
        { status: 'Applied', updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) },
        { status: 'Interview Scheduled', updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
        { status: 'Selected', updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), comment: 'Final offer approved.' },
      ],
      appliedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    });

    jobMern.applicantCount = 2;
    await jobMern.save();

    jobReact.applicantCount = 1;
    await jobReact.save();

    console.log('Applications created. Seeding interviews & feedback...');

    // 6. Create Scheduled Interview for Ananya Sharma
    const interviewDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const interview1 = await Interview.create({
      applicationId: app1._id,
      jobId: jobMern._id,
      candidateId: candidateUser._id,
      interviewerId: recruiterUser._id,
      round: 'Technical Round 1 — JavaScript & MERN Architecture',
      date: interviewDate,
      time: '14:30',
      durationMinutes: 45,
      interviewType: 'Video',
      meetingLink: 'https://meet.google.com/xyz-hiresphere-demo',
      status: 'Scheduled',
      notes: 'Focus on React component state management, MongoDB indexing, and Express middleware design.',
    });

    // 7. Feedback for Rohan Verma
    const interviewPast = await Interview.create({
      applicationId: app3._id,
      jobId: jobMern._id,
      candidateId: candidateUser2._id,
      interviewerId: recruiterUser._id,
      round: 'Technical Round 2 — Problem Solving & System Design',
      date: '2026-11-20',
      time: '11:00',
      durationMinutes: 60,
      interviewType: 'Video',
      meetingLink: 'https://meet.google.com/past-interview',
      status: 'Completed',
      notes: 'Final round before decision.',
    });

    await InterviewFeedback.create({
      interviewId: interviewPast._id,
      applicationId: app3._id,
      interviewerId: recruiterUser._id,
      ratings: {
        technicalKnowledge: 28,
        problemSolving: 23,
        communication: 18,
        practicalSkills: 14,
        confidenceApproach: 9,
      },
      comments: 'Solid grasp of Node.js concurrency, database queries, and clean architecture principles. Recommended for hire.',
      strengths: ['Problem-solving in JavaScript', 'Database performance optimization'],
      areasForImprovement: ['Can deepen familiarity with Next.js App Router'],
      recommendation: 'Strong Hire',
    });

    // 8. Saved Jobs for Ananya Sharma
    await SavedJob.create({
      userId: candidateUser._id,
      jobId: jobMern._id,
    });
    await SavedJob.create({
      userId: candidateUser._id,
      jobId: jobs[4]._id, // UI/UX Designer
    });

    // 9. Notifications
    await Notification.create([
      {
        userId: candidateUser._id,
        senderId: recruiterUser._id,
        title: 'Interview Scheduled',
        message: `Your technical round for "MERN Stack Developer" at Net Solutions is scheduled on ${interviewDate} at 14:30 IST.`,
        type: 'interview',
        link: '/candidate/interviews',
        isRead: false,
      },
      {
        userId: candidateUser._id,
        title: 'Application Shortlisted',
        message: 'Your application for "React.js Frontend Developer" at Net Solutions was shortlisted.',
        type: 'status_change',
        link: '/candidate/applications',
        isRead: true,
      },
      {
        userId: recruiterUser._id,
        senderId: candidateUser._id,
        title: 'New Candidate Application',
        message: 'Ananya Sharma applied for MERN Stack Developer (Chandigarh). Match Score: 100%.',
        type: 'application',
        link: `/recruiter/jobs/${jobMern._id}/applicants`,
        isRead: false,
      },
      {
        userId: adminUser._id,
        title: 'New Company Pending Verification',
        message: 'Zomato Tech Hub submitted registration for admin review.',
        type: 'company_verification',
        link: '/admin/companies',
        isRead: false,
      },
    ]);

    // 10. Activity Logs
    await ActivityLog.create([
      {
        userId: adminUser._id,
        action: 'COMPANY_VERIFIED',
        entityType: 'Company',
        entityId: company1._id,
        details: { companyName: company1.name, status: 'approved' },
      },
      {
        userId: recruiterUser._id,
        action: 'JOB_CREATED',
        entityType: 'Job',
        entityId: jobMern._id,
        details: { title: jobMern.title, location: 'Chandigarh' },
      },
      {
        userId: candidateUser._id,
        action: 'APPLICATION_SUBMITTED',
        entityType: 'Application',
        entityId: app1._id,
        details: { jobTitle: jobMern.title },
      },
      {
        userId: recruiterUser._id,
        action: 'INTERVIEW_SCHEDULED',
        entityType: 'Interview',
        entityId: interview1._id,
        details: { candidate: candidateUser.name, date: interviewDate },
      },
    ]);

    console.log('Seeding completed successfully with Indian recruitment dataset!');
    console.log('----------------------------------------------------');
    console.log('DEMO ACCOUNTS READY (All passwords: password123):');
    console.log('1. Admin:     admin@hiresphere.com');
    console.log('2. Recruiter: recruiter@techcorp.com (Priya Malhotra, Net Solutions)');
    console.log('3. Candidate: candidate@example.com (Ananya Sharma, Chandigarh)');
    console.log('----------------------------------------------------');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedData();
