import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const MINI_TEAM = [
  { id: "planner", label: "Planner", color: "#38bdf8", x: -165, y: -90, delay: 0 },
  { id: "worker", label: "Worker", color: "#a3e635", x: 165, y: -75, delay: 0.06 },
  { id: "reviewer", label: "Reviewer", color: "#f472b6", x: -145, y: 105, delay: 0.12 },
  { id: "memory", label: "Memory", color: "#facc15", x: 155, y: 100, delay: 0.18 },
];

function JellyProp({ roleId, accentColor }) {
  if (roleId === "coder") {
    return (
      <motion.svg
        key="prop-coder"
        initial={{ scale: 0, rotate: -35, opacity: 0 }}
        animate={{ scale: 1, rotate: [6, -3, 6], opacity: 1 }}
        exit={{ scale: 0, rotate: 30, opacity: 0 }}
        transition={{
          scale: { type: "spring", stiffness: 320, damping: 14 },
          rotate: { repeat: Infinity, duration: 4.5, ease: "easeInOut" },
        }}
        viewBox="0 0 120 120"
        className="w-24 h-24 sm:w-32 sm:h-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)] select-none pointer-events-none"
      >
        <defs>
          <linearGradient id="jellyPropCoder" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
            <stop offset="42%" stopColor={accentColor} stopOpacity="0.92" />
            <stop offset="100%" stopColor="rgba(22,101,52,0.85)" />
          </linearGradient>
        </defs>
        <path
          d="M36 22 L88 60 L36 98"
          fill="none"
          stroke="url(#jellyPropCoder)"
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36 22 L88 60"
          fill="none"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </motion.svg>
    );
  }

  if (roleId === "writer") {
    return (
      <motion.svg
        key="prop-writer"
        initial={{ scale: 0, rotate: -45, opacity: 0 }}
        animate={{ scale: 1, rotate: [18, 10, 18], opacity: 1 }}
        exit={{ scale: 0, rotate: 45, opacity: 0 }}
        transition={{
          scale: { type: "spring", stiffness: 320, damping: 14 },
          rotate: { repeat: Infinity, duration: 4.2, ease: "easeInOut" },
        }}
        viewBox="0 0 120 120"
        className="w-24 h-24 sm:w-32 sm:h-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.2)] select-none pointer-events-none"
      >
        <defs>
          <linearGradient id="jellyPencilBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>
        </defs>
        <g transform="rotate(-38 60 60)">
          <rect x="44" y="18" width="32" height="66" rx="12" fill="url(#jellyPencilBody)" />
          <rect x="48" y="24" width="7" height="52" rx="3.5" fill="rgba(255,255,255,0.6)" />
          <path d="M44 82 L60 108 L76 82 Z" fill="#fef08a" opacity="0.92" />
          <path d="M55 100 L60 108 L65 100 Z" fill="#1e293b" />
          <rect x="44" y="10" width="32" height="16" rx="8" fill="#fb7185" />
        </g>
      </motion.svg>
    );
  }

  if (roleId === "designer") {
    return (
      <motion.svg
        key="prop-designer"
        initial={{ scale: 0, rotate: -30, opacity: 0 }}
        animate={{ scale: 1, rotate: [12, -8, 12], opacity: 1 }}
        exit={{ scale: 0, rotate: 30, opacity: 0 }}
        transition={{
          scale: { type: "spring", stiffness: 320, damping: 14 },
          rotate: { repeat: Infinity, duration: 5, ease: "easeInOut" },
        }}
        viewBox="0 0 120 120"
        className="w-24 h-24 sm:w-32 sm:h-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)] select-none pointer-events-none"
      >
        <defs>
          <radialGradient id="jellyDiamond" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fff1f2" />
            <stop offset="48%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#9d174d" />
          </radialGradient>
        </defs>
        <path
          d="M60 10 C65 44, 76 55, 110 60 C76 65, 65 76, 60 110 C55 76, 44 65, 10 60 C44 55, 55 44, 60 10 Z"
          fill="url(#jellyDiamond)"
        />
        <ellipse cx="49" cy="44" rx="10" ry="6" transform="rotate(-35 49 44)" fill="rgba(255,255,255,0.68)" />
      </motion.svg>
    );
  }

  return (
    <motion.svg
      key="prop-analyst"
      initial={{ scale: 0, y: 20, opacity: 0 }}
      animate={{ scale: 1, y: [0, -8, 0], opacity: 1 }}
      exit={{ scale: 0, y: 20, opacity: 0 }}
      transition={{
        scale: { type: "spring", stiffness: 320, damping: 14 },
        y: { repeat: Infinity, duration: 3.4, ease: "easeInOut" },
      }}
      viewBox="0 0 120 120"
      className="w-24 h-24 sm:w-32 sm:h-32 drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)] select-none pointer-events-none"
    >
      <defs>
        <linearGradient id="jellyBar" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="45%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <rect x="18" y="60" width="20" height="44" rx="10" fill="url(#jellyBar)" opacity="0.88" />
      <rect x="50" y="40" width="20" height="64" rx="10" fill="url(#jellyBar)" />
      <rect x="82" y="20" width="20" height="84" rx="10" fill="url(#jellyBar)" />
      <rect x="86" y="26" width="5" height="36" rx="2.5" fill="rgba(255,255,255,0.65)" />
    </motion.svg>
  );
}

export function JellyMascot({ role, isSplit, onToggleSplit }) {
  const containerRef = useRef(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  // Subtle cursor-tracking eye movement
  useEffect(() => {
    const handlePointerMove = (e) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = (e.clientX - centerX) / 45;
      const dy = (e.clientY - centerY) / 45;
      const max = 8;
      setEyeOffset({
        x: Math.max(-max, Math.min(max, dx)),
        y: Math.max(-max, Math.min(max, dy)),
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  // Natural blinking loop
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 3400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-center w-full h-64 sm:h-80 select-none"
    >
      {/* Orbiting Split Sub-Agent Mini Jelly Orbs */}
      <AnimatePresence>
        {isSplit &&
          MINI_TEAM.map((member) => (
            <motion.div
              key={member.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
              animate={{
                x: member.x,
                y: [member.y - 6, member.y + 6, member.y - 6],
                scale: 1,
                opacity: 1,
              }}
              exit={{ x: 0, y: 0, scale: 0, opacity: 0 }}
              transition={{
                x: { type: "spring", stiffness: 220, damping: 14, delay: member.delay },
                scale: { type: "spring", stiffness: 260, damping: 13, delay: member.delay },
                opacity: { duration: 0.25, delay: member.delay },
                y: {
                  repeat: Infinity,
                  duration: 2.8 + member.delay * 3,
                  ease: "easeInOut",
                },
              }}
              drag
              dragElastic={0.45}
              dragSnapToOrigin
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.88 }}
              className="absolute z-20 flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing"
            >
              <div
                className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-[0_14px_26px_rgba(0,0,0,0.25)] border border-white/50"
                style={{
                  background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.92) 0%, ${member.color} 46%, rgba(15,23,42,0.5) 100%)`,
                }}
              >
                {/* Specular highlight */}
                <div className="absolute top-2 left-3 w-5 h-2.5 rounded-full bg-white/75 blur-[1px] -rotate-25" />
                {/* Cute eyes */}
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2.5 h-3.5 rounded-full bg-slate-900 relative overflow-hidden">
                    <span className="absolute top-0.5 left-0.5 w-1 h-1 rounded-full bg-white" />
                  </span>
                  <span className="w-2.5 h-3.5 rounded-full bg-slate-900 relative overflow-hidden">
                    <span className="absolute top-0.5 left-0.5 w-1 h-1 rounded-full bg-white" />
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-black/55 text-white backdrop-blur-md shadow-xs">
                {member.label}
              </span>
            </motion.div>
          ))}
      </AnimatePresence>

      {/* Main Draggable Glossy 3D Jelly Mascot */}
      <motion.div
        drag
        dragElastic={0.48}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 280, bounceDamping: 11 }}
        whileHover={{ scale: 1.07, rotate: [0, -2, 2, 0] }}
        whileTap={{ scale: 0.88, scaleX: 1.12, scaleY: 0.82 }}
        onDoubleClick={onToggleSplit}
        animate={{
          y: [0, -10, 0],
          scale: isSplit ? 0.86 : 1,
        }}
        transition={{
          y: { repeat: Infinity, duration: 3.6, ease: "easeInOut" },
          scale: { type: "spring", stiffness: 260, damping: 14 },
        }}
        className="relative z-10 flex items-center justify-center gap-2 cursor-grab active:cursor-grabbing"
        title="Drag me or double-click to split into a team!"
      >
        {/* Main Jelly Sphere */}
        <div
          className="relative w-36 h-36 sm:w-48 sm:h-48 flex items-center justify-center transition-all duration-700"
          style={{
            borderRadius: "48% 52% 45% 55% / 50% 46% 54% 50%",
            background: `radial-gradient(circle at 30% 24%, rgba(255,255,255,0.94) 0%, ${role.jellyMain} 38%, ${role.jellyDeep} 100%)`,
            boxShadow: `
              inset -10px -16px 26px rgba(0, 0, 0, 0.25),
              inset 10px 12px 24px rgba(255, 255, 255, 0.55),
              0 28px 50px rgba(0, 0, 0, 0.28),
              0 0 60px ${role.jellyGlow}
            `,
            border: "1.5px solid rgba(255, 255, 255, 0.58)",
          }}
        >
          {/* Top-left glossy specular streak */}
          <div className="pointer-events-none absolute top-5 left-6 sm:top-6 sm:left-8 w-14 h-7 sm:w-18 sm:h-9 rounded-full bg-white/75 blur-[2px] -rotate-25" />
          <div className="pointer-events-none absolute top-11 left-5 sm:top-14 sm:left-7 w-4 h-3 rounded-full bg-white/80 blur-[1px]" />

          {/* Bottom-right translucent rim reflection */}
          <div className="pointer-events-none absolute bottom-4 right-5 w-16 h-6 rounded-full bg-white/25 blur-[4px] -rotate-20" />

          {/* Expressive Cursor-Tracking Eyes */}
          <motion.div
            className="flex items-center gap-6 sm:gap-8 mt-3"
            animate={{
              x: eyeOffset.x,
              y: eyeOffset.y,
            }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            {[0, 1].map((eye) => (
              <motion.div
                key={eye}
                animate={{ scaleY: isBlinking ? 0.12 : 1 }}
                transition={{ duration: 0.08 }}
                className="relative w-6 h-8 sm:w-8 sm:h-11 rounded-full bg-slate-950/90 shadow-inner flex items-start justify-start p-1.5"
              >
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]" />
                <span className="absolute bottom-1.5 right-1.5 w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-white/70" />
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Floating Role-Specific Jelly Prop */}
        <div className="-ml-4 sm:-ml-6 -mt-6">
          <AnimatePresence mode="wait">
            <JellyProp roleId={role.id} accentColor={role.jellyMain} />
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Soft grounding shadow */}
      <motion.div
        animate={{
          scaleX: [1, 0.88, 1],
          opacity: [0.3, 0.18, 0.3],
        }}
        transition={{ repeat: Infinity, duration: 3.6, ease: "easeInOut" }}
        className="absolute bottom-1 w-40 sm:w-56 h-7 rounded-full bg-black/45 blur-xl pointer-events-none"
      />
    </div>
  );
}

export default JellyMascot;
