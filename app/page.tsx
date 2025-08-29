"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Shield, Key, Users, Fingerprint } from "lucide-react"
import { issueApiKey, type IssueApiKeyResponse } from "@/lib/apis/auth"
import { createUser, type CreateUserResponse } from "@/lib/apis/user"
import { createDid, type DidCreateResponse } from "@/lib/apis/did"
import{generateEd25519,toMultibaseBase58btc} from "@/app/did/keys"

interface UserRegistrationData {
  orgName: string
  affiliation: string
  id: string
  secret: string
}

export default function LoomWallet() {
  const [formData, setFormData] = useState<UserRegistrationData>({
    orgName: "Org1",
    affiliation: "org1.department1",
    id: "",
    secret: "",
  })

  const [apiKey, setApiKey] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // DID 관련 상태
  const [isGeneratingDid, setIsGeneratingDid] = useState(false)
  const [didResult, setDidResult] = useState<DidCreateResponse | null>(null)
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null)
  const [publicKeyMultibase, setPublicKeyMultibase] = useState("") // 지갑이 만든 공개키(multibase)

  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const res = await issueApiKey<IssueApiKeyResponse>({})
        setApiKey(res.id)
        localStorage.setItem("apiKey", res.id)
      } catch (error) {
        console.error("Error fetching API key:", error)
      }
    }
    // 항상 새로 발급
    localStorage.removeItem("apiKey")
    fetchApiKey()
  }, [])

  // 사용자 등록 + cert/privateKey 저장
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const res = await createUser<CreateUserResponse>(formData, apiKey)

      const certificateInfo = res.userIdentity?.identity.credentials.certificate
      const privateKeyInfo = res.userIdentity?.identity.credentials.privateKey

      const dbResponse = await fetch("/api/saveinfo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: formData.id,
          secret: formData.secret,
          privateKey: privateKeyInfo,
          certificate: certificateInfo,
        }),
      })

      if (!dbResponse.ok) throw new Error("Failed to save data to the database.")

      alert("사용자가 성공적으로 등록되었습니다.")
      setFormData({ orgName: "", affiliation: "", id: "", secret: "" })
    } catch (err) {
      console.error(err)
      alert("사용자 등록에 실패했습니다.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // DID 생성 (지갑이 만든 publicKeyMultibase 사용)
  const handleGenerateDid = async () => {
    setIsGeneratingDid(true)
    setMessage(null)
    setDidResult(null)

    try {
      const KeyPair = generateEd25519();
      const publicKeyMultibase = toMultibaseBase58btc(KeyPair.publicKey)
      localStorage.setItem("did_privateKey", Buffer.from(KeyPair.secretKey).toString("hex"))
      localStorage.setItem("did_publicKey", publicKeyMultibase)
      if (!publicKeyMultibase) {
        throw new Error("publicKeyMultibase를 입력(또는 지갑에서 생성)해 주세요.")
      }

      // DID 식별자: 규칙에 맞게 생성(예: id 기반). 서버 생성이면 did는 생략 가능.
      const didSuffix = formData.id || `user_${Date.now()}`
      const did = `did:fabric:fabric-network:vdr-channel:${didSuffix}`
      console.log("Generated DID:", did)
      console.log("Using publicKeyMultibase:", publicKeyMultibase)
      const resp = await createDid<DidCreateResponse>({
        did, // 서버에서 발급하면 이 필드를 빼세요.
        role: "Wallet",
        publicKeyMultibase,
        options: {}, // 필요시 컨트롤러 등 전달
      })
      
      setDidResult(resp)
      setMessage({ text: "Fabric DID가 성공적으로 생성되었습니다!", type: "success" })
    } catch (err) {
      console.error("DID generation failed:", err)
      setMessage({ text: "Fabric DID 생성에 실패했습니다.", type: "error" })
    } finally {
      setIsGeneratingDid(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">LoomWallet</h1>
              <p className="text-sm text-muted-foreground">Blockchain Certificate Management</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* User Registration Form */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  User Registration
                </CardTitle>
                <CardDescription>Create a new user and issue blockchain certificates</CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="id">User ID</Label>
                        <Input
                          id="id"
                          value={formData.id}
                          onChange={(e) => setFormData((prev) => ({ ...prev, id: e.target.value }))}
                          placeholder="Enter unique user ID"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="secret">Secret</Label>
                        <Input
                          id="secret"
                          type="password"
                          value={formData.secret}
                          onChange={(e) => setFormData((prev) => ({ ...prev, secret: e.target.value }))}
                          placeholder="Enter secret key"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                        Registering User...
                      </>
                    ) : (
                      <>
                        <Key className="w-4 h-4 mr-2" />
                        Register User & Issue Certificate
                      </>
                    )}
                  </Button>
                </form>

                {/* DID Section */}
                <div className="mt-8 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="pkmb">publicKeyMultibase (z...)</Label>
                    <Input
                      id="pkmb"
                      value={publicKeyMultibase}
                      onChange={(e) => setPublicKeyMultibase(e.target.value)}
                      placeholder="z6Mk... (지갑이 생성한 공개키 multibase)"
                    />
                  </div>

                  <Button onClick={handleGenerateDid} className="w-full" disabled={isGeneratingDid}>
                    {isGeneratingDid ? (
                      <>
                        <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                        Generating DID...
                      </>
                    ) : (
                      <>
                        <Fingerprint className="w-4 h-4 mr-2" />
                        Generate Fabric DID
                      </>
                    )}
                  </Button>

                  {message && (
                    <p className={message.type === "success" ? "text-green-600 text-sm" : "text-red-600 text-sm"}>
                      {message.text}
                    </p>
                  )}

                  {didResult?.success && (
                    <div className="mt-3 rounded border p-3 text-sm">
                      <div><b>DID</b>: {didResult.data.did}</div>
                      <div className="mt-2">
                        <b>Verification Method</b>:
                        <ul className="list-disc ml-5">
                          {didResult.data.didDocument.verificationMethod.map((vm) => (
                            <li key={vm.id}>
                              <div>ID: {vm.id}</div>
                              <div>Type: {vm.type}</div>
                              <div>Controller: {vm.controller}</div>
                              <div>publicKeyMultibase: {vm.publicKeyMultibase}</div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
                {/* /DID Section */}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
