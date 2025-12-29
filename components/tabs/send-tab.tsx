"use client"

import { useState } from "react"
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { parseUnits, isAddress } from "viem"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TOKENS, ERC20_ABI } from "@/lib/wagmi-config"
import { Loader2 } from "lucide-react"

type TokenType = "USDC" | "EURC"

export function SendTab() {
  const { isConnected } = useAccount()
  const [token, setToken] = useState<TokenType>("USDC")
  const [recipient, setRecipient] = useState("")
  const [amount, setAmount] = useState("")
  const [completedTxHash, setCompletedTxHash] = useState<string | null>(null)

  const { writeContract, data: hash, isPending } = useWriteContract()

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  const handleSend = async () => {
    if (!recipient || !amount || !isAddress(recipient)) return

    try {
      writeContract({
        address: TOKENS[token],
        abi: ERC20_ABI,
        functionName: "transfer",
        args: [recipient as `0x${string}`, parseUnits(amount, 6)],
      })
    } catch (error) {
      console.error("Send failed:", error)
    }
  }

  if (isSuccess && hash && completedTxHash !== hash) {
    setCompletedTxHash(hash)
    setRecipient("")
    setAmount("")
  }

  const isLoading = isPending || isConfirming
  const isValidRecipient = recipient ? isAddress(recipient) : true

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold text-foreground">Send</h2>
        <p className="text-muted-foreground text-sm">Transfer USDC or EURC to any address</p>
      </div>

      <div className="space-y-4">
        {/* Token Selector */}
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Token</label>
          <Select value={token} onValueChange={(v) => setToken(v as TokenType)}>
            <SelectTrigger className="w-full bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USDC">USDC</SelectItem>
              <SelectItem value="EURC">EURC</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Recipient Address */}
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Recipient Address</label>
          <Input
            placeholder="0x..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className={`bg-secondary border-border font-mono text-foreground placeholder:text-muted-foreground ${
              !isValidRecipient ? "border-destructive" : ""
            }`}
          />
          {!isValidRecipient && <p className="text-xs text-destructive">Invalid address</p>}
        </div>

        {/* Amount */}
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Amount</label>
          <div className="relative">
            <Input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-secondary border-border pr-16 text-foreground placeholder:text-muted-foreground"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{token}</span>
          </div>
        </div>
      </div>

      <Button
        onClick={handleSend}
        disabled={
          !isConnected || !recipient || !amount || !isValidRecipient || Number.parseFloat(amount) <= 0 || isLoading
        }
        className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            {isPending ? "Confirm in wallet..." : "Sending..."}
          </span>
        ) : !isConnected ? (
          "Connect Wallet"
        ) : (
          "Send"
        )}
      </Button>
    </div>
  )
}
