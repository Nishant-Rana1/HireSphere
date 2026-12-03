import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Briefcase,
  Bell,
  User,
  LogOut,
  ChevronDown,
  Layers,
  Building2,
  MapPin,
} from 'lucide-react';
import { io } from 'socket.io-client';
import { logout } from '../../redux/slices/authSlice';
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  addLiveNotification,
} from '../../redux/slices/notificationSlice';

export default function Navbar() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { notifications, unreadCount } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const userMenuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotifications());
    }
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (!isAuthenticated || !userId) return undefined;

    const socket = io(import.meta.env.VITE_API_URL, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });

    socket.on('connect', () => {
      socket.emit('join_user_room', userId);
    });

    socket.on('new_notification', (notification) => {
      dispatch(addLiveNotification(notification));
    });

    return () => {
      socket.off('new_notification');
      socket.disconnect();
    };
  }, [isAuthenticated, user?._id, user?.id, dispatch]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'recruiter') return '/recruiter';
    return '/candidate';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={isAuthenticated ? getDashboardLink() : "/"} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#20a7db] flex items-center justify-center text-white shadow-sm shadow-[#20a7db]/30 group-hover:bg-[#1c96c5] transition">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900">
                Hire<span className="text-[#20a7db]">Sphere</span>
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-7">
            <Link
              to="/jobs"
              className="text-sm font-semibold text-slate-600 hover:text-[#20a7db] transition"
            >
              Explore Jobs
            </Link>
            {isAuthenticated && (
              <Link
                to={getDashboardLink()}
                //className="text-sm font-bold text-[#20a7db] hover:text-[#1c96c5] flex items-center gap-1.5"
                className="text-sm font-semibold text-slate-600 hover:text-[#20a7db] transition flex items-center gap-1.5"
              >
                <Layers className="w-4 h-4" />
                <span>
                  {user?.role === 'admin'
                    ? 'Admin Portal'
                    : user?.role === 'recruiter'
                      ? 'Recruiter Workspace'
                      : 'Candidate Dashboard'}
                </span>
              </Link>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Notifications Bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2 rounded-xl text-slate-600 hover:bg-[#cfecf7]/50 hover:text-[#20a7db] transition"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown */}
                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">Notifications</h4>
                          {unreadCount > 0 && (
                            <span className="bg-[#cfecf7] text-[#16546e] text-xs px-2 py-0.5 rounded-full font-semibold">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={() => dispatch(markAllNotificationsAsRead())}
                            className="text-xs text-[#20a7db] hover:text-[#1c96c5] font-semibold"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-slate-500">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n._id}
                              onClick={() => {
                                if (!n.isRead) dispatch(markNotificationAsRead(n._id));
                                if (n.link) {
                                  navigate(n.link);
                                  setShowNotifications(false);
                                }
                              }}
                              className={`p-3.5 text-xs hover:bg-[#f2fafe] transition cursor-pointer flex gap-3 ${!n.isRead ? 'bg-[#cfecf7]/30' : ''
                                }`}
                            >
                              <div
                                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.isRead ? 'bg-[#20a7db]' : 'bg-transparent'
                                  }`}
                              />
                              <div className="flex-1 space-y-0.5">
                                <p className="font-semibold text-slate-900">{n.title || n.message}</p>
                                {n.title && <p className="text-slate-600 text-[11px]">{n.message}</p>}
                                <span className="text-[10px] text-slate-400 block pt-0.5">
                                  {new Date(n.createdAt).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Menu */}
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition border border-slate-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#cfecf7]/70 text-[#16546e] border border-[#a0d9ef] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="hidden sm:block text-left text-xs">
                      <p className="font-bold text-slate-900 leading-tight">{user?.name}</p>
                      <span className="capitalize font-semibold text-[#20a7db] text-[10px]">
                        {user?.role}
                      </span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Dropdown */}
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-xl border border-slate-200 py-2 z-50">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="font-bold text-slate-900 text-sm">{user?.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#cfecf7] text-[#16546e]">
                          {user?.role} account
                        </span>
                      </div>

                      <div className="py-1">
                        <Link
                          to={getDashboardLink()}
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#f2fafe] hover:text-[#20a7db]"
                        >
                          <Layers className="w-4 h-4 text-[#20a7db]" />
                          <span>Go to Dashboard</span>
                        </Link>
                        {user?.role === 'candidate' && (
                          <Link
                            to="/candidate/profile"
                            onClick={() => setShowUserMenu(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#f2fafe] hover:text-[#20a7db]"
                          >
                            <User className="w-4 h-4 text-slate-400" />
                            <span>My Profile & Resume</span>
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 w-full px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-[#20a7db] transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold text-white bg-[#20a7db] hover:bg-[#1c96c5] rounded-xl shadow-sm transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
