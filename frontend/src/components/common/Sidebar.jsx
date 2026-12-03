import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  LayoutDashboard,
  User,
  Briefcase,
  Calendar,
  Users,
  Building2,
  FileText,
  BarChart3,
  ShieldCheck,
  ClipboardList,
  Sparkles,
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useSelector((state) => state.auth);

  if (!user) return null;

  const candidateLinks = [
    { to: '/candidate', icon: LayoutDashboard, label: 'Overview', end: true },
    { to: '/candidate/profile', icon: User, label: 'Profile & Resume' },
    { to: '/candidate/applications', icon: ClipboardList, label: 'My Applications' },
    { to: '/candidate/interviews', icon: Calendar, label: 'Interviews' },
  ];

  const recruiterLinks = [
    { to: '/recruiter', icon: LayoutDashboard, label: 'Hiring Overview', end: true },
    { to: '/recruiter/jobs', icon: Briefcase, label: 'Manage Jobs' },
    { to: '/recruiter/analytics', icon: BarChart3, label: 'Hiring Funnel' },
    { to: '/recruiter/interviews', icon: Calendar, label: 'Interview Calendar' },
    { to: '/recruiter/company', icon: Building2, label: 'Company Profile' },
  ];

  const adminLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Platform Analytics', end: true },
    { to: '/admin/users', icon: Users, label: 'User Directory' },
    { to: '/admin/companies', icon: Building2, label: 'Verify Companies' },
    { to: '/admin/jobs', icon: Briefcase, label: 'Job Moderation' },
    { to: '/admin/logs', icon: FileText, label: 'Activity Logs' },
  ];

  const links =
    user.role === 'admin'
      ? adminLinks
      : user.role === 'recruiter'
      ? recruiterLinks
      : candidateLinks;

  const roleTitle =
    user.role === 'admin'
      ? 'Admin Console'
      : user.role === 'recruiter'
      ? 'Recruiter Workspace'
      : 'Candidate Portal';

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 shrink-0 hidden md:block">
      <div className="mb-6 px-3">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
          {roleTitle}
        </span>
        <h2 className="text-sm font-bold text-slate-800 truncate mt-0.5">{user.name}</h2>
      </div>

      <nav className="space-y-1.5">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#20a7db] text-white shadow-sm shadow-[#20a7db]/20'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-8 pt-6 border-t border-slate-100 px-3">
        <div className="bg-[#cfecf7]/40 rounded-2xl p-4 border border-[#a0d9ef] text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[#1c96c5] mb-1">
            <Sparkles className="w-4 h-4 text-[#20a7db]" />
            <span>HireSphere India</span>
          </div>
          <p className="text-slate-600 leading-relaxed text-[11px]">
            Connecting ambitious talent with leading tech companies across Chandigarh, Noida, Bangalore and beyond.
          </p>
        </div>
      </div>
    </aside>
  );
}
