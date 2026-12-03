import React from 'react';
import { Briefcase, MapPin, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#20a7db] flex items-center justify-center text-white font-bold">
                <Briefcase className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg text-white">
                Hire<span className="text-[#62c1e5]">Sphere</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Find the right job. Build your future. Connecting talented professionals with verified employers across Chandigarh, Mohali, Noida, Gurugram, Bangalore, and all major Indian cities.
            </p>
            <div className="space-y-1 text-xs text-slate-400 pt-1">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#62c1e5]" />
                <span>+91 78070 20518 (Support)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#62c1e5]" />
                <span>contact@hiresphere.in</span>
              </div>
            </div>
          </div>
          {/* Candidates */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">For Job Seekers</h4>
            <ul className="space-y-2 text-xs">
              <li>Search All Jobs</li>
              <li>Jobs in Chandigarh & Mohali</li>
              <li>Jobs in Noida & Gurugram</li>
              <li>Jobs in Bangalore & Hyderabad</li>
              <li>Create Professional Profile</li>
            </ul>
          </div>

          {/* Recruiters */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">For Employers</h4>
            <ul className="space-y-2 text-xs">
              <li>Post a Job Opening</li>
              <li>Recruitment Workspace</li>
              <li>Hiring Funnel & Pipeline</li>
              <li>Register Your Company</li>
            </ul>
          </div>

          {/* Major Tech Hubs */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">
              Popular Locations
            </h4>

            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
              {['Chandigarh', 'Mohali', 'Pune', 'Bangalore', 'Noida'].map((loc) => (
                <li key={loc} className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#62c1e5]" />
                  <span>{loc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} HireSphere Technologies. All rights reserved across India.</p>
          <div className="flex items-center gap-4 text-slate-500">
            <span>Verified Employers</span>
            <span>•</span>
            <span>Direct Hiring</span>
            <span>•</span>
            <span>Data Privacy Protected</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
