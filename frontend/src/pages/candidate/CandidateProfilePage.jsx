
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  Briefcase,
  GraduationCap,
  Sparkles,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileText,
  ExternalLink,
  Save,
  Award,
  FolderGit2,
  Trophy,
} from 'lucide-react';
import API, { BACKEND_URL } from '../../services/api';
import { setCandidateProfile, updateUserFields } from '../../redux/slices/authSlice';
import ResumeReviewModal from '../../components/candidate/ResumeReviewModal';

const formatDateForInput = (val) => {
  if (!val) return '';
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) return val.slice(0, 10);
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
};

const mergeUniqueStrings = (existing = [], incoming = []) => {
  const seen = new Set(existing.map((s) => String(s).trim().toLowerCase()));
  const result = [...existing];
  for (const item of incoming) {
    const clean = String(item || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
};

const mergeRecordsByKey = (existing = [], incoming = [], getKey) => {
  const seen = new Set(existing.map((item) => getKey(item).toLowerCase()).filter(Boolean));
  const result = [...existing];
  for (const item of incoming) {
    const key = getKey(item).toLowerCase();
    if (!key) continue;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
};

export default function CandidateProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: user?.name || '',
    headline: '',
    bio: '',
    phone: '',
    location: '',
    totalExperienceYears: 0,
    skills: [],
    education: [],
    experience: [],
    certifications: [],
    projects: [],
    achievements: [],
    awards: [],
    profileLinks: { linkedin: '', github: '', portfolio: '' },
    completionPercentage: 20,
    resumeUrl: '',
    resumeOriginalName: '',
  });

  const [skillInput, setSkillInput] = useState('');
  const [achievementInput, setAchievementInput] = useState('');
  const [awardInput, setAwardInput] = useState('');
  const [resumeUploading, setResumeUploading] = useState(false);
  const [parsedResumeData, setParsedResumeData] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get('/candidate/profile');
        if (res.data.profile) {
          const p = res.data.profile;
          setFormData({
            name: p.userId?.name || user?.name || '',
            headline: p.headline || '',
            bio: p.bio || '',
            phone: p.phone || p.userId?.phone || '',
            location: p.location || '',
            totalExperienceYears: p.totalExperienceYears ?? 0,
            skills: p.skills || [],
            education: (p.education || []).map((edu) => ({
              degree: edu.degree || '',
              institution: edu.institution || '',
              fieldOfStudy: edu.fieldOfStudy || '',
              location: edu.location || '',
              startYear: edu.startYear || '',
              endYear: edu.endYear || '',
              grade: edu.grade || '',
            })),
            experience: (p.experience || []).map((exp) => ({
              title: exp.title || '',
              company: exp.company || '',
              location: exp.location || '',
              employmentType: exp.employmentType || '',
              startDate: formatDateForInput(exp.startDate),
              endDate: formatDateForInput(exp.endDate),
              current: Boolean(exp.current),
              description: exp.description || '',
            })),
            certifications: (p.certifications || []).map((cert) => ({
              name: cert.name || '',
              issuingOrg: cert.issuingOrg || '',
              issueDate: formatDateForInput(cert.issueDate),
              expirationDate: formatDateForInput(cert.expirationDate),
              credentialId: cert.credentialId || '',
              credentialUrl: cert.credentialUrl || '',
            })),
            projects: (p.projects || []).map((proj) => ({
              title: proj.title || '',
              description: proj.description || '',
              link: proj.link || '',
              technologies: proj.technologies || [],
            })),
            achievements: p.achievements || [],
            awards: p.awards || [],
            profileLinks: {
              linkedin: p.profileLinks?.linkedin || '',
              github: p.profileLinks?.github || '',
              portfolio: p.profileLinks?.portfolio || '',
            },
            completionPercentage: p.completionPercentage || 20,
            resumeUrl: p.resumeUrl || '',
            resumeOriginalName: p.resumeOriginalName || '',
          });
          dispatch(setCandidateProfile(p));
        }
      } catch (err) {
        console.error('Failed to fetch profile', err);
      }
    };
    fetchProfile();
  }, [dispatch]);

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await API.put('/candidate/profile', formData);
      setFormData((prev) => ({
        ...prev,
        completionPercentage: res.data.profile.completionPercentage,
      }));
      dispatch(setCandidateProfile(res.data.profile));
      dispatch(
        updateUserFields({
          name: formData.name,
          phone: formData.phone,
        })
      );
      setSuccessMsg('Profile saved successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  // Add / Remove Skill
  const handleAddSkill = (e) => {
    e.preventDefault();
    const val = skillInput.trim();
    if (!val) return;
    if (!formData.skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, val],
      }));
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  // Resume Upload & Parser
  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setResumeUploading(true);
      setErrorMsg('');
      const uploadData = new FormData();
      uploadData.append('resume', file);

      const res = await API.post('/candidate/resume', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setFormData((prev) => ({
        ...prev,
        resumeUrl: res.data.resumeUrl,
        resumeOriginalName: res.data.resumeOriginalName,
        completionPercentage: res.data.profile.completionPercentage,
      }));
      dispatch(setCandidateProfile(res.data.profile));

      if (res.data.parsedData) {
        setParsedResumeData(res.data.parsedData);
        setIsReviewModalOpen(true);
      }
      setSuccessMsg('Resume uploaded & parsed! Review extracted details in the modal.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to upload resume.');
    } finally {
      setResumeUploading(false);
      e.target.value = '';
    }
  };

  // Non-destructive merge from Review Modal into Candidate Profile form
  const handleConfirmResumeMerge = (reviewed) => {
    setFormData((prev) => {
      const pickNonEmpty = (incoming, existing) =>
        incoming && String(incoming).trim() ? String(incoming).trim() : existing;

      const parsedExpYears = parseFloat(reviewed.totalExperienceYears);
      const nextExpYears =
        Number.isFinite(parsedExpYears) && parsedExpYears > 0
          ? parsedExpYears
          : prev.totalExperienceYears;

      return {
        ...prev,
        name: pickNonEmpty(reviewed.name, prev.name),
        headline: pickNonEmpty(reviewed.headline, prev.headline),
        phone: pickNonEmpty(reviewed.phone, prev.phone),
        location: pickNonEmpty(reviewed.location, prev.location),
        totalExperienceYears: nextExpYears,
        bio: pickNonEmpty(reviewed.bio, prev.bio),
        skills: mergeUniqueStrings(prev.skills, reviewed.skills || []),
        achievements: mergeUniqueStrings(prev.achievements, reviewed.achievements || []),
        awards: mergeUniqueStrings(prev.awards, reviewed.awards || []),
        profileLinks: {
          linkedin: pickNonEmpty(reviewed.profileLinks?.linkedin, prev.profileLinks?.linkedin),
          github: pickNonEmpty(reviewed.profileLinks?.github, prev.profileLinks?.github),
          portfolio: pickNonEmpty(reviewed.profileLinks?.portfolio, prev.profileLinks?.portfolio),
        },
        experience: mergeRecordsByKey(
          prev.experience,
          (reviewed.experience || []).filter((e) => e.title?.trim() || e.company?.trim()),
          (e) => `${(e.title || '').trim()}|${(e.company || '').trim()}`
        ),
        education: mergeRecordsByKey(
          prev.education,
          (reviewed.education || []).filter((e) => e.degree?.trim() || e.institution?.trim()),
          (e) => `${(e.degree || '').trim()}|${(e.institution || '').trim()}`
        ),
        projects: mergeRecordsByKey(
          prev.projects,
          (reviewed.projects || []).filter((p) => p.title?.trim()),
          (p) => `${(p.title || '').trim()}`
        ),
        certifications: mergeRecordsByKey(
          prev.certifications,
          (reviewed.certifications || []).filter((c) => c.name?.trim() || c.issuingOrg?.trim()),
          (c) => `${(c.name || '').trim()}|${(c.issuingOrg || '').trim()}`
        ),
      };
    });

    setIsReviewModalOpen(false);
    setSuccessMsg('Extracted resume details merged into your profile! Click "Save Profile" to store changes.');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  // Add / Remove Education
  const handleAddEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { degree: '', institution: '', fieldOfStudy: '', location: '', startYear: '', endYear: '', grade: '' },
      ],
    }));
  };

  const handleRemoveEducation = (index) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  // Add / Remove Experience
  const handleAddExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { title: '', company: '', location: '', employmentType: 'Full-time', startDate: '', endDate: '', current: false, description: '' },
      ],
    }));
  };

  const handleRemoveExperience = (index) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  // Add / Remove Projects
  const handleAddProject = () => {
    setFormData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { title: '', description: '', link: '', technologies: [] },
      ],
    }));
  };

  const handleRemoveProject = (index) => {
    setFormData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  };

  // Add / Remove Certifications
  const handleAddCertification = () => {
    setFormData((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        { name: '', issuingOrg: '', issueDate: '', expirationDate: '', credentialId: '', credentialUrl: '' },
      ],
    }));
  };

  const handleRemoveCertification = (index) => {
    setFormData((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header with Completion Badge & Save Button */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Candidate Profile & Resume</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your professional background, skills, and resume for Indian hiring teams.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#cfecf7]/50 border border-[#a0d9ef] rounded-xl text-xs font-bold text-[#1c96c5]">
            <Sparkles className="w-3.5 h-3.5 text-[#20a7db]" />
            <span>Completeness: {formData.completionPercentage}%</span>
          </div>

          <button
            onClick={handleSaveProfile}
            disabled={loading}
            className="px-5 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Save Profile</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2 text-xs font-bold">
        {[
          { id: 'basic', label: 'Basic Info & Links' },
          { id: 'skills', label: 'Tech Skills' },
          { id: 'resume', label: 'Resume & Auto-Fill' },
          { id: 'experience', label: 'Work Experience' },
          { id: 'education', label: 'Education History' },
          { id: 'projects', label: 'Projects' },
          { id: 'certifications', label: 'Certifications' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl transition ${
              activeTab === tab.id
                ? 'bg-[#20a7db] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Basic Info & Links */}
      {activeTab === 'basic' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <User className="w-4 h-4 text-[#20a7db]" />
            <span>Personal Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Ananya Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Total Experience (Years)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="e.g. 3.5"
                value={formData.totalExperienceYears}
                onChange={(e) => setFormData({ ...formData, totalExperienceYears: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Professional Headline</label>
              <input
                type="text"
                placeholder="e.g. Senior Full-Stack Engineer | React, Node.js & Cloud Architecture"
                value={formData.headline}
                onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Phone Number</label>
              <input
                type="text"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Location</label>
              <input
                type="text"
                placeholder="e.g. Chandigarh, Mohali, Bangalore, Noida"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Professional Summary / Bio</label>
              <textarea
                rows={3}
                placeholder="Write a brief overview of your background, core strengths, and domain expertise..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>
          </div>

          <h3 className="text-sm font-bold text-slate-900 pt-4 border-t border-slate-100">
            Professional Profile Links
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">LinkedIn URL</label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={formData.profileLinks?.linkedin || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    profileLinks: { ...formData.profileLinks, linkedin: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">GitHub URL</label>
              <input
                type="url"
                placeholder="https://github.com/username"
                value={formData.profileLinks?.github || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    profileLinks: { ...formData.profileLinks, github: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Portfolio Website</label>
              <input
                type="url"
                placeholder="https://yourname.dev"
                value={formData.profileLinks?.portfolio || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    profileLinks: { ...formData.profileLinks, portfolio: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
              />
            </div>
          </div>

          {/* Achievements & Awards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-100">
            {/* Achievements */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[#20a7db]" />
                <span>Achievements</span>
              </h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add an achievement..."
                  value={achievementInput}
                  onChange={(e) => setAchievementInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (achievementInput.trim()) {
                        setFormData((prev) => ({
                          ...prev,
                          achievements: [...prev.achievements, achievementInput.trim()],
                        }));
                        setAchievementInput('');
                      }
                    }
                  }}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (achievementInput.trim()) {
                      setFormData((prev) => ({
                        ...prev,
                        achievements: [...prev.achievements, achievementInput.trim()],
                      }));
                      setAchievementInput('');
                    }
                  }}
                  className="px-3 py-1.5 bg-[#cfecf7]/60 hover:bg-[#cfecf7] text-[#16546e] font-bold text-xs rounded-xl border border-[#a0d9ef]"
                >
                  Add
                </button>
              </div>
              {formData.achievements.length > 0 && (
                <ul className="space-y-1.5">
                  {formData.achievements.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-700"
                    >
                      <span className="truncate">{item}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            achievements: prev.achievements.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Awards */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#20a7db]" />
                <span>Awards & Honors</span>
              </h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add an award..."
                  value={awardInput}
                  onChange={(e) => setAwardInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (awardInput.trim()) {
                        setFormData((prev) => ({
                          ...prev,
                          awards: [...prev.awards, awardInput.trim()],
                        }));
                        setAwardInput('');
                      }
                    }
                  }}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (awardInput.trim()) {
                      setFormData((prev) => ({
                        ...prev,
                        awards: [...prev.awards, awardInput.trim()],
                      }));
                      setAwardInput('');
                    }
                  }}
                  className="px-3 py-1.5 bg-[#cfecf7]/60 hover:bg-[#cfecf7] text-[#16546e] font-bold text-xs rounded-xl border border-[#a0d9ef]"
                >
                  Add
                </button>
              </div>
              {formData.awards.length > 0 && (
                <ul className="space-y-1.5">
                  {formData.awards.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-700"
                    >
                      <span className="truncate">{item}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            awards: prev.awards.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Tech Skills */}
      {activeTab === 'skills' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Technical Skills</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              These skills are matched against job requirements to help recruiters discover your profile.
            </p>
          </div>

          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input
              type="text"
              placeholder="Add skill (e.g. React, Node.js, Docker, Python)..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#20a7db] focus:ring-1 focus:ring-[#20a7db]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add Skill</span>
            </button>
          </form>

          <div className="flex flex-wrap gap-2 pt-2">
            {formData.skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 bg-[#cfecf7]/60 text-[#1c96c5] font-semibold px-3 py-1 rounded-xl text-xs border border-[#a0d9ef]"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-rose-600 transition"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          {/* Quick Add Suggestions */}
          <div className="pt-4 border-t border-slate-100">
            <span className="text-[11px] font-bold uppercase text-slate-400 block mb-2">
              Popular Skills in Indian Tech:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {['React', 'Node.js', 'MongoDB', 'Express', 'TypeScript', 'Tailwind CSS', 'Docker', 'AWS', 'Next.js', 'Python', 'SQL'].map(
                (rec) => (
                  <button
                    key={rec}
                    type="button"
                    onClick={() => {
                      if (!formData.skills.some((s) => s.toLowerCase() === rec.toLowerCase())) {
                        setFormData((prev) => ({ ...prev, skills: [...prev.skills, rec] }));
                      }
                    }}
                    className="text-[11px] bg-slate-100 hover:bg-[#cfecf7] hover:text-[#1c96c5] text-slate-600 px-2 py-0.5 rounded-lg border border-slate-200/60 transition"
                  >
                    + {rec}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Resume Upload & Auto-Fill */}
      {activeTab === 'resume' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Resume Upload & Auto-Fill</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload your PDF resume to extract personal details, skills, work experience, education, projects, certifications, and links.
            </p>
          </div>

          {/* Current Resume Info */}
          {formData.resumeUrl ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#cfecf7] text-[#1c96c5] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">
                    {formData.resumeOriginalName || 'Resume Document'}
                  </h4>
                  <a
                    href={
                      formData.resumeUrl?.startsWith('http')
                        ? formData.resumeUrl
                        : `${BACKEND_URL}${formData.resumeUrl}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1 font-semibold"
                  >
                    <span>View / Download Resume</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                Active Resume
              </span>
            </div>
          ) : (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800">
              No resume attached yet. Upload a PDF below to complete your candidate profile.
            </div>
          )}

          {/* Upload Button */}
          <div className="border-2 border-dashed border-slate-200 hover:border-[#62c1e5] rounded-2xl p-6 text-center space-y-2 transition">
            <Upload className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="text-xs text-slate-600">
              <label className="font-bold text-[#20a7db] hover:text-[#1c96c5] hover:underline cursor-pointer">
                <span>Click to browse and upload</span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleResumeUpload}
                  className="hidden"
                />
              </label>{' '}
              <span>your PDF resume for instant auto-fill</span>
            </div>
            <p className="text-[11px] text-slate-400">PDF up to 5MB</p>
            {resumeUploading && (
              <div className="flex items-center justify-center gap-2 pt-2 text-xs text-[#20a7db] font-semibold">
                <div className="w-4 h-4 border-2 border-[#20a7db] border-t-transparent rounded-full animate-spin" />
                <span>Parsing complete PDF resume across all profile sections...</span>
              </div>
            )}
          </div>

          {/* Extracted Summary Card with Re-open Review Modal Button */}
          {parsedResumeData && (
            <div className="bg-[#cfecf7]/40 border border-[#a0d9ef] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#20a7db]" />
                  <h4 className="text-xs font-bold text-slate-900">
                    Resume Extracted Successfully
                  </h4>
                </div>
                <p className="text-[11px] text-slate-600">
                  Detected: {(parsedResumeData.skills || []).length} skills, {(parsedResumeData.experience || []).length} work experience(s), {(parsedResumeData.education || []).length} education record(s), {(parsedResumeData.projects || []).length} project(s), {(parsedResumeData.certifications || []).length} certification(s).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(true)}
                className="text-xs font-bold bg-[#20a7db] hover:bg-[#1c96c5] text-white px-4 py-2 rounded-xl shadow-sm transition shrink-0"
              >
                Review & Apply Extracted Details
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Work Experience */}
      {activeTab === 'experience' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-[#20a7db]" />
              <span>Work Experience</span>
            </h3>
            <button
              type="button"
              onClick={handleAddExperience}
              className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add Experience</span>
            </button>
          </div>

          {formData.experience.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No experience entries added yet.</p>
          ) : (
            <div className="space-y-4">
              {formData.experience.map((exp, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-[#1c96c5]">Position #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExperience(idx)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Job Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Senior Frontend Developer"
                        value={exp.title}
                        onChange={(e) => {
                          const updated = [...formData.experience];
                          updated[idx].title = e.target.value;
                          setFormData({ ...formData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Company Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Net Solutions, Mohali"
                        value={exp.company}
                        onChange={(e) => {
                          const updated = [...formData.experience];
                          updated[idx].company = e.target.value;
                          setFormData({ ...formData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Employment Type</label>
                      <select
                        value={exp.employmentType || ''}
                        onChange={(e) => {
                          const updated = [...formData.experience];
                          updated[idx].employmentType = e.target.value;
                          setFormData({ ...formData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      >
                        <option value="">Select Type</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Internship">Internship</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Location</label>
                      <input
                        type="text"
                        placeholder="e.g. Chandigarh / Remote"
                        value={exp.location || ''}
                        onChange={(e) => {
                          const updated = [...formData.experience];
                          updated[idx].location = e.target.value;
                          setFormData({ ...formData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Start Date</label>
                      <input
                        type="date"
                        value={exp.startDate || ''}
                        onChange={(e) => {
                          const updated = [...formData.experience];
                          updated[idx].startDate = e.target.value;
                          setFormData({ ...formData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-600">End Date</label>
                        <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(exp.current)}
                            onChange={(e) => {
                              const updated = [...formData.experience];
                              updated[idx].current = e.target.checked;
                              if (e.target.checked) updated[idx].endDate = '';
                              setFormData({ ...formData, experience: updated });
                            }}
                          />
                          Currently working here
                        </label>
                      </div>
                      <input
                        type="date"
                        disabled={Boolean(exp.current)}
                        value={exp.current ? '' : exp.endDate || ''}
                        onChange={(e) => {
                          const updated = [...formData.experience];
                          updated[idx].endDate = e.target.value;
                          setFormData({ ...formData, experience: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white disabled:bg-slate-100 focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Job Description / Responsibilities / Achievements</label>
                    <textarea
                      rows={3}
                      placeholder="Achievements, technologies used, responsibilities..."
                      value={exp.description}
                      onChange={(e) => {
                        const updated = [...formData.experience];
                        updated[idx].description = e.target.value;
                        setFormData({ ...formData, experience: updated });
                      }}
                      className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Education History */}
      {activeTab === 'education' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#20a7db]" />
              <span>Education History</span>
            </h3>
            <button
              type="button"
              onClick={handleAddEducation}
              className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add Education</span>
            </button>
          </div>

          {formData.education.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No education entries added yet.</p>
          ) : (
            <div className="space-y-4">
              {formData.education.map((edu, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-[#1c96c5]">Qualification #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveEducation(idx)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Institution / University</label>
                      <input
                        type="text"
                        placeholder="e.g. Punjab Engineering College (PEC)"
                        value={edu.institution}
                        onChange={(e) => {
                          const updated = [...formData.education];
                          updated[idx].institution = e.target.value;
                          setFormData({ ...formData, education: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Degree / Qualification</label>
                      <input
                        type="text"
                        placeholder="e.g. B.Tech / BCA / Class XII"
                        value={edu.degree}
                        onChange={(e) => {
                          const updated = [...formData.education];
                          updated[idx].degree = e.target.value;
                          setFormData({ ...formData, education: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Field of Study / Specialization</label>
                      <input
                        type="text"
                        placeholder="e.g. Computer Science & Engineering"
                        value={edu.fieldOfStudy || ''}
                        onChange={(e) => {
                          const updated = [...formData.education];
                          updated[idx].fieldOfStudy = e.target.value;
                          setFormData({ ...formData, education: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Score / CGPA / Percentage</label>
                      <input
                        type="text"
                        placeholder="e.g. 8.6 CGPA or 92%"
                        value={edu.grade || ''}
                        onChange={(e) => {
                          const updated = [...formData.education];
                          updated[idx].grade = e.target.value;
                          setFormData({ ...formData, education: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Location</label>
                      <input
                        type="text"
                        placeholder="e.g. Chandigarh"
                        value={edu.location || ''}
                        onChange={(e) => {
                          const updated = [...formData.education];
                          updated[idx].location = e.target.value;
                          setFormData({ ...formData, education: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600">Start Year</label>
                        <input
                          type="number"
                          placeholder="2019"
                          value={edu.startYear || ''}
                          onChange={(e) => {
                            const updated = [...formData.education];
                            updated[idx].startYear = e.target.value;
                            setFormData({ ...formData, education: updated });
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600">End / Grad Year</label>
                        <input
                          type="number"
                          placeholder="2023"
                          value={edu.endYear || ''}
                          onChange={(e) => {
                            const updated = [...formData.education];
                            updated[idx].endYear = e.target.value;
                            setFormData({ ...formData, education: updated });
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 6: Projects */}
      {activeTab === 'projects' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <FolderGit2 className="w-4 h-4 text-[#20a7db]" />
              <span>Projects</span>
            </h3>
            <button
              type="button"
              onClick={handleAddProject}
              className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add Project</span>
            </button>
          </div>

          {formData.projects.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No projects added yet.</p>
          ) : (
            <div className="space-y-4">
              {formData.projects.map((proj, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-[#1c96c5]">Project #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveProject(idx)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Project Name / Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Digital Payments Portal"
                        value={proj.title}
                        onChange={(e) => {
                          const updated = [...formData.projects];
                          updated[idx].title = e.target.value;
                          setFormData({ ...formData, projects: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Project URL / GitHub Link</label>
                      <input
                        type="url"
                        placeholder="https://github.com/username/project"
                        value={proj.link || ''}
                        onChange={(e) => {
                          const updated = [...formData.projects];
                          updated[idx].link = e.target.value;
                          setFormData({ ...formData, projects: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-[11px] font-semibold text-slate-600">Technologies Used (comma-separated)</label>
                      <input
                        type="text"
                        placeholder="React, Node.js, Express, MongoDB"
                        value={(proj.technologies || []).join(', ')}
                        onChange={(e) => {
                          const updated = [...formData.projects];
                          updated[idx].technologies = e.target.value
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean);
                          setFormData({ ...formData, projects: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Project Description</label>
                    <textarea
                      rows={2}
                      placeholder="Key features, architecture, and outcomes..."
                      value={proj.description}
                      onChange={(e) => {
                        const updated = [...formData.projects];
                        updated[idx].description = e.target.value;
                        setFormData({ ...formData, projects: updated });
                      }}
                      className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 7: Certifications */}
      {activeTab === 'certifications' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#20a7db]" />
              <span>Certifications</span>
            </h3>
            <button
              type="button"
              onClick={handleAddCertification}
              className="text-xs font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add Certification</span>
            </button>
          </div>

          {formData.certifications.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No certifications added yet.</p>
          ) : (
            <div className="space-y-4">
              {formData.certifications.map((cert, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-[#1c96c5]">Certification #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCertification(idx)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Certification Name</label>
                      <input
                        type="text"
                        placeholder="e.g. AWS Certified Cloud Practitioner"
                        value={cert.name}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].name = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Issuing Organization</label>
                      <input
                        type="text"
                        placeholder="e.g. Amazon Web Services"
                        value={cert.issuingOrg}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].issuingOrg = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Issue Date</label>
                      <input
                        type="date"
                        value={cert.issueDate || ''}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].issueDate = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Expiration Date (Optional)</label>
                      <input
                        type="date"
                        value={cert.expirationDate || ''}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].expirationDate = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Credential ID (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. AWS-CCP-994821"
                        value={cert.credentialId || ''}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].credentialId = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Credential URL (Optional)</label>
                      <input
                        type="url"
                        placeholder="https://aws.amazon.com/verification"
                        value={cert.credentialUrl || ''}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].credentialUrl = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Review Extracted Resume Details Modal */}
      <ResumeReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        parsedData={parsedResumeData}
        onConfirmMerge={handleConfirmResumeMerge}
      />
    </div>
  );
}
