"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ConnectWallet } from "@/components/connect-wallet"
import { DailyGmTab } from "@/components/tabs/daily-gm-tab"
import { SwapTab } from "@/components/tabs/swap-tab"
import { SendTab } from "@/components/tabs/send-tab"
import { Twitter, Linkedin } from "lucide-react"
import Image from "next/image"
import { useWriteContract } from "wagmi"

const FAUCET_CONTRACT = "0xd7c8831296516fdd0Bd117D881f97A316D8d27aD"
const COOLDOWN_MS = 60 * 60 * 1000

const FAUCET_ABI = [
  { inputs: [], name: "claimUSDC", outputs: [], stateMutability: "nonpayable", type: "function" },
]

function formatTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${h}h ${m}m ${s}s`
}

export function ArcSwapLife() {
  const [activeTab, setActiveTab] = useState("swap")
  const [showOptions, setShowOptions] = useState(false)

  const [usdcLeft, setUsdcLeft] = useState(0)

  const { writeContractAsync, isLoading } = useWriteContract()

  useEffect(() => {
    const update = () => {
      const now = Date.now()

      const lastUSDC = Number(localStorage.getItem("lastClaimUSDC") || 0)

      setUsdcLeft(Math.max(0, lastUSDC + COOLDOWN_MS - now))
    }

    update()
    const i = setInterval(update, 1000)
    return () => clearInterval(i)
  }, [])

  const claimUSDC = async () => {
    await writeContractAsync({
      address: FAUCET_CONTRACT,
      abi: FAUCET_ABI,
      functionName: "claimUSDC",
    })

    localStorage.setItem("lastClaimUSDC", Date.now().toString())
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Image
            src="/images/logoooooooooooooooooooooooooooooo.jpg"
            alt="ArcSwapLife Logo"
            width={40}
            height={40}
            className="rounded-lg"
          />
          <div className="flex items-baseline gap-2">
            <h1 className="text-2xl font-bold">ArcSwapLife</h1>
            <span className="text-xs text-muted-foreground">by_storck</span>
          </div>
        </div>
        <div className="ml-12">
          <ConnectWallet />
        </div>
      </div>

      <Card className="w-full max-w-md shadow-2xl">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4">
            <TabsTrigger value="dailygm">Daily GM</TabsTrigger>
            <TabsTrigger value="swap">Swap</TabsTrigger>
            <TabsTrigger value="send">Send</TabsTrigger>
            <TabsTrigger value="faucet">Claim</TabsTrigger>
          </TabsList>

          <div className="p-6">
            <TabsContent value="dailygm"><DailyGmTab /></TabsContent>
            <TabsContent value="swap"><SwapTab /></TabsContent>
            <TabsContent value="send"><SendTab /></TabsContent>

            <TabsContent value="faucet">
              <div className="flex flex-col items-center gap-4 py-8">
                {!showOptions && (
                  <Button className="h-20 w-56 text-xl" onClick={() => setShowOptions(true)}>
                    Claim Faucet
                  </Button>
                )}

                {showOptions && (
                  <Button
                    className="w-56"
                    disabled={usdcLeft > 0 || isLoading}
                    onClick={claimUSDC}
                  >
                    {usdcLeft > 0
                      ? `USDC available in ${formatTime(usdcLeft)}`
                      : "Claim 100 USDC"}
                  </Button>
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </Card>

      <p className="mt-6 text-xs text-muted-foreground">Powered by Arc Network</p>

      <footer className="mt-4 flex gap-3">
        <a href="https://x.com/arc" target="_blank"><Twitter size={16} /></a>
        <a href="https://www.linkedin.com/company/arcnetwork/posts/" target="_blank"><Linkedin size={16} /></a>
      </footer>
    </div>
  )
}