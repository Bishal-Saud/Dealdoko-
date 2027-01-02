import React, { useState, useEffect } from "react";

import {
  Search,
  MapPin,
  Home,
  PlusCircle,
  User,
  Menu,
  X,
  LogOut,
  Settings,
  ChevronRight,
  ShieldCheck,
  ChevronRightIcon,
  UserCheckIcon,
  Store,
  MessageSquare,
  Users2,
  Sparkles,
} from "lucide-react";

import { supabase } from "../api/supabase.js";

import toast, { Toaster } from "react-hot-toast";

import { Link, useNavigate } from "react-router-dom";

import LiveChatModel from "../model/LiveChatModel.jsx";



function Header() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [loading, setLoading] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);

  // LIVE DATABASE PROFILE STATES

  const [isVerifiedSeller, setIsVerifiedSeller] = useState(false);

  const [userLocation, setUserLocation] = useState("Invalid Location");

  const [dbFullName, setDbFullName] = useState("");

  const [dbAvatarUrl, setDbAvatarUrl] = useState("");

  const [isChatOpen, setIsChatOpen] = useState(false);

  const [hasNewMessage, setHasNewMessage] = useState(false);

  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

const availableLocations = [
  "Mahendranagar (Bhimdatta Bazaar)",
  "Gaddachauki",
  "Suda",
  "Gobariya",
  "Bhasai",
  "Jhalari",
  "Brahmadev",
  "Bedkot (Daiji)",
  "Chandani",
  "Dodhara",
];

const filteredLocations = availableLocations.filter((loc) =>
  loc.toLowerCase().includes(searchQuery.toLowerCase())
);

  const fetchUserProfileData = async (userId) => {
    try {

      const { data, error } = await supabase
        .from("profiles")
        .select("is_verified_seller,location, location_name, full_name, avatar_url")
        .eq("id", userId);

      if (error) {
        console.error("Supabase Query Error:", error.message);
        return;
      }

      // 2. Safely check if data exists
      if (data && data.length > 0) {
        const profile = data[0];
        setIsVerifiedSeller(!!profile.is_verified_seller);
        setUserLocation(profile.location_name);
        setDbFullName(profile.full_name || "");
        setDbAvatarUrl(profile.avatar_url || "");
      }
    } catch (err) {
      console.error("Error fetching live profile metadata:", err.message);
    }
  };

  // Listen to Auth status changes

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;

      setCurrentUser(user);

      if (user) {
        (async () => {
          await supabase.from("profiles").upsert({
            id: user.id,
            full_name: user.user_metadata?.full_name,
            avatar_url: user.user_metadata?.avatar_url,
            email: user.email,
          });

          fetchUserProfileData(user.id);
        })();
      } else {
        setIsVerifiedSeller(false);
        setUserLocation("Invalid Location");
        setDbFullName("");
        setDbAvatarUrl("");
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  // REALTIME SUBSCRIPTION for messages (Fixed with functional state checks)

  useEffect(() => {
    if (!currentUser) {
      setHasNewMessage(false);
      return;
    }

    // console.log("Setting up Supabase Realtime for user:", currentUser.id);

    const chatSubscription = supabase
      .channel(`header-messages-${currentUser.id}`) // Unique channel per user instance
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages", // 1. FIXED: Matches your table list
        },
        (payload) => {
          console.log("Realtime payload arriving raw:", payload);

          if (!payload.new) return;


          const cleanSenderId = String(payload.new.sender_id).trim().toLowerCase();
          const cleanCurrentUserId = String(currentUser.id).trim().toLowerCase();


          if (cleanSenderId !== cleanCurrentUserId) {

            setIsChatOpen((currentlyOpen) => {
              if (!currentlyOpen) {
                console.log("Chat is closed! Lighting up red dot indicator.");
                setHasNewMessage(true);
              } else {
                console.log("Chat is already open, ignoring red dot indicator.");
              }
              return currentlyOpen;
            });
          }
        }
      )
      .subscribe((status) => {
        console.log("Supabase Subscription Status connection:", status);
      });

    return () => {

      supabase.removeChannel(chatSubscription);
    };
  }, [currentUser?.id]);
  const handleGoogleLogin = async () => {
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (error) throw error;
    } catch (error) {
      console.error("Auth Error:", error);
      toast.error(error.message || "Failed to initialize Google login.");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();

    setIsSidebarOpen(false);

    setIsChatOpen(false);

    toast.success("Logged out successfully.");
  };

  const handleMobileMenuClick = () => {
    if (currentUser) {
      setIsSidebarOpen(true);
    } else {
      setIsAuthOpen(true);

      toast.error("Please log in to view your account menu.");
    }
  };

  const handleOpenChat = () => {
    if (!currentUser) {
      setIsAuthOpen(true);

      toast.error("Please log in to check your direct messages.");

      return;
    }

    setIsChatOpen(true);

    setHasNewMessage(false);
  };

  const executeSearchRouting = () => {
    const rawInput = searchQuery.trim();
    if (!rawInput) return;

    const locationPrefixRegex = /^(loc|location_name):\s*(.*)/i;
    const match = rawInput.match(locationPrefixRegex);

    if (match) {
      const extractedLocation = match[2].trim();
      if (extractedLocation) {
        navigate(`/users?location=${encodeURIComponent(extractedLocation)}`);
      }
    } else {
      navigate(`/users?location=${encodeURIComponent(rawInput)}`);
    }
  };

  const handleLocationBadgeClick = () => {
    // 1. Check if location is missing or invalid
    if (userLocation === "Invalid Location" || !userLocation) {
      // 2. ONLY navigate to verify if the user is logged in
      if (currentUser) {
        navigate("/verify");
      } else {
        // If not logged in, trigger the login modal and notify them
        setIsAuthOpen(true);
        toast.error("Please log in to verify your location.");
      }
    } else {
      // 3. Navigate to users search if the location is valid
      navigate(`/users?location=${encodeURIComponent(userLocation)}`);
    }
  };

  const userFullName =
    dbFullName ||
    currentUser?.user_metadata?.full_name ||
    currentUser?.user_metadata?.name ||
    "Active User";

  const userAvatar =
    dbAvatarUrl ||
    currentUser?.user_metadata?.avatar_url ||
    "https://api.dicebear.com/7.x/bottts/svg?seed=fallback";




  return (
    <div>
      <Toaster />



      {/* HEADER / NAVIGATION */}

      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 px-4 py-3 md:py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <Link
                to="/"
                className="text-2xl font-black text-blue-600 tracking-tight"
              >
                Tol Path
              </Link>

              <div
                onClick={handleLocationBadgeClick}
                className="flex items-center gap-1 text-xs font-semibold text-gray-500 mt-0.5 cursor-pointer hover:text-blue-600 transition"
              >
                <MapPin
                  size={14}
                  className={
                    userLocation === "Invalid Location"
                      ? "text-gray-400"
                      : "text-blue-500"
                  }
                />

                <span
                  className={
                    userLocation === "Invalid Location"
                      ? "text-gray-400 italic"
                      : "text-gray-700 font-bold"
                  }
                >
                  {userLocation
                    ? (userLocation.length > 15 ? `${userLocation.substring(0, 15)}...` : userLocation)
                    : "Finding Location..."
                  }
                </span>

                <span className="text-[10px]">▼</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={handleMobileMenuClick}
                className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-full transition active:scale-95 relative"
              >
                <Menu size={22} />

                {hasNewMessage && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>
            </div>
          </div>

          {/* Managed Search Bar Input Block Paused */} 

          {/* <div className="relative flex-1 max-w-2xl mx-auto w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search size={18} />
            </span>

            <input
              type="text"
              placeholder="Search by location only (e.g. Kathmandu, Pokhara)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  executeSearchRouting();
                }
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition"
            />
          </div> */}
          <div className="relative flex-1 max-w-2xl mx-auto w-full">
  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
    <Search size={18} />
  </span>

  <input
    type="text"
    placeholder="Search available location (e.g. Mahendranagar, Dodhara)"
    value={searchQuery}
    onFocus={() => setShowLocationDropdown(true)}
    onBlur={() => setTimeout(() => setShowLocationDropdown(false), 150)}
    onChange={(e) => {
      setSearchQuery(e.target.value);
      setShowLocationDropdown(true);
    }}
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        setShowLocationDropdown(false);
        executeSearchRouting();
      }
    }}
    className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition"
  />

  {/* Available Locations Dropdown */}
  {showLocationDropdown && (
    <div className="absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto">
      <div className="px-3 py-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
        Available Locations
      </div>

      {filteredLocations.length > 0 ? (
        <ul className="py-1">
          {filteredLocations.map((location) => (
            <li key={location}>
              <button
                type="button"
                onMouseDown={() => {
                  setSearchQuery(location);
                  setShowLocationDropdown(false);
                  executeSearchRouting();
                }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
              >
                {location}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="px-4 py-3 text-sm text-gray-500 text-center">
          No available location found
        </div>
      )}
    </div>
  )}
</div>

          {/* Desktop Actions */}

          <div className="hidden md:flex items-center gap-6 font-medium text-sm text-gray-600">
            <Link
              to="/"
              className="text-blue-600 font-semibold flex items-center gap-1"
            >
              <Home size={18} /> Home
            </Link>
{/* chat system - paused? */}
            {/* <button
              onClick={handleOpenChat}
              className="text-gray-600 hover:text-blue-600 font-semibold flex items-center gap-1 transition cursor-pointer relative"
            >
              <div className="relative">
                <MessageSquare
                  size={18}
                  className="text-gray-500 hover:text-blue-500"
                />

                {hasNewMessage && (
                  <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </div>

              <span>Messages</span>
            </button> */}

            {/* Direct whatsApp  */}
            <a
  href="https://wa.me/9779805782305"
  target="_blank"
  rel="noopener noreferrer"
  className="text-gray-600 hover:text-green-600 font-semibold flex items-center gap-1 transition cursor-pointer relative group"
>
  <div className="relative">
    <MessageSquare
      size={18}
      className="text-gray-500 group-hover:text-green-500 transition-colors"
    />

    {hasNewMessage && (
      <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
    )}
  </div>

  <span>WhatsApp</span>
</a>

            {isVerifiedSeller && (
              <Link
                to="/seller-dashboard"
                className="text-gray-600 hover:text-amber-600 font-semibold flex items-center gap-1 transition"
              >
                <Store size={18} className="text-amber-500" /> Dashboard
              </Link>
            )}

            {currentUser ? (
              <div
                onClick={() => setIsSidebarOpen(true)}
                className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 py-1.5 px-3 rounded-full border border-gray-100 transition shadow-xs relative"
              >
                <img
                  src={userAvatar}
                  alt="Profile"
                  className="w-8 h-8 rounded-full border border-blue-100 object-cover"
                />

                <span className="font-bold text-gray-800 tracking-tight hover:text-blue-600">
                  {userFullName}
                </span>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="hover:text-blue-600 flex items-center gap-1"
              >
                <User size={18} /> Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION */}

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t px-6 py-2.5 flex justify-between items-center z-40 shadow-md">
        <Link
          to="/"
          className="flex flex-col items-center gap-1 text-blue-600 text-[10px] font-semibold"
        >
          <Home size={20} />

          <span>Home</span>
        </Link>

{/* Chat System */}
        {/* <button
          onClick={handleOpenChat}
          className="flex flex-col items-center gap-1 text-gray-400 text-[10px] relative"
        >
          <MessageSquare size={20} />

          {hasNewMessage && (
            <span className="absolute top-0 right-1 flex h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          )}

          <span>Messages</span>
        </button> */}
        <a
  href="https://wa.me/9779805782305"
  target="_blank"
  rel="noopener noreferrer"
  className="flex flex-col items-center gap-1 text-gray-400 hover:text-green-500 transition-colors text-[10px] relative"
>
  <MessageSquare size={20} />

  {hasNewMessage && (
    <span className="absolute top-0 right-1 flex h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
  )}

  <span>WhatsApp</span>
</a>

        {/* <Link
          to={isVerifiedSeller ? "/seller-dashboard" : "/role"}
          className="flex flex-col items-center gap-1 text-gray-400 hover:text-blue-600 text-[10px] transition"
        >
          <PlusCircle size={20} />

          <span>Sell</span>
        </Link> */}

        <Link
          to="/aboutus"
          className="flex flex-col items-center gap-1 text-gray-400 hover:text-blue-600 text-[10px] transition"
        >
          <Users2 size={20} />

          <span>About Us</span>
        </Link>

        {currentUser ? (
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex flex-col items-center gap-1 text-gray-400 text-[10px]"
          >
            <img
              src={userAvatar}
              alt="Profile"
              className="w-5 h-5 rounded-full object-cover border border-gray-200"
            />

            <span className="font-semibold truncate max-w-[60px]">
              {userFullName.split(" ")[0]}
            </span>
          </button>
        ) : (
          <button
            onClick={() => setIsAuthOpen(true)}
            className="flex flex-col items-center gap-1 text-gray-400 text-[10px]"
          >
            <User size={20} />

            <span>Profile</span>
          </button>
        )}
      </nav>

   {/* RIGHT SIDEBAR DRAWER */}
{isSidebarOpen && (
  <div className="fixed inset-0 z-50 flex justify-end">
    {/* Backdrop with soft blur */}
    <div
      className="absolute inset-0 bg-slate-950/40 backdrop-blur-md transition-opacity duration-300"
      onClick={() => setIsSidebarOpen(false)}
    />

    {/* Glassmorphic Drawer */}
    <div className="relative w-full max-w-xs md:max-w-sm h-full bg-white/85 backdrop-blur-2xl shadow-[0_0_50px_-12px_rgba(79,70,229,0.25)] border-l border-white/60 flex flex-col z-10">
      
      {/* Top Glow Bar */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400" />

      {/* Header */}
      <div className="px-6 py-5 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
          Account
        </span>

        <button
          onClick={() => setIsSidebarOpen(false)}
          className="p-2 text-slate-400 hover:text-slate-900 bg-slate-100/70 hover:bg-slate-200/70 rounded-full transition-all duration-200 hover:rotate-90"
        >
          <X size={18} />
        </button>
      </div>

      {/* Profile Hero Card */}
      <div className="px-6 pb-6">
        <div className="relative p-5 rounded-3xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/50 border border-slate-200/60 shadow-sm flex items-center gap-4">
          <div className="relative shrink-0">
            {/* Subtle AI Gradient Ring */}
            <div className="p-[2px] rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400">
              <img
                src={userAvatar}
                alt="Profile"
                className="w-14 h-14 rounded-full object-cover border-2 border-white bg-white"
              />
            </div>
            {/* Online indicator */}
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-slate-900 truncate tracking-tight">
              {userFullName}
            </h3>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {currentUser?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="flex-1 overflow-y-auto px-4 space-y-1.5">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        {/* Profile */}
        <Link
          to="/profile"
          onClick={() => setIsSidebarOpen(false)}
          className="w-full flex items-center justify-between p-2.5 rounded-2xl text-slate-700 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200/60 transition-all duration-200 group"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-indigo-50 flex items-center justify-center transition-colors">
              <UserCheckIcon
                size={18}
                className="text-slate-500 group-hover:text-indigo-600 transition-colors"
              />
            </div>
            <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">
              Profile
            </span>
          </div>
          <ChevronRightIcon
            size={16}
            className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all"
          />
        </Link>

        {/* Teacher Dashboard */}
        <Link
          to={isVerifiedSeller ? "/seller-dashboard" : "/role"}
          onClick={() => setIsSidebarOpen(false)}
          className="w-full flex items-center justify-between p-2.5 rounded-2xl text-slate-700 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200/60 transition-all duration-200 group"
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                isVerifiedSeller
                  ? "bg-amber-50 group-hover:bg-amber-100/80"
                  : "bg-slate-100 group-hover:bg-indigo-50"
              }`}
            >
              <Store
                size={18}
                className={
                  isVerifiedSeller
                    ? "text-amber-500"
                    : "text-slate-500 group-hover:text-indigo-600 transition-colors"
                }
              />
            </div>
            <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">
              {isVerifiedSeller ? "Teacher Dashboard" : "Become a Teacher"}
            </span>
          </div>
          <ChevronRight
            size={16}
            className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all"
          />
        </Link>

        {/* Verify User */}
        <Link
          to="/verify"
          onClick={() => setIsSidebarOpen(false)}
          className="w-full flex items-center justify-between p-2.5 rounded-2xl text-slate-700 hover:bg-white hover:shadow-sm border border-transparent hover:border-amber-200/60 transition-all duration-200 group"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-amber-50 flex items-center justify-center transition-colors">
              <ShieldCheck
                size={18}
                className="text-slate-500 group-hover:text-amber-600 transition-colors"
              />
            </div>
            <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">
              Verify User
            </span>
          </div>
          <span className="text-[10px] font-bold tracking-wider uppercase bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 border border-amber-200/60 px-2.5 py-0.5 rounded-full">
            KYC
          </span>
        </Link>

        {/* Divider */}
        <div className="pt-4 pb-1 px-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Support
          </p>
        </div>

        {/* WhatsApp */}
        <a
          href="https://wa.me/9779805782305"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setIsSidebarOpen(false)}
          className="w-full flex items-center justify-between p-2.5 rounded-2xl text-slate-700 hover:bg-emerald-50/70 hover:shadow-sm border border-transparent hover:border-emerald-200/60 transition-all duration-200 group"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center transition-colors">
              <MessageSquare size={18} className="text-emerald-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-700 group-hover:text-emerald-800 leading-tight">
                WhatsApp Support
              </p>
              <p className="text-[11px] text-slate-400 group-hover:text-emerald-600/80">
                +977 980-5782305
              </p>
            </div>
          </div>
          <ChevronRight
            size={16}
            className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all"
          />
        </a>
      </div>

      {/* Footer / Logout */}
      <div className="p-4">
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-slate-900 hover:bg-rose-600 text-white text-sm font-semibold rounded-2xl flex items-center justify-center gap-2 transition-all duration-200 shadow-sm hover:shadow-rose-500/20"
        >
          <LogOut size={16} />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  </div>
)}

      {/* AUTH MODAL */}

      {isAuthOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-600/50 backdrop-blur-xs">
          <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 md:p-8 text-center">
            <button
              onClick={() => setIsAuthOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:bg-gray-100 rounded-full"
            >
              <X size={20} />
            </button>

            <h2 className="text-2xl font-black text-gray-900 mb-2">
              Welcome to Tol Path
            </h2>

            <p className="text-sm text-gray-500 mb-6">
              Sign in or create your account instantly using your Google
              profile.
            </p>

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3 px-4 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl shadow-xs hover:bg-gray-50 transition flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.53-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-8.82z"
                />

                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.11-6.68-4.96H1.21v3.15C3.18 21.88 7.31 24 12 24z"
                />

                <path
                  fill="#FBBC05"
                  d="M5.32 14.24A7.16 7.16 0 0 1 5 12c0-.79.13-1.57.32-2.34V6.51H1.21A11.94 11.94 0 0 0 0 12c0 1.92.45 3.79 1.21 5.49l4.11-3.25z"
                />

                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.18 2.12 1.21 5.66l4.11 3.25c.94-2.85 3.57-4.96 6.68-4.96z"
                />
              </svg>

              <span>{loading ? "Connecting..." : "Continue with Google"}</span>
            </button>
          </div>
        </div>
      )}

      {/* DYNAMIC LiveChatModel INJECTION */}

      {isChatOpen && currentUser && (
        <LiveChatModel
          isOpen={isChatOpen}
          authenticatedUserId={currentUser.id}
          viewAsMode="auto"
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}

export default Header;