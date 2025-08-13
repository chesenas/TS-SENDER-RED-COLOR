"use client"

import { InputForm } from "@/ui/InputField"
import { useState, useMemo, useEffect } from "react"
import { chainsToTSender, tsenderAbi, erc20Abi } from "@/app/constants"
import { useChainId, useConfig, useAccount, useWriteContract } from "wagmi"
import { readContract, waitForTransactionReceipt } from "@wagmi/core" 
import { calculateTotal } from "@/utils"

export default function AirdropForm() {
    const [tokenAddress, setTokenAddress] = useState("")
    const [Recipients, setRecipients] = useState("")
    const [amounts, setAmount] = useState("")
    const chainId = useChainId()
    const config = useConfig()
    const account = useAccount()
    const total: number = useMemo(() => calculateTotal(amounts), [amounts])
    const { data: hash, isPending, writeContractAsync } = useWriteContract()
    const [tokenName, setTokenName] = useState("Unknown Token")
    const [amountWei, setAmountWei] = useState("")
    const [amountTokens, setAmountTokens] = useState("")

    useEffect(() => {
        if (amounts) {
            const weiValue = amounts.split(/[,\n]+/).find(amt => amt.trim() !== "") || "0"
            const tokenValue = Number(weiValue) / 10 ** 18
            setAmountWei(weiValue)
            setAmountTokens(tokenValue.toFixed(2)) 
        } else {
            setAmountWei("")
            setAmountTokens("")
        }

        if (tokenAddress) {
            readContract(config, {
                abi: erc20Abi,
                address: tokenAddress as `0x${string}`,
                functionName: "name",
            })
           .then((name) => {
                setTokenName(name as string)
            })
           .catch((error) => {
                console.error("获取代币名称失败:", error)
                setTokenName("Unknown Token")
            })
        } else {
            setTokenName("Unknown Token")
        }
    }, [amounts, tokenAddress, config])

    async function getApprovedAmount(tSenderAddress: string | null): Promise<number> {
        if (!tSenderAddress) {
            alert("No address found,please use a suupported chain")
            return 0 
        }
        
        const response = await readContract(config, {
            abi: erc20Abi,
            address: tokenAddress as `0x${string}`,
            functionName: "allowance",
            args: [account.address, tSenderAddress as `0x${string}`]
        })
        
        return response as number
    }

    async function handleSubmit() {
        const tSenderAddress = chainsToTSender[chainId]["tsender"]
        const approvedAmount = await getApprovedAmount(tSenderAddress)

        if (approvedAmount < total) {
            const approvalHash = await writeContractAsync({
                abi: erc20Abi,
                address: tokenAddress as `0x${string}`,
                functionName: "approve",
                args: [tSenderAddress as `0x${string}`, BigInt(total)],
            })
            const approvalReceipt = await waitForTransactionReceipt(config, {
                hash: approvalHash
            })
            console.log("Approval confirmed", approvalReceipt)

            await writeContractAsync({
                abi: tsenderAbi,
                address: tSenderAddress as `0x${string}`,
                functionName: "airdropERC20",
                args: [
                    tokenAddress,
                    Recipients.split(/[,\n]+/).map(addr => addr.trim()).filter(addr => addr !== ""),
                    amounts.split(/[,\n]+/).map(amt => amt.trim()).filter(amt => amt !== ""),
                    BigInt(total),
                ],
            })
        } else {
            await writeContractAsync({
                abi: tsenderAbi,
                address: tSenderAddress as `0x${string}`,
                functionName: "airdropERC20",
                args: [
                    tokenAddress,
                    Recipients.split(/[,\n]+/).map(addr => addr.trim()).filter(addr => addr !== ""),
                    amounts.split(/[,\n]+/).map(amt => amt.trim()).filter(amt => amt !== ""),
                    BigInt(total),
                ],
            })
        }
        console.log("tSenderAddress", tSenderAddress)
        console.log(chainId)
        console.log(tokenAddress)
        console.log(Recipients)
        console.log(amounts)
        alert("success")
    }

    return (
        <div className="flex gap-6 px-4 py-">
            <div className="w-3/11">
                <InputForm
                    label="Token Address(0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512)"
                    placeholder="0x"
                    value={tokenAddress}
                    onChange={(e) => setTokenAddress(e.target.value)}
                />
                <div className="my-4">
                    <InputForm
                        label="Recipients"
                        placeholder="0x123，0x123"
                        value={Recipients}
                        onChange={(e) => setRecipients(e.target.value)}
                        large={true}
                    />
                </div>
                <div className="my-4">
                    <InputForm
                        label="Amount"
                        placeholder="100,200"
                        value={amounts}
                        onChange={(e) => setAmount(e.target.value)}
                        large={true}
                    />
                </div>

                <div className="my-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <h4 className="text-sm font-semibold mb-2">Transaction Details</h4>
                    <div className="space-y-2">
                        <p>
                            <strong>Token Name:</strong> {tokenName}
                        </p>
                        <p>
                            <strong>Amount (wei):</strong> {amountWei}
                        </p>
                        <p>
                            <strong>Amount (tokens):</strong> {amountTokens}
                        </p>
                    </div>
                </div>

                <div className="mt-6">
                    <button 
                        onClick={handleSubmit}
                        className="
                            border-2 border-gray-500 rounded px-4 py-2
                            mx-auto block w-48 h-12 relative
                            shadow-md text-base
                            hover:shadow-lg hover:text-xl
                            hover:w-36 hover:h-10
                            hover:top-0
                            hover:rounded-xl
                            transition-all duration-500 ease-in-out
                        "
                        disabled={isPending}
                    >
                        <span className="relative -top-1 transition-all duration-300">
                            {isPending? "Processing..." : "send tokens"}
                        </span>
                    </button>
                </div>
            </div>
            <div className="w-8/11 border border-dashed border-gray-300 p-6 rounded-xl bg-white shadow-sm">
  <div className="mb-6">
    <h2 className="text-2xl font-bold text-gray-800">Airdrop Dashboard</h2>
    <p className="text-gray-500 mt-1">Track and manage your token distribution</p>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
      <h3 className="text-sm font-medium text-blue-600">Total Recipients</h3>
      <p className="text-2xl font-bold mt-1 text-gray-800">
        {Recipients.split(/[,\n]+/).filter(addr => addr.trim() !== "").length}
      </p>
      <p className="text-xs text-blue-500 mt-2">
        {Recipients ? "Ready for distribution" : "Add recipients to begin"}
      </p>
    </div>
    
    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
      <h3 className="text-sm font-medium text-green-600">Total Amount</h3>
      <p className="text-2xl font-bold mt-1 text-gray-800">
        {amountTokens || "0.00"} {tokenName === "Unknown Token" ? "Tokens" : tokenName}
      </p>
      <p className="text-xs text-green-500 mt-2">
        {amounts ? `${amountWei} wei` : "Enter amounts to calculate"}
      </p>
    </div>
    
    <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
      <h3 className="text-sm font-medium text-purple-600">Network</h3>
      <p className="text-2xl font-bold mt-1 text-gray-800">
        {chainId === 1 ? "Ethereum" : chainId === 5 ? "Goerli" : "Unknown"}
      </p>
      <p className="text-xs text-purple-500 mt-2">
        {chainsToTSender[chainId] ? "Supported Network" : "Please switch network"}
      </p>
    </div>
  </div>

  <div className="mb-8">
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-semibold text-gray-800">Distribution Preview</h3>
      <button className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
        <span>View All</span>
        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>
    </div>
    
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipient</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount ({tokenName})</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (Wei)</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(() => {
            const recipientsList = Recipients.split(/[,\n]+/).map(addr => addr.trim()).filter(addr => addr !== "")
            const amountsList = amounts.split(/[,\n]+/).map(amt => amt.trim()).filter(amt => amt !== "")
            

            const previewData = recipientsList.slice(0, 5).map((recipient, index) => ({
              recipient,
              amount: amountsList[index] ? (Number(amountsList[index]) / 10**18).toFixed(4) : "0.0000",
              amountWei: amountsList[index] || "0"
            }))
            
            if (previewData.length === 0) {
              return (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-gray-500">
                    Add recipients and amounts to see preview
                  </td>
                </tr>
              )
            }
            
            return previewData.map((item, index) => (
              <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {item.recipient.length > 12 
                    ? `${item.recipient.slice(0, 6)}...${item.recipient.slice(-4)}` 
                    : item.recipient}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.amount}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {item.amountWei.length > 10 
                    ? `${item.amountWei.slice(0, 6)}...` 
                    : item.amountWei}
                </td>
              </tr>
            ))
          })()}
        </tbody>
      </table>
    </div>
  </div>

  <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
    <div className="flex">
      <div className="flex-shrink-0">
        <svg className="h-5 w-5 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      </div>
      <div className="ml-3">
        <h3 className="text-sm font-medium text-amber-800">Airdrop Instructions</h3>
        <div className="mt-2 text-sm text-amber-700 space-y-1">
          <p>1. Ensure you're connected to a supported network</p>
          <p>2. Enter a valid ERC20 token address</p>
          <p>3. Add recipient addresses (one per line or comma-separated)</p>
          <p>4. Enter corresponding amounts in wei (one per line or comma-separated)</p>
          <p>5. Click "send tokens" to initiate the airdrop</p>
        </div>
      </div>
    </div>
  </div>


  {hash && (
    <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-green-800">Transaction In Progress</h3>
          <div className="mt-2 text-sm text-gray-700">
            <p>Transaction Hash: 
              <span className="ml-2 font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                {hash.slice(0, 10)}...{hash.slice(-6)}
              </span>
            </p>
          </div>
          <div className="mt-2">
            <a 
              href={`https://etherscan.io/tx/${hash}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-green-600 hover:bg-green-700"
            >
              View on Etherscan
              <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 6v6m0 0v6m0-6h6m-6 0H8" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  )}
</div>
        </div>
    );
}