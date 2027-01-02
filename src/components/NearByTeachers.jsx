import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import {
  MapPin,
  List,
  Map as MapIcon,
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  MessageCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { supabase } from "../api/supabase";
import { useAuth } from "../context/AuthProvider";



const DEFAULT_AVATAR =
  "https://api.dicebear.com/7.x/bottts/svg?seed=tolpath-teacher";

const WHATSAPP_SUPPORT_URL = "https://wa.me/9779805782305";

/**
 * Area-level approximate centers (NOT residential coordinates).
 * Used only when real coordinates are absent in `profiles`.
 * Replace or augment with PostGIS RPC distance queries when available.
 */
const AREA_APPROX_CENTERS = {
  "mahendranagar (bhimdatta bazaar)": [28.9639, 80.1806],
  gaddachauki: [28.958, 80.132],
  suda: [28.925, 80.265],
  gobariya: [28.905, 80.295],
  bhasai: [28.942, 80.235],
  jhalari: [28.886, 80.378],
  brahmadev: [29.048, 80.192],
  "bedkot (daiji)": [28.975, 80.295],
  chandani: [28.898, 80.145],
  dodhara: [28.908, 80.118],
};

function getAreaCenter(locationName) {
  if (!locationName) return null;
  const normalized = locationName.trim().toLowerCase();
  if (AREA_APPROX_CENTERS[normalized]) {
    return AREA_APPROX_CENTERS[normalized];
  }
  const matchKey = Object.keys(AREA_APPROX_CENTERS).find((key) =>
    normalized.includes(key)
  );
  return matchKey ? AREA_APPROX_CENTERS[matchKey] : null;
}

// Deterministic small visual offset inside the same area so markers don't stack
function getAreaMarkerCoords(baseCenter, seedKey) {
  if (!baseCenter) return null;
  let hash = 0;
  for (let i = 0; i < seedKey.length; i += 1) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) % 100000;
  }
  const latOffset = (((hash % 100) - 50) / 100) * 0.012;
  const lngOffset = ((((Math.floor(hash / 100) % 100) - 50) / 100) * 0.012);
  return [baseCenter[0] + latOffset, baseCenter[1] + lngOffset];
}

function formatSubjects(teacher) {
  if (Array.isArray(teacher.subjects) && teacher.subjects.length > 0) {
    return teacher.subjects.slice(0, 3).join(", ");
  }
  if (typeof teacher.subjects === "string" && teacher.subjects.trim()) {
    return teacher.subjects;
  }
  return "General Subjects";
}

function formatExperience(teacher) {
  if (teacher.experience_years != null) {
    return `${teacher.experience_years}+ yrs exp`;
  }
  if (typeof teacher.experience === "string" && teacher.experience.trim()) {
    return teacher.experience;
  }
  return "Experienced Mentor";
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function TeacherSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 animate-pulse space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-200 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
          <div className="h-3 w-full rounded bg-slate-100" />
          <div className="h-8 w-full rounded-xl bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

function TeachersAreaMap({ userLocationName, teachers }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const areaCenter = useMemo(
    () => getAreaCenter(userLocationName),
    [userLocationName]
  );

  useEffect(() => {
    if (!mapContainerRef.current || !areaCenter) return;

    const map = L.map(mapContainerRef.current, {
      center: areaCenter,
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    // Approximate same-area indicator (not a verified 5 km PostGIS radius)
    L.circle(areaCenter, {
      radius: 2200,
      color: "#2563eb",
      weight: 1.5,
      fillColor: "#3b82f6",
      fillOpacity: 0.08,
      dashArray: "6 6",
    })
      .addTo(map)
      .bindPopup(
        `<strong>${escapeHtml(userLocationName)}</strong><br/>Approximate area match`
      );

    teachers.forEach((teacher) => {
      const coords = getAreaMarkerCoords(areaCenter, String(teacher.id));
      if (!coords) return;

      const marker = L.circleMarker(coords, {
        radius: 9,
        color: "#ffffff",
        weight: 2,
        fillColor: "#4f46e5",
        fillOpacity: 0.92,
      }).addTo(map);

      const displayName = teacher.full_name || "TolPath Teacher";
      const subjects = formatSubjects(teacher);

      marker.bindPopup(
        `<div style="min-width:160px">
          <div style="font-weight:700;color:#0f172a;margin-bottom:2px;">${escapeHtml(displayName)}</div>
          <div style="font-size:12px;color:#475569;">${escapeHtml(subjects)}</div>
          <div style="font-size:11px;color:#64748b;margin-top:4px;">Area: ${escapeHtml(teacher.location_name || userLocationName)}</div>
        </div>`
      );
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [areaCenter, teachers, userLocationName]);

  if (!areaCenter) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
        Map preview is unavailable for <span className="font-semibold">{userLocationName}</span>{" "}
        until area coordinates are configured. Switch to List view to browse matching teachers.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        ref={mapContainerRef}
        className="w-full h-[340px] sm:h-[420px] lg:h-[460px] rounded-2xl border border-slate-200 overflow-hidden z-0"
      />
      <p className="text-[11px] text-slate-500">
        Approximate same-area pins only (residential addresses are never exposed). Distance
        badges are hidden until real coordinates or PostGIS RPC results are stored.
      </p>
    </div>
  );
}


function extractAreaKeyword(locationName) {
  if (!locationName) return "";
  const parts = locationName.split(",").map((p) => p.trim()).filter(Boolean);
  // e.g. "Bhimdatta-13, Bhimdatta, Kanchanpur..." -> "Bhimdatta"
  const candidate = parts.length >= 2 ? parts[1] : parts[0];
  return candidate.replace(/-\d+$/g, "").trim();
}
export default function NearbyTeachers() {
    
  const { user, loading: authLoading } = useAuth();

  const [locationName, setLocationName] = useState("");
  const [teachers, setTeachers] = useState([]);
  const [viewMode, setViewMode] = useState("list"); // "list" | "map"
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [matchMode, setMatchMode] = useState("area"); // "5km" | "area"

 useEffect(() => {
    if (authLoading) return;

    if (!user?.id) {
      setLocationName("");
      setTeachers([]);
      setErrorMsg("");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadNearbyTeachers() {
      setLoading(true);
      setErrorMsg("");

      try {
        // 1. Fetch authenticated user's location_name and coordinates
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("location_name, latitude, longitude")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        const userLoc = profileData?.location_name?.trim() || "";
        const hasCoords =
          profileData?.latitude != null && profileData?.longitude != null;

        if (cancelled) return;
        setLocationName(userLoc);

        // 2. If coordinates exist, use true 5 km PostGIS RPC
        if (hasCoords) {
          const { data: nearbyRows, error: rpcError } = await supabase.rpc(
            "get_nearby_teachers_5km",
            {
              viewer_id: user.id,
              radius_meters: 5000,
              max_results: 6,
            }
          );

          if (rpcError) throw rpcError;
          if (cancelled) return;

          setMatchMode("5km");
          setTeachers(Array.isArray(nearbyRows) ? nearbyRows : []);
          return;
        }

        // 3. Fallback: if no coordinates, match broader municipality/area keyword
        if (!userLoc) {
          setTeachers([]);
          return;
        }

        const areaKeyword = extractAreaKeyword(userLoc);

        const { data: teacherRows, error: teachersError } = await supabase
          .from("profiles")
          .select("id, full_name, avatar_url, location_name, is_verified_seller")
          .ilike("location_name", `%${areaKeyword}%`)
          .eq("is_verified_seller", true)
          .neq("id", user.id)
          .limit(6);

        if (teachersError) throw teachersError;
        if (cancelled) return;

        setMatchMode("area");
        setTeachers(Array.isArray(teacherRows) ? teacherRows : []);
      } catch (err) {
        if (cancelled) return;
        console.error("NearbyTeachers fetch failed:", err);
        setErrorMsg(err?.message || "Could not load teachers near you right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadNearbyTeachers();

    return () => {
      cancelled = true;
    };
  }, [user?.id, authLoading]);

  const viewAllUrl = locationName
    ? `/users?location=${encodeURIComponent(locationName)}`
    : "/users";

  return (
    <section
      aria-labelledby="nearby-teachers-heading"
      className="rounded-3xl border border-slate-200/80 bg-white/90 backdrop-blur-sm p-5 sm:p-7 shadow-sm space-y-6"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
            <Sparkles className="w-3.5 h-3.5" />
            Same-Area Match
          </div>
          <h2
            id="nearby-teachers-heading"
            className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight"
          >
            Teachers Near You
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Find experienced teachers available in your area.
          </p>
        </div>

        {/* View Toggle + View All */}
        {user && locationName && teachers.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Toggle teachers view"
              className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/70"
            >
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  viewMode === "map"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                Map
              </button>
            </div>

            <Link
              to={viewAllUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
            >
              View All Teachers
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Logged-out state */}
      {!authLoading && !user && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">
              Sign in to see teachers in your area
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              We match teachers using the <code className="text-slate-800">location_name</code>{" "}
              saved on your TolPath profile.
            </p>
          </div>
         <a
  href="https://wa.me/9779805782305"
  target="_blank"
  rel="noopener noreferrer"
  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 shrink-0 transition"
>
  <MessageCircle className="w-4 h-4" />
  WhatsApp: +977 980-5782305
</a>
        </div>
      )}

      {/* Loading state */}
      {user && loading && <TeacherSkeletonGrid />}

      {/* Error state */}
      {user && !loading && errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 flex items-start gap-3 text-rose-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Unable to load nearby teachers</p>
            <p className="text-rose-700/90 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Missing location_name state */}
      {user && !loading && !errorMsg && !locationName && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">
              Add your area to find nearby teachers
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              Your profile does not have a <code className="text-slate-800">location_name</code>{" "}
              set yet.
            </p>
          </div>
          <Link
            to="/verify"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-900 text-sm font-bold px-4 py-2.5 shrink-0 transition"
          >
            Set Location
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Empty state */}
      {user && !loading && !errorMsg && locationName && teachers.length === 0 && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h3 className="text-xl font-bold text-slate-900">
              No Teachers Available in Your Area Yet
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              We&apos;re currently expanding our teacher network in your area. Need a home tutor?
              Contact us and we&apos;ll help you find a suitable teacher.
            </p>
          </div>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <a
              href={WHATSAPP_SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-3 shadow-sm transition"
            >
              <MessageCircle className="w-4 h-4" />
              Request a Home Teacher
            </a>
            <Link
              to="/users"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold px-4 py-3 transition"
            >
              View All Teachers
            </Link>
          </div>
        </div>
      )}

      {/* Populated List or Map */}
      {user && !loading && !errorMsg && locationName && teachers.length > 0 && (
        <>
          {viewMode === "map" ? (
            <TeachersAreaMap userLocationName={locationName} teachers={teachers} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {teachers.map((teacher) => (
                <article
                  key={teacher.id}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-4 hover:border-indigo-200 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={teacher.avatar_url || DEFAULT_AVATAR}
                      alt={teacher.full_name || "Teacher avatar"}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-bold text-slate-900 truncate">
                          {teacher.full_name || "TolPath Teacher"}
                        </h3>
                        {teacher.is_verified_seller && (
                          <ShieldCheck
                            className="w-4 h-4 text-emerald-600 shrink-0"
                            aria-label="Verified teacher"
                          />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                        {formatSubjects(teacher)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-indigo-500" />
                          {teacher.location_name || locationName}
                        </span>
                        <span>•</span>
                        <span>{formatExperience(teacher)}</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/profile/${teacher.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 group-hover:bg-indigo-600 text-slate-800 group-hover:text-white text-xs font-semibold py-2.5 transition-colors"
                  >
                    View Profile
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}