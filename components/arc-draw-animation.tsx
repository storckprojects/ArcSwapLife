"use client"

import { useEffect, useState } from "react"

export function ArcDrawAnimation({ onComplete }: { onComplete?: () => void }) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const removeTimer = setTimeout(() => {
      setIsVisible(false)
      onComplete?.()
    }, 3000)

    return () => {
      clearTimeout(removeTimer)
    }
  }, [onComplete])

  if (!isVisible) return null

  // Path length calculated for stroke-dasharray animation
  const logoPathLength = 520

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center arc-overlay">
      <svg viewBox="0 0 100 100" className="arc-logo-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Arc Network logo shape - open arc with rounded top and diagonal inner cut */}
        <path
          d="
            M 15 85
            L 15 35
            Q 15 15 35 15
            L 65 15
            Q 85 15 85 35
            L 85 85
            L 70 85
            L 70 40
            Q 70 30 60 30
            L 40 30
            Q 30 30 30 40
            L 30 55
            L 15 85
            Z
          "
          stroke="url(#arcGradient)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="arc-logo-path"
          style={{
            strokeDasharray: logoPathLength,
            strokeDashoffset: logoPathLength,
          }}
        />
        <defs>
          <linearGradient id="arcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#a5b4fc" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
        </defs>
      </svg>

      <style jsx>{`
        .arc-overlay {
          background-color: rgba(0, 0, 0, 0.85);
          animation: overlayFade 3s ease-out forwards;
        }

        .arc-logo-svg {
          width: min(80vw, 80vh);
          max-width: 500px;
          height: auto;
        }

        .arc-logo-path {
          animation: drawLogo 2.8s ease-out forwards;
          filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.3));
        }

        @keyframes drawLogo {
          0% {
            stroke-dashoffset: 520;
            opacity: 0.8;
          }
          10% {
            opacity: 1;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
        }

        @keyframes overlayFade {
          0% {
            opacity: 0;
          }
          5% {
            opacity: 1;
          }
          85% {
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
