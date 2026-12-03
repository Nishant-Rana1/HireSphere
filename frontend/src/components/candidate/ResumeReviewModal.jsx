import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  User,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Award,
  Link as LinkIcon,
  Trophy,
} from 'lucide-react';
import Modal from '../common/Modal';

const normalizeDateInput = (val) => {
  if (!val) return '';
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
    return val.slice(0, 10);
  }
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

export default function ResumeReviewModal({ isOpen, onClose, parsedData, onConfirmMerge }) {
  const [draft, setDraft] = useState(null);
  const [newSkill, setNewSkill] = useState('');
  const [newAchievement, setNewAchievement] = useState('');
  const [newAward, setNewAward] = useState('');

  useEffect(() => {
    if (parsedData) {
      setDraft({
        name: parsedData.name || '',
        email: parsedData.email || '',
        headline: parsedData.headline || '',
        phone: parsedData.phone || '',
        location: parsedData.location || '',
        totalExperienceYears: parsedData.totalExperienceYears ?? 0,
        bio: parsedData.bio || '',
        skills: Array.isArray(parsedData.skills) ? [...parsedData.skills] : [],
        experience: Array.isArray(parsedData.experience)
          ? parsedData.experience.map((e) => ({
              title: e.title || '',
              company: e.company || '',
              location: e.location || '',
              employmentType: e.employmentType || '',
              startDate: normalizeDateInput(e.startDate),
              endDate: normalizeDateInput(e.endDate),
              current: Boolean(e.current),
              description: e.description || '',
            }))
          : [],
        education: Array.isArray(parsedData.education)
          ? parsedData.education.map((edu) => ({
              institution: edu.institution || '',
              degree: edu.degree || '',
              fieldOfStudy: edu.fieldOfStudy || '',
              grade: edu.grade || '',
              location: edu.location || '',
              startYear: edu.startYear || '',
              endYear: edu.endYear || '',
            }))
          : [],
        projects: Array.isArray(parsedData.projects)
          ? parsedData.projects.map((p) => ({
              title: p.title || '',
              description: p.description || '',
              technologies: Array.isArray(p.technologies) ? [...p.technologies] : [],
              link: p.link || '',
            }))
          : [],
        certifications: Array.isArray(parsedData.certifications)
          ? parsedData.certifications.map((c) => ({
              name: c.name || '',
              issuingOrg: c.issuingOrg || '',
              issueDate: normalizeDateInput(c.issueDate),
              expirationDate: normalizeDateInput(c.expirationDate),
              credentialId: c.credentialId || '',
              credentialUrl: c.credentialUrl || '',
            }))
          : [],
        profileLinks: {
          linkedin: parsedData.profileLinks?.linkedin || '',
          github: parsedData.profileLinks?.github || '',
          portfolio: parsedData.profileLinks?.portfolio || '',
        },
        achievements: Array.isArray(parsedData.achievements) ? [...parsedData.achievements] : [],
        awards: Array.isArray(parsedData.awards) ? [...parsedData.awards] : [],
      });
    }
  }, [parsedData]);

  if (!isOpen || !draft) return null;

  const handleAddSkill = () => {
    const val = newSkill.trim();
    if (!val) return;
    if (!draft.skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setDraft((prev) => ({ ...prev, skills: [...prev.skills, val] }));
    }
    setNewSkill('');
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    onConfirmMerge(draft);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Review Extracted Resume Details"
      maxWidth="max-w-4xl"
    >
      <form onSubmit={handleConfirm} className="space-y-6 text-xs">
        <div className="p-3.5 rounded-xl bg-[#cfecf7]/40 border border-[#a0d9ef] text-[#16546e] flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-[#20a7db] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Review and edit extracted data before applying</p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Existing profile data will be preserved—empty extracted fields will never overwrite your saved details.
            </p>
          </div>
        </div>

        {/* 1. Personal Information */}
        <section className="space-y-3 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
            <User className="w-4 h-4 text-[#20a7db]" />
            <span>Personal Information</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 text-[11px]">Full Name</label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 text-[11px]">Phone</label>
              <input
                type="text"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 text-[11px]">Location</label>
              <input
                type="text"
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 text-[11px]">Total Experience (Years)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={draft.totalExperienceYears}
                onChange={(e) => setDraft({ ...draft, totalExperienceYears: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-slate-600 text-[11px]">Headline</label>
              <input
                type="text"
                value={draft.headline}
                onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-slate-600 text-[11px]">Professional Summary</label>
              <textarea
                rows={2}
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                className="w-full p-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
              />
            </div>
          </div>
        </section>

        {/* 2. Skills */}
        <section className="space-y-3 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
            <Sparkles className="w-4 h-4 text-[#20a7db]" />
            <span>Skills ({draft.skills.length})</span>
          </h4>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add skill..."
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#20a7db]"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-3 py-1.5 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {draft.skills.length === 0 ? (
              <span className="text-slate-400 italic">No skills detected</span>
            ) : (
              draft.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 bg-white text-[#1c96c5] font-semibold px-2.5 py-1 rounded-lg border border-[#a0d9ef]"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        skills: prev.skills.filter((_, i) => i !== idx),
                      }))
                    }
                    className="hover:text-rose-600 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
        </section>

        {/* 3. Work Experience */}
        <section className="space-y-3 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
              <Briefcase className="w-4 h-4 text-[#20a7db]" />
              <span>Work Experience ({draft.experience.length})</span>
            </h4>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  experience: [
                    ...prev.experience,
                    { title: '', company: '', location: '', employmentType: 'Full-time', startDate: '', endDate: '', current: false, description: '' },
                  ],
                }))
              }
              className="text-[#20a7db] font-bold flex items-center gap-1 hover:text-[#1c96c5]"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {draft.experience.length === 0 ? (
            <p className="text-slate-400 italic">No work experience entries detected.</p>
          ) : (
            <div className="space-y-3">
              {draft.experience.map((exp, idx) => (
                <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#1c96c5]">Experience #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          experience: prev.experience.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Job Title"
                      value={exp.title}
                      onChange={(e) => {
                        const updated = [...draft.experience];
                        updated[idx].title = e.target.value;
                        setDraft({ ...draft, experience: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Company Name"
                      value={exp.company}
                      onChange={(e) => {
                        const updated = [...draft.experience];
                        updated[idx].company = e.target.value;
                        setDraft({ ...draft, experience: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <select
                      value={exp.employmentType}
                      onChange={(e) => {
                        const updated = [...draft.experience];
                        updated[idx].employmentType = e.target.value;
                        setDraft({ ...draft, experience: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="">Employment Type</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Internship">Internship</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Location"
                      value={exp.location}
                      onChange={(e) => {
                        const updated = [...draft.experience];
                        updated[idx].location = e.target.value;
                        setDraft({ ...draft, experience: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-500">Start Date</label>
                      <input
                        type="date"
                        value={exp.startDate}
                        onChange={(e) => {
                          const updated = [...draft.experience];
                          updated[idx].startDate = e.target.value;
                          setDraft({ ...draft, experience: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-semibold text-slate-500">End Date</label>
                        <label className="flex items-center gap-1 text-[10px] font-semibold text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={exp.current}
                            onChange={(e) => {
                              const updated = [...draft.experience];
                              updated[idx].current = e.target.checked;
                              if (e.target.checked) updated[idx].endDate = '';
                              setDraft({ ...draft, experience: updated });
                            }}
                          />
                          Current
                        </label>
                      </div>
                      <input
                        type="date"
                        disabled={exp.current}
                        value={exp.current ? '' : exp.endDate}
                        onChange={(e) => {
                          const updated = [...draft.experience];
                          updated[idx].endDate = e.target.value;
                          setDraft({ ...draft, experience: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg disabled:bg-slate-100"
                      />
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Description / Responsibilities / Achievements"
                    value={exp.description}
                    onChange={(e) => {
                      const updated = [...draft.experience];
                      updated[idx].description = e.target.value;
                      setDraft({ ...draft, experience: updated });
                    }}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Education */}
        <section className="space-y-3 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
              <GraduationCap className="w-4 h-4 text-[#20a7db]" />
              <span>Education ({draft.education.length})</span>
            </h4>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  education: [
                    ...prev.education,
                    { institution: '', degree: '', fieldOfStudy: '', grade: '', location: '', startYear: '', endYear: '' },
                  ],
                }))
              }
              className="text-[#20a7db] font-bold flex items-center gap-1 hover:text-[#1c96c5]"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {draft.education.length === 0 ? (
            <p className="text-slate-400 italic">No education entries detected.</p>
          ) : (
            <div className="space-y-3">
              {draft.education.map((edu, idx) => (
                <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#1c96c5]">Qualification #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          education: prev.education.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Institution / University"
                      value={edu.institution}
                      onChange={(e) => {
                        const updated = [...draft.education];
                        updated[idx].institution = e.target.value;
                        setDraft({ ...draft, education: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Degree (e.g. B.Tech)"
                      value={edu.degree}
                      onChange={(e) => {
                        const updated = [...draft.education];
                        updated[idx].degree = e.target.value;
                        setDraft({ ...draft, education: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Field of Study / Specialization"
                      value={edu.fieldOfStudy}
                      onChange={(e) => {
                        const updated = [...draft.education];
                        updated[idx].fieldOfStudy = e.target.value;
                        setDraft({ ...draft, education: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Score / CGPA / Percentage"
                      value={edu.grade}
                      onChange={(e) => {
                        const updated = [...draft.education];
                        updated[idx].grade = e.target.value;
                        setDraft({ ...draft, education: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Location"
                      value={edu.location}
                      onChange={(e) => {
                        const updated = [...draft.education];
                        updated[idx].location = e.target.value;
                        setDraft({ ...draft, education: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Start Year"
                        value={edu.startYear || ''}
                        onChange={(e) => {
                          const updated = [...draft.education];
                          updated[idx].startYear = e.target.value;
                          setDraft({ ...draft, education: updated });
                        }}
                        className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                      />
                      <input
                        type="number"
                        placeholder="End Year"
                        value={edu.endYear || ''}
                        onChange={(e) => {
                          const updated = [...draft.education];
                          updated[idx].endYear = e.target.value;
                          setDraft({ ...draft, education: updated });
                        }}
                        className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5. Projects */}
        <section className="space-y-3 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
              <FolderGit2 className="w-4 h-4 text-[#20a7db]" />
              <span>Projects ({draft.projects.length})</span>
            </h4>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  projects: [...prev.projects, { title: '', description: '', technologies: [], link: '' }],
                }))
              }
              className="text-[#20a7db] font-bold flex items-center gap-1 hover:text-[#1c96c5]"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {draft.projects.length === 0 ? (
            <p className="text-slate-400 italic">No projects detected.</p>
          ) : (
            <div className="space-y-3">
              {draft.projects.map((proj, idx) => (
                <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#1c96c5]">Project #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          projects: prev.projects.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Project Title"
                      value={proj.title}
                      onChange={(e) => {
                        const updated = [...draft.projects];
                        updated[idx].title = e.target.value;
                        setDraft({ ...draft, projects: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Project URL / GitHub Link"
                      value={proj.link}
                      onChange={(e) => {
                        const updated = [...draft.projects];
                        updated[idx].link = e.target.value;
                        setDraft({ ...draft, projects: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Technologies (comma-separated)"
                      value={(proj.technologies || []).join(', ')}
                      onChange={(e) => {
                        const updated = [...draft.projects];
                        updated[idx].technologies = e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean);
                        setDraft({ ...draft, projects: updated });
                      }}
                      className="sm:col-span-2 px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Project Description"
                    value={proj.description}
                    onChange={(e) => {
                      const updated = [...draft.projects];
                      updated[idx].description = e.target.value;
                      setDraft({ ...draft, projects: updated });
                    }}
                    className="w-full p-2 border border-slate-200 rounded-lg"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 6. Certifications */}
        <section className="space-y-3 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
              <Award className="w-4 h-4 text-[#20a7db]" />
              <span>Certifications ({draft.certifications.length})</span>
            </h4>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  certifications: [
                    ...prev.certifications,
                    { name: '', issuingOrg: '', issueDate: '', expirationDate: '', credentialId: '', credentialUrl: '' },
                  ],
                }))
              }
              className="text-[#20a7db] font-bold flex items-center gap-1 hover:text-[#1c96c5]"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {draft.certifications.length === 0 ? (
            <p className="text-slate-400 italic">No certifications detected.</p>
          ) : (
            <div className="space-y-3">
              {draft.certifications.map((cert, idx) => (
                <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#1c96c5]">Certification #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          certifications: prev.certifications.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Certification Name"
                      value={cert.name}
                      onChange={(e) => {
                        const updated = [...draft.certifications];
                        updated[idx].name = e.target.value;
                        setDraft({ ...draft, certifications: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Issuing Organization"
                      value={cert.issuingOrg}
                      onChange={(e) => {
                        const updated = [...draft.certifications];
                        updated[idx].issuingOrg = e.target.value;
                        setDraft({ ...draft, certifications: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-500">Issue Date</label>
                      <input
                        type="date"
                        value={cert.issueDate}
                        onChange={(e) => {
                          const updated = [...draft.certifications];
                          updated[idx].issueDate = e.target.value;
                          setDraft({ ...draft, certifications: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-500">Expiration Date</label>
                      <input
                        type="date"
                        value={cert.expirationDate}
                        onChange={(e) => {
                          const updated = [...draft.certifications];
                          updated[idx].expirationDate = e.target.value;
                          setDraft({ ...draft, certifications: updated });
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Credential ID"
                      value={cert.credentialId}
                      onChange={(e) => {
                        const updated = [...draft.certifications];
                        updated[idx].credentialId = e.target.value;
                        setDraft({ ...draft, certifications: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Credential URL"
                      value={cert.credentialUrl}
                      onChange={(e) => {
                        const updated = [...draft.certifications];
                        updated[idx].credentialUrl = e.target.value;
                        setDraft({ ...draft, certifications: updated });
                      }}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 7. Links & Achievements / Awards */}
        <section className="space-y-4 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
            <LinkIcon className="w-4 h-4 text-[#20a7db]" />
            <span>Professional Links, Achievements & Awards</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              placeholder="LinkedIn URL"
              value={draft.profileLinks.linkedin}
              onChange={(e) =>
                setDraft({ ...draft, profileLinks: { ...draft.profileLinks, linkedin: e.target.value } })
              }
              className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="GitHub URL"
              value={draft.profileLinks.github}
              onChange={(e) =>
                setDraft({ ...draft, profileLinks: { ...draft.profileLinks, github: e.target.value } })
              }
              className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="Portfolio URL"
              value={draft.profileLinks.portfolio}
              onChange={(e) =>
                setDraft({ ...draft, profileLinks: { ...draft.profileLinks, portfolio: e.target.value } })
              }
              className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          {/* Achievements */}
          <div className="space-y-2">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-[#20a7db]" />
              Achievements ({draft.achievements.length})
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add achievement..."
                value={newAchievement}
                onChange={(e) => setNewAchievement(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newAchievement.trim()) {
                      setDraft((prev) => ({ ...prev, achievements: [...prev.achievements, newAchievement.trim()] }));
                      setNewAchievement('');
                    }
                  }
                }}
                className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (newAchievement.trim()) {
                    setDraft((prev) => ({ ...prev, achievements: [...prev.achievements, newAchievement.trim()] }));
                    setNewAchievement('');
                  }
                }}
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg"
              >
                Add
              </button>
            </div>
            {draft.achievements.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const updated = [...draft.achievements];
                    updated[idx] = e.target.value;
                    setDraft({ ...draft, achievements: updated });
                  }}
                  className="flex-1 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, achievements: prev.achievements.filter((_, i) => i !== idx) }))
                  }
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Awards */}
          <div className="space-y-2">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-[#20a7db]" />
              Awards ({draft.awards.length})
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add award..."
                value={newAward}
                onChange={(e) => setNewAward(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newAward.trim()) {
                      setDraft((prev) => ({ ...prev, awards: [...prev.awards, newAward.trim()] }));
                      setNewAward('');
                    }
                  }
                }}
                className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (newAward.trim()) {
                    setDraft((prev) => ({ ...prev, awards: [...prev.awards, newAward.trim()] }));
                    setNewAward('');
                  }
                }}
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg"
              >
                Add
              </button>
            </div>
            {draft.awards.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const updated = [...draft.awards];
                    updated[idx] = e.target.value;
                    setDraft({ ...draft, awards: updated });
                  }}
                  className="flex-1 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, awards: prev.awards.filter((_, i) => i !== idx) }))
                  }
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Modal Footer */}
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-[#20a7db] hover:bg-[#1c96c5] text-white font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirm & Merge into Profile</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
