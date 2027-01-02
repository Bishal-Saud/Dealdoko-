// import React, { useState } from "react"; 
// import { Link } from "react-router-dom"; 
// import HomeLayout from "../Layouts/HomeLayout";
// import { AlertCircle, Terminal, CheckCircle2, ShieldCheck, Users, PlusCircle, Sparkles, Briefcase } from "lucide-react"; // Added Briefcase icon
// import SocialMedia from "../components/SocialMedia.jsx";
// import Warning from "../components/Warning.jsx";
// import { useAuth } from "../context/AuthProvider.jsx"; 
// import LocationModal from "../model/LocationModel.jsx"; 
// import UserFlowModel from "../model/UserFlowModel.jsx"; 
// import MapMark from "../components/MapMark.jsx";
// import BecomeATeacherAds from "../Ads/BecomeATeacherAds.jsx";
// import HomeTutorModel from "../model/HomeTutorModel.jsx";
// import ImportantQuestions from "../components/ImportantQuestions.jsx";
// import UserPosts from "../components/UserPosts.jsx";
// import { Helmet } from "react-helmet-async";

// function HomePage() {
//   const { user, loading } = useAuth();
//   const [isFlowOpen, setIsFlowOpen] = useState(false);
//   const [posts, setPosts] = useState([]);

//   const handlePostCreated = (newPost) => {
//     setPosts((prevPosts) => [newPost, ...prevPosts]);
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center">
//         <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   return (
//     <HomeLayout>
//       <Helmet>
//         <title>
//           Find Home Tuition Teachers Near You in Nepal | Home Tutors | TolPath
//         </title>
//         <meta
//           name="description"
//           content="Find trusted home tuition teachers near you in Nepal. Browse qualified tutors for Math, Science, English, Computer, and more. Connect with verified home tutors on TolPath."
//         />
//         <meta
//           name="keywords"
//           content="home tuition near me, home tutor near me, tuition teacher near me, private tutor Nepal, home tuition Nepal, math tutor, science tutor, English tutor, tuition jobs Nepal, TolPath"
//         />
//         <meta property="og:title" content="Find Home Tuition Teachers Near You in Nepal | TolPath" />
//         <meta
//           property="og:description"
//           content="Discover qualified home tutors near you. Find teachers for school subjects, exam preparation, and personalized learning across Nepal."
//         />
//         <meta property="og:type" content="website" />
//         <meta property="og:site_name" content="TolPath" />
//         <link rel="canonical" href="https://www.tolpath.com/" />
//       </Helmet>

//       {user && <BecomeATeacherAds is_verified_seller={user.is_verified_seller} />}
      
//       <LocationModal user={user} />

//       <UserFlowModel 
//         user={user} 
//         isOpen={isFlowOpen} 
//         onClose={() => setIsFlowOpen(false)} 
//         onPostCreated={handlePostCreated} 
//       />

//       <main className="max-w-7xl mx-auto px-4 mt-4 md:mt-8 space-y-6 md:space-y-10">
        
//         <section className="text-center py-8">
//           <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-4">
//             Expert <span className="text-blue-600">Home Tuition</span> in Nepal
//           </h1>
//           <p className="text-slate-600 max-w-2xl mx-auto font-medium mb-6">
//             Bridging the gap between students and verified academic mentors. Find qualified home tutors near your city for personalized learning and better grades.
//           </p>

//           {/* Action Buttons Container */}
//           <div className="flex flex-col items-center justify-center gap-3 sm:flex-row max-w-2xl mx-auto">
//             {user && (
//               <button
//                 onClick={() => setIsFlowOpen(true)}
//                 className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-all shadow-md hover:shadow-lg transform active:scale-95 text-sm whitespace-nowrap"
//               >
//                 <PlusCircle className="w-4 h-4" />
//                 Post Your Tuition Requirement
//               </button>
//             )}

//             {/* ATTRACTIVE TEACHER JOB PORTAL BUTTON */}
//             <Link
//               to="/hometuitionjobs"
//               className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold px-5 py-2.5 rounded-lg transition-all shadow-md hover:shadow-lg transform active:scale-95 text-sm ring-4 ring-orange-500/10 whitespace-nowrap"
//             >
//               <Briefcase className="w-4 h-4 text-orange-100 animate-pulse" />
//               Search Tuition Jobs
//             </Link>

//             <Link
//               to="/success-reports"
//               className="block md:hidden w-full inline-flex items-center justify-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 font-semibold px-5 py-2.5 rounded-lg transition-all shadow-xs text-sm"
//             >
//               <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
//               View Success Board
//             </Link>
//           </div>
//         </section>

//         <UserPosts user={user} posts={posts} setPosts={setPosts}/>
        
//         <HomeTutorModel />
//         <MapMark />
//         <ImportantQuestions />
//         <Warning />
//         <SocialMedia />
//       </main>
//     </HomeLayout>
//   );
// }

// export default HomePage;


import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import HomeLayout from "../Layouts/HomeLayout";
import {
  CheckCircle2,
  PlusCircle,
  Sparkles,
  Briefcase,
  Home,
  ArrowRight,
  ChevronRight,
  Star,
  MessageCircle,
  Mail,
  CircleCheck,
  MapPin,
  GraduationCap,
  X,
  Trophy,
} from "lucide-react";
import SocialMedia from "../components/SocialMedia.jsx";
import Warning from "../components/Warning.jsx";
import { useAuth } from "../context/AuthProvider.jsx";
import LocationModal from "../model/LocationModel.jsx";
import UserFlowModel from "../model/UserFlowModel.jsx";
// import MapMark from "../components/MapMark.jsx";
import BecomeATeacherAds from "../Ads/BecomeATeacherAds.jsx";
import HomeTutorModel from "../model/HomeTutorModel.jsx";
import ImportantQuestions from "../components/ImportantQuestions.jsx";
// import UserPosts from "../components/UserPosts.jsx";
import tutorHero from '../assets/images/tutor-hero.png'

import { signInWithGoogle } from "../api/auth.js";

const PENDING_FLOW_KEY = "tolpath_open_tutor_flow";




function HomePage() {
  const { user, loading } = useAuth();
  const [isFlowOpen, setIsFlowOpen] = useState(false);
  const [posts, setPosts] = useState([]);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
const [isLoggingIn, setIsLoggingIn] = useState(false);

useEffect(() => {
  if (user && sessionStorage.getItem(PENDING_FLOW_KEY) === "1") {
    sessionStorage.removeItem(PENDING_FLOW_KEY);
    setIsFlowOpen(true);
  }
}, [user]);

const handleFindTutorClick = async () => {
  if (user) {
    setIsFlowOpen(true);
    return;
  }

  setIsLoggingIn(true);
  sessionStorage.setItem(PENDING_FLOW_KEY, "1");
  try {
    await signInWithGoogle("/");
  } catch (err) {
    sessionStorage.removeItem(PENDING_FLOW_KEY);
    toast.error(err?.message || "Failed to start Google login.");
    setIsLoggingIn(false);
  }
};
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

  const handlePostCreated = (newPost) => {
    setPosts((prevPosts) => [newPost, ...prevPosts]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <HomeLayout>
      <Helmet>
        <title>
          Find Home Tuition Teachers Near You in Nepal | Home Tutors | TolPath
        </title>
        <meta
          name="description"
          content="Find trusted home tuition teachers near you in Nepal. Browse qualified tutors for Math, Science, English, Computer, and more. Connect with verified home tutors on TolPath."
        />
        <meta
          name="keywords"
          content="home tuition near me, home tutor near me, tuition teacher near me, private tutor Nepal, home tuition Nepal, math tutor, science tutor, English tutor, tuition jobs Nepal, TolPath"
        />
        <meta
          property="og:title"
          content="Find Home Tuition Teachers Near You in Nepal | TolPath"
        />
        <meta
          property="og:description"
          content="Discover qualified home tutors near you. Find teachers for school subjects, exam preparation, and personalized learning across Nepal."
        />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TolPath" />
        <link rel="canonical" href="https://www.tolpath.com/" />
      </Helmet>

      {user && (
        <BecomeATeacherAds is_verified_seller={user.is_verified_seller} />
      )}

      <LocationModal user={user} />

      <UserFlowModel
        user={user}
        isOpen={isFlowOpen}
        onClose={() => setIsFlowOpen(false)}
        onPostCreated={handlePostCreated}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-sky-100/70 via-indigo-50/60 to-amber-50/60 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 pt-8 pb-12 md:pt-14 md:pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* LEFT CONTENT */}
            <div className="lg:col-span-7 space-y-5 pb-4 lg:pb-14">
              {/* Location Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200/70 text-blue-800 text-xs font-bold tracking-wider uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                Nepal — Home &amp; Online Tuition
              </div>

              {/* Heading */}
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-slate-900 leading-[1.12] tracking-tight">
                Find the Right Tutor{" "}
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                    for Every Stage
                  </span>
                  <span className="block h-1 w-full rounded-full bg-gradient-to-r from-blue-500/40 to-violet-500/40 mt-0.5"></span>
                </span>{" "}
                of Learning
              </h1>

              {/* Subtitle */}
              <p className="text-slate-600 text-base md:text-lg max-w-xl leading-relaxed font-medium">
                TolPath connects parents with trusted tutors for home &amp;
                online classes —{" "}
                <span className="font-semibold text-slate-800">
                  Nursery to Class 12
                </span>
                , SEE, +2 Science/Management, Math, English, Computer and more
                across{" "}
                <span className="font-semibold text-slate-800">Nepal</span>.
              </p>

 <div className="flex sm:inline-flex items-start sm:items-center gap-3 rounded-2xl sm:rounded-full bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-cyan-500/10 border border-indigo-500/20 px-3.5 py-2.5 sm:px-4 sm:py-2 text-xs sm:text-sm text-slate-800 backdrop-blur-sm select-none max-w-full">
  <span className="mt-0.5 sm:mt-0 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg sm:rounded-full bg-white/80 border border-indigo-200/70 text-indigo-600">
    <Home className="w-3.5 h-3.5" />
  </span>
  <span className="font-medium leading-snug text-left">
    Get the best home tutor for your child at your doorstep
  </span>
</div>


              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
             {user ? (
  <button
    type="button"
    onClick={() => setIsFlowOpen(true)}
    className="inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-6 py-3.5 rounded-xl transition-all shadow-md shadow-amber-400/25 active:scale-95 text-sm whitespace-nowrap cursor-pointer"
  >
    <PlusCircle className="w-4 h-4" />
    Post Tuition Requirement
    <ArrowRight className="w-4 h-4" />
  </button>
) : (
  <button
    type="button"
    disabled={isLoggingIn}
    onClick={handleFindTutorClick}
    className="inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-500 disabled:opacity-70 text-slate-900 font-bold px-6 py-3.5 rounded-xl transition-all shadow-md shadow-amber-400/25 active:scale-95 text-sm whitespace-nowrap cursor-pointer"
  >
    {isLoggingIn ? "Redirecting to Google..." : "Find a Tutor"}
    <ArrowRight className="w-4 h-4" />
  </button>
)}

                <Link
                  to="/hometuitionjobs"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold px-6 py-3.5 rounded-xl transition-all shadow-sm active:scale-95 text-sm whitespace-nowrap"
                >
                  <Briefcase className="w-4 h-4 text-orange-500" />
                  Search Tuition Jobs
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>

                {/* Mobile Success Board Button */}
                <Link
                  to="/success-reports"
                  className="md:hidden w-full inline-flex items-center justify-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 font-semibold px-5 py-3 rounded-xl transition-all text-sm"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                  View Success Board
                </Link>
              </div>

              {/* Social Proof Row */}
              <div className="flex items-center gap-3 pt-2">
                <div className="flex -space-x-2">
                  <span className="w-8 h-8 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center ring-2 ring-white">
                    R
                  </span>
                  <span className="w-8 h-8 rounded-full bg-purple-500 text-white text-xs font-bold flex items-center justify-center ring-2 ring-white">
                    P
                  </span>
                  <span className="w-8 h-8 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center ring-2 ring-white">
                    S
                  </span>
                  <span className="w-8 h-8 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center ring-2 ring-white">
                    A
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <p className="text-xs text-slate-600">
                    <span className="font-bold text-slate-900">
                      500+ families
                    </span>{" "}
                    trust TolPath
                  </p>
                </div>
              </div>

              {/* Reach Us Bar */}
              <div className="inline-flex flex-wrap items-center gap-2 bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl px-4 py-2.5 shadow-sm">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
                  Reach Us
                </span>
                <a
                  href="https://wa.me/9779805782305"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-emerald-300 hover:text-emerald-600 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                  WhatsApp
                </a>
                <a
                  href="mailto:tolpath.official@gmail.com"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-600 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-blue-500" />
                  Gmail
                </a>
                <a
                  href="https://tiktok.com/@tolpath"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-pink-300 hover:text-pink-600 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <CircleCheck className="w-3.5 h-3.5 text-pink-500" />
                  Tiktok
                </a>
              </div>
            </div>

        {/* RIGHT VISUAL & STATS CARD */}
<div className="lg:col-span-5 relative flex flex-col items-center lg:items-end justify-end">
  <div className="w-full max-w-md flex flex-col items-center">
    {/* Image Area with Concentric Round Backdrop */}
    <div className="relative w-full h-80 sm:h-96 flex items-end justify-center pt-6">
      {/* Outer Soft Ring */}
      <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-sky-200/55 border border-white/70 absolute bottom-0"></div>
      {/* Inner Concentric Circle */}
      <div className="w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-gradient-to-b from-sky-100/90 to-blue-200/45 border border-white/80 absolute bottom-2"></div>

      {/* Trusted Support Badge — positioned down-left over the circle edge */}
      <div className="absolute bottom-6 left-1 sm:left-0 z-30 bg-white/95 backdrop-blur-sm border border-slate-100 rounded-2xl px-4 py-2.5 shadow-lg shadow-slate-300/60">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          Trusted Support
        </div>
        <p className="text-xs font-extrabold text-slate-900 mt-0.5 whitespace-nowrap">
          Parents &bull; Students &bull; Tutors
        </p>
      </div>

      {/* Tutor Cutout Image */}
      <img
        src={tutorHero}
        alt="TolPath home tutor teaching students"
        className="relative z-20 max-h-full w-auto object-contain object-bottom drop-shadow-[0_12px_24px_rgba(15,23,42,0.12)]"
      />
    </div>

    {/* Bottom Blue 2x2 Stats Card */}
<div className="relative z-20 w-full bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-3xl lg:rounded-b-none shadow-xl shadow-blue-900/20 overflow-hidden">
  <div className="grid grid-cols-2 divide-x divide-y divide-white/15">
    {/* Clickable Available Location Card */}
    <button
      type="button"
      onClick={() => setIsLocationOpen(true)}
      className="p-4 sm:p-5 flex flex-col items-center text-center hover:bg-white/10 transition-colors cursor-pointer group"
    >
      <div className="w-9 h-9 rounded-full bg-white/10 group-hover:bg-white/20 flex items-center justify-center mb-2 transition-colors">
        <MapPin className="w-4 h-4 text-sky-200" />
      </div>
      <p className="font-bold text-sm sm:text-base underline decoration-sky-300/60 underline-offset-4">
        Available Location
      </p>
      <p className="text-[10px] uppercase tracking-wider text-blue-200 font-semibold mt-0.5">
        Click to View
      </p>
    </button>

    <div className="p-4 sm:p-5 flex flex-col items-center text-center">
      <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center mb-2">
        <GraduationCap className="w-4 h-4 text-purple-200" />
      </div>
      <p className="font-bold text-sm sm:text-base">Nursery–12</p>
      <p className="text-[10px] uppercase tracking-wider text-blue-200 font-semibold mt-0.5">
        Academic Levels
      </p>
    </div>

    <div className="p-4 sm:p-5 flex flex-col items-center text-center">
      <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center mb-2">
        <Home className="w-4 h-4 text-emerald-200" />
      </div>
      <p className="font-bold text-sm sm:text-base">Home + Online</p>
      <p className="text-[10px] uppercase tracking-wider text-blue-200 font-semibold mt-0.5">
        Learning Modes
      </p>
    </div>

    <div className="p-4 sm:p-5 flex flex-col items-center text-center">
      <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center mb-2">
        <Trophy className="w-4 h-4 text-amber-300" />
      </div>
      <p className="font-bold text-sm sm:text-base">SEE &amp; +2</p>
      <p className="text-[10px] uppercase tracking-wider text-blue-200 font-semibold mt-0.5">
        Top Programs
      </p>
    </div>
  </div>
</div>

{/* Available Locations Popup Modal */}
{isLocationOpen && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
    onClick={() => setIsLocationOpen(false)}
  >
    <div
      className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-sky-200" />
          </div>
          <div>
            <h3 className="font-bold text-base leading-tight">
              Available Locations
            </h3>
            <p className="text-xs text-blue-100">
              Mahendranagar to Dodhara area
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsLocationOpen(false)}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Location List (Max 10) */}
      <div className="p-5 max-h-80 overflow-y-auto">
        <ul className="space-y-2">
          {availableLocations.slice(0, 10).map((location, index) => (
            <li
              key={location}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
                {index + 1}
              </span>
              <span className="text-sm font-semibold text-slate-800">
                {location}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
        <button
          type="button"
          onClick={() => setIsLocationOpen(false)}
          className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}
  </div>
</div>
          </div>
        </div>
      </section>

      {/* EXISTING SECTIONS */}
      <main className="max-w-7xl mx-auto px-4 mt-8 md:mt-12 space-y-6 md:space-y-10">
        {/* <UserPosts user={user} posts={posts} setPosts={setPosts} /> */}
        {/* <HomeTutorModel /> */}
        {/* <MapMark /> */}
        <ImportantQuestions />
        <Warning />
        <SocialMedia />
      </main>
    </HomeLayout>
  );
}

export default HomePage;