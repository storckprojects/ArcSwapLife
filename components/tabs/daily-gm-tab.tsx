"use client"

import { useState, useEffect } from "react"
import {
  useAccount,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi"
import { Button } from "@/components/ui/button"
import { GM_CONTRACT, GM_ABI } from "@/lib/wagmi-config"
import SuccessPopup from "@/components/success-popup"
import { Loader2 } from "lucide-react"

const getCooldownKey = (address: string) =>
  `gm_cooldown_${address.toLowerCase()}`

const COOLDOWN_DURATION = 24 * 60 * 60 * 1000
const ANIMATION_DURATION = 2500 // ms

export function DailyGmTab() {
  const { isConnected, address } = useAccount()
  const { writeContract, data: hash, isPending } = useWriteContract()

  const { isSuccess } = useWaitForTransactionReceipt({ hash })

  const [showAnimation, setShowAnimation] = useState(false)
  const [showPopup, setShowPopup] = useState(false)
  const [cooldownEnd, setCooldownEnd] = useState<number | null>(null)
  const [remainingTime, setRemainingTime] = useState<string | null>(null)

  /* ================= LOAD COOLDOWN ================= */
  useEffect(() => {
    if (!address) return
    const stored = localStorage.getItem(getCooldownKey(address))
    if (!stored) return

    const end = Number(stored)
    if (end > Date.now()) setCooldownEnd(end)
    else localStorage.removeItem(getCooldownKey(address))
  }, [address])

  /* ================= COUNTDOWN ================= */
  useEffect(() => {
    if (!cooldownEnd) return

    const i = setInterval(() => {
      const diff = cooldownEnd - Date.now()
      if (diff <= 0) {
        setCooldownEnd(null)
        setRemainingTime(null)
        if (address)
          localStorage.removeItem(getCooldownKey(address))
        clearInterval(i)
        return
      }

      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)

      setRemainingTime(
        `${h.toString().padStart(2, "0")}:${m
          .toString()
          .padStart(2, "0")}:${s.toString().padStart(2, "0")}`
      )
    }, 1000)

    return () => clearInterval(i)
  }, [cooldownEnd, address])

  /* ================= TX CONFIRMADA ================= */
  useEffect(() => {
    if (!isSuccess || !address) return

    const end = Date.now() + COOLDOWN_DURATION
    localStorage.setItem(getCooldownKey(address), end.toString())
    setCooldownEnd(end)

    setShowAnimation(true)

    const t = setTimeout(() => {
      setShowAnimation(false)
      setShowPopup(true)
    }, ANIMATION_DURATION)

    return () => clearTimeout(t)
  }, [isSuccess, address])

  const handleGm = () => {
    writeContract({
      address: GM_CONTRACT,
      abi: GM_ABI,
      functionName: "gm",
    })
  }

  const isOnCooldown = cooldownEnd !== null && cooldownEnd > Date.now()

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold">Daily GM</h2>
        <p className="text-muted-foreground text-sm">
          Record on-chain activity on Arc Network
        </p>
      </div>

      <div className="flex flex-col items-center py-12">
        <Button
          onClick={handleGm}
          disabled={!isConnected || isPending || isOnCooldown}
          className="h-32 w-32 rounded-full text-4xl font-bold"
        >
          {isPending ? (
            <Loader2 className="h-12 w-12 animate-spin" />
          ) : (
            "GM"
          )}
        </Button>

        {isConnected && isOnCooldown && remainingTime && (
          <p className="mt-6 text-sm text-muted-foreground">
            Next GM available in{" "}
            <span className="font-mono">{remainingTime}</span>
          </p>
        )}
      </div>

      {/* ANIMAÇÃO PROFISSIONAL ARC NETWORK */}
      {showAnimation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="arc-network-text">ARC NETWORK</div>

          <style>{`
            .arc-network-text {
              font-size: 3.5rem;
              font-weight: 700;
              letter-spacing: 0.35em;
              color: #4fa3ff;
              opacity: 0;
              filter: blur(6px);
              text-shadow:
                0 0 12px rgba(79, 163, 255, 0.45),
                0 0 24px rgba(79, 163, 255, 0.25);
              animation: arcNetworkFade 1.6s ease-out forwards;
            }

            @keyframes arcNetworkFade {
              0% {
                opacity: 0;
                filter: blur(8px);
              }
              100% {
                opacity: 1;
                filter: blur(0);
              }
            }
          `}</style>
        </div>
      )}

      {/* POPUP */}
      {showPopup && hash && (
        <SuccessPopup
          open={showPopup}
          txHash={hash}
          onClose={() => setShowPopup(false)}
        />
      )}
    </div>
  )
}
