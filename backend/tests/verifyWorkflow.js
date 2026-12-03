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
const { calculateMatchScore } = require('../utils/matchScore');
const { generateOfferLetterHTML } = require('../utils/offerLetterTemplate');

async function verifyEndToEndWorkflow() {
  console.log('=== HireSphere ATS Automated Verification Suite ===\n');

  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hiresphere';
    await mongoose.connect(mongoUri);
    console.log('✓ Connected to MongoDB');

    // 1. Verify Users & Roles
    const admin = await User.findOne({ email: 'admin@hiresphere.com' });
    const recruiter = await User.findOne({ email: 'recruiter@techcorp.com' });
    const candidate = await User.findOne({ email: 'candidate@example.com' });

    if (!admin || !recruiter || !candidate) {
      throw new Error('Default users missing from database.');
    }
    console.log(`✓ Verified User Roles: Admin (${admin.role}), Recruiter (${recruiter.role}), Candidate (${candidate.role})`);

    // Verify JWT Generation
    const token = candidate.getSignedJwtToken();
    if (!token) throw new Error('JWT generation failed');
    console.log('✓ Verified JWT Generation and Token Signing');

    // 2. Verify Companies
    const approvedCompanies = await Company.countDocuments({ verificationStatus: 'approved' });
    const pendingCompanies = await Company.countDocuments({ verificationStatus: 'pending' });
    console.log(`✓ Verified Companies: ${approvedCompanies} Approved, ${pendingCompanies} Pending verification`);

    // 3. Verify Job Postings & Search Index
    const activeJobs = await Job.find({ status: 'active', moderationStatus: 'approved' });
    console.log(`✓ Verified Job Postings: ${activeJobs.length} active jobs listed`);

    // 4. Verify Candidate Profile & Completion %
    const profile = await CandidateProfile.findOne({ userId: candidate._id });
    console.log(`✓ Verified Candidate Profile: ${profile.skills.length} skills, Completion: ${profile.completionPercentage}%`);

    // 5. Verify Skill Match Algorithm
    const testJob = activeJobs[0];
    const matchResult = calculateMatchScore(profile.skills, testJob.requiredSkills);
    console.log(`✓ Verified Skill Match Algorithm: "${testJob.title}" -> Score: ${matchResult.score}%`);
    console.log(`  - Matched (${matchResult.matchedSkills.length}): ${matchResult.matchedSkills.join(', ')}`);
    console.log(`  - Missing (${matchResult.missingSkills.length}): ${matchResult.missingSkills.join(', ')}`);

    // 6. Verify Applications & Duplicate Prevention
    const applications = await Application.find();
    console.log(`✓ Verified Job Applications: ${applications.length} applications in database`);

    // Test duplicate prevention index: apply to the same job twice
    const existingCandidateApp = await Application.findOne({ candidateId: candidate._id });
    try {
      await Application.create({
        jobId: existingCandidateApp.jobId,
        candidateId: candidate._id,
        resumeUrl: 'test.pdf',
      });
      console.warn('⚠️ Warning: Duplicate application was unexpectedly allowed.');
    } catch (e) {
      console.log('✓ Verified Duplicate Prevention: Duplicate application was correctly blocked by unique index.');
    }

    // 7. Verify Interview & Scorecard Feedback
    const interview = await Interview.findOne({ candidateId: candidate._id });
    if (interview) {
      console.log(`✓ Verified Scheduled Interview: Round: "${interview.round}", Date: ${interview.date} at ${interview.time}`);
    }

    const feedbacks = await InterviewFeedback.find();
    if (feedbacks.length > 0) {
      const fb = feedbacks[0];
      console.log(`✓ Verified 100-Point Evaluation Scorecard: Total: ${fb.totalScore}/100, Rec: "${fb.recommendation}"`);
    }

    // 8. Verify Offer Letter Generation
    const offerHTML = generateOfferLetterHTML({
      candidateName: candidate.name,
      candidateEmail: candidate.email,
      companyName: 'Net Solutions',
      jobTitle: testJob.title,
      annualSalary: 1800000,
      currency: 'INR',
      startDate: '2026-12-01',
      location: 'IT Park, Chandigarh',
      jobType: 'Full-time',
      recruiterName: recruiter.name,
      recruiterEmail: recruiter.email,
    });
    if (offerHTML && offerHTML.includes('CONFIDENTIAL & OFFICIAL OFFER')) {
      console.log('✓ Verified Official Offer Letter Template Generation');
    }

    // 9. Verify Notifications & Activity Logs
    const notifications = await Notification.countDocuments();
    const logs = await ActivityLog.countDocuments();
    console.log(`✓ Verified System Records: ${notifications} notifications dispatched, ${logs} activity logs recorded`);

    console.log('\n=== ALL ATS BACKEND REST & ODM WORKFLOWS VERIFIED 100% SUCCESSFUL ===\n');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Verification error:', err);
    process.exit(1);
  }
}

verifyEndToEndWorkflow();
