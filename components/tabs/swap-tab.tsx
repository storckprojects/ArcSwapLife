"use client"

import { useState, useEffect } from "react"
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { parseUnits } from "viem"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TOKENS, SWAP_ROUTER, SWAP_ROUTER_ABI, ERC20_ABI } from "@/lib/wagmi-config"
import { ArrowDownUp, Loader2 } from "lucide-react"

type TokenType = "USDC" | "EURC"

export function SwapTab() {
  const { isConnected } = useAccount()
  const [fromToken, setFromToken] = useState<TokenType>("USDC")
  const [toToken, setToToken] = useState<TokenType>("EURC")
  const [fromAmount, setFromAmount] = useState("")
  const [toAmount, setToAmount] = useState("")
  const [step, setStep] = useState<"idle" | "approving" | "swapping">("idle")

  const { writeContract, data: hash, isPending } = useWriteContract()

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  // Mock exchange rate (1:1 for stablecoins with small spread)
  const rate = 0.998

  useEffect(() => {
    if (fromAmount) {
      const calculated = (Number.parseFloat(fromAmount) * rate).toFixed(2)
      setToAmount(calculated)
    } else {
      setToAmount("")
    }
  }, [fromAmount])

  const handleInverse = () => {
    setFromToken(toToken)
    setToToken(fromToken)
    setFromAmount(toAmount)
    setToAmount(fromAmount)
  }

  const handleSwap = async () => {
    if (!fromAmount || Number.parseFloat(fromAmount) <= 0) return

    try {
      setStep("approving")

      // First approve the swap router
      writeContract({
        address: TOKENS[fromToken],
        abi: ERC20_ABI,
        functionName: "approve",
        args: [SWAP_ROUTER, parseUnits(fromAmount, 6)],
      })
    } catch (error) {
      console.error("Swap failed:", error)
      setStep("idle")
    }
  }

  // Handle transaction success
  useEffect(() => {
    if (isSuccess && hash) {
      if (step === "approving") {
        // After approval, execute swap
        setStep("swapping")
        writeContract({
          address: SWAP_ROUTER,
          abi: SWAP_ROUTER_ABI,
          functionName: "swap",
          args: [
            TOKENS[fromToken],
            TOKENS[toToken],
            parseUnits(fromAmount, 6),
            parseUnits((Number.parseFloat(toAmount) * 0.99).toFixed(2), 6), // 1% slippage
          ],
        })
      } else if (step === "swapping") {
        setStep("idle")
        setFromAmount("")
        setToAmount("")
      }
    }
  }, [isSuccess, hash, step, fromToken, toToken, fromAmount, toAmount, writeContract])

  const isLoading = isPending || isConfirming

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold text-foreground">Swap</h2>
        <p className="text-muted-foreground text-sm">Exchange USDC ↔ EURC on Arc Network</p>
      </div>

      <div className="space-y-3">
        {/* From Input */}
        <div className="p-4 rounded-xl bg-secondary/50 border border-border space-y-2">
          <label className="text-xs text-muted-foreground">From</label>
          <div className="flex gap-3">
            <Input
              type="number"
              placeholder="0.00"
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              className="flex-1 text-2xl font-medium bg-transparent border-0 p-0 focus-visible:ring-0 text-foreground placeholder:text-muted-foreground"
            />
            <Select value={fromToken} onValueChange={(v) => setFromToken(v as TokenType)}>
              <SelectTrigger className="w-28 bg-secondary border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USDC">USDC</SelectItem>
                <SelectItem value="EURC">EURC</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Inverse Button */}
        <div className="flex justify-center -my-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleInverse}
            className="rounded-full bg-secondary border border-border hover:bg-accent"
          >
            <ArrowDownUp className="h-4 w-4 text-foreground" />
          </Button>
        </div>

        {/* To Input */}
        <div className="p-4 rounded-xl bg-secondary/50 border border-border space-y-2">
          <label className="text-xs text-muted-foreground">To</label>
          <div className="flex gap-3">
            <Input
              type="number"
              placeholder="0.00"
              value={toAmount}
              readOnly
              className="flex-1 text-2xl font-medium bg-transparent border-0 p-0 focus-visible:ring-0 text-foreground placeholder:text-muted-foreground"
            />
            <Select value={toToken} onValueChange={(v) => setToToken(v as TokenType)}>
              <SelectTrigger className="w-28 bg-secondary border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USDC">USDC</SelectItem>
                <SelectItem value="EURC">EURC</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Rate Display */}
        {fromAmount && (
          <p className="text-center text-sm text-muted-foreground">
            1 {fromToken} = {rate} {toToken}
          </p>
        )}
      </div>

      <Button
        onClick={handleSwap}
        disabled={!isConnected || !fromAmount || Number.parseFloat(fromAmount) <= 0 || isLoading}
        className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            {step === "approving" ? "Approving..." : "Swapping..."}
          </span>
        ) : !isConnected ? (
          "Connect Wallet"
        ) : (
          "Swap"
        )}
      </Button>
    </div>
  )
}
