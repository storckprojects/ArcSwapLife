"use client"

import { X, ExternalLink } from "lucide-react"

type SuccessPopupProps = {
  open: boolean
  txHash: string
  onClose: () => void
}

export default function SuccessPopup({ open, txHash, onClose }: SuccessPopupProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="relative w-full max-w-md rounded-2xl bg-[#0B0F1A] p-6 shadow-xl">
        {/* Close button - only way to close */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white"
          aria-label="Close popup"
        >
          <X size={16} />
        </button>

        <div className="flex flex-col gap-4 text-center">
          <div className="text-green-400 text-lg font-semibold">Success</div>

          <p className="text-sm text-gray-400">On-chain activity recorded successfully</p>

          <div className="rounded-lg bg-[#11162A] p-3 text-left text-xs text-gray-300 break-all">
            <span className="block text-gray-400 mb-1">Transaction Hash</span>
            {txHash}
          </div>

          {/* Share - does not close */}
          <button
            onClick={() =>
              window.open(
                `https://x.com/intent/tweet?text=GM%20on%20%40ArcNetwork%20%E2%98%80%EF%B8%8F%0AOn-chain%20and%20building.%0A%23ArcNetwork%20%23GM%20%23OnChain`,
                "_blank",
              )
            }
            className="mt-2 w-full rounded-lg bg-white py-2 text-sm font-medium text-black hover:bg-gray-200"
          >
            Share on X
          </button>

          {/* ArcScan - does not close */}
          <button
            onClick={() => window.open(`https://testnet.arcscan.app/tx/${txHash}`, "_blank")}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-700 py-2 text-sm text-gray-300 hover:bg-[#11162A]"
          >
            View on ArcScan <ExternalLink size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
