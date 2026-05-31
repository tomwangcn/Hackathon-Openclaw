import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, CheckCircle2, AlertTriangle, Info, AlertCircle, FileText, ThumbsUp } from "lucide-react"
import { SdgBadge } from "@/components/SdgBadge"

const SEVERITY_CONFIG: Record<string, { label: string; icon: typeof CheckCircle2; color: string }> = {
  critical: { label: "Critical", icon: AlertCircle, color: "text-red-400" },
  high: { label: "High", icon: AlertTriangle, color: "text-orange-400" },
  medium: { label: "Medium", icon: Info, color: "text-yellow-400" },
  low: { label: "Low", icon: CheckCircle2, color: "text-zinc-400" },
}

export default function SessionReport() {
  const { id: sessionId } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState<any>(null)
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    if (!sessionId) return
    api.sessions.get(sessionId)
      .then(async (s) => {
        setSession(s)
        setAgreed(s.testerApproved || false)
        setComment(s.testerComment || "")
        const reports = await api.reports.byStudy(s.studyId)
        const ready = reports.find((r: any) => r.status === "ready")
        if (ready) {
          const full = await api.reports.get(ready.id)
          const parsed = full.reportJson ? JSON.parse(full.reportJson) : null
          setReport(parsed || full)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [sessionId])

  async function handleAgree() {
    setSubmitting(true)
    try {
      await fetch(`/api/sessions/${sessionId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ comment }),
      })
      setAgreed(true)
      setTimeout(() => navigate("/tester/dashboard"), 1500)
    } catch (err) {
      console.error("Review submission failed:", err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-400">Loading report...</p>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <FileText className="w-12 h-12 text-zinc-600 mx-auto" />
          <h2 className="text-xl font-bold text-white">Report Not Ready Yet</h2>
          <p className="text-zinc-400">Your report is still being generated. Check back soon.</p>
          <Button variant="outline" onClick={() => navigate("/tester/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const findings = report.findings || []

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/tester/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-white">{session?.study?.name || "Accessibility Study"}</h1>
          <p className="text-zinc-400 mt-1 text-sm">Your session report — please review and confirm</p>
        </div>

        <div className="flex gap-3">
          <SdgBadge sdg={10} compact />
          <SdgBadge sdg={8} compact />
        </div>

        {/* Summary */}
        {report.summary && (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-5">
              <p className="text-zinc-300 leading-relaxed">{report.summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Overall score */}
        {report.overallScore !== undefined && (
          <div className="flex items-center gap-4 p-4 rounded-lg bg-zinc-900 border border-zinc-800">
            <div className="text-4xl font-bold text-amber-400">{report.overallScore}</div>
            <div>
              <p className="text-sm font-medium text-white">Overall Accessibility Score</p>
              <p className="text-xs text-zinc-400">out of 100</p>
            </div>
          </div>
        )}

        {/* WCAG */}
        {report.wcagCompliance && (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-white">WCAG {report.wcagCompliance.level} Compliance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="text-2xl font-bold text-white">{report.wcagCompliance.passRate}%</div>
                <p className="text-xs text-zinc-400">pass rate across {report.wcagCompliance.totalChecked} criteria checked</p>
              </div>
              {report.wcagCompliance.failedCriteria?.length > 0 && (
                <div>
                  <p className="text-xs text-zinc-500 mb-2">Failed criteria:</p>
                  <div className="flex flex-wrap gap-2">
                    {report.wcagCompliance.failedCriteria.map((c: string) => (
                      <Badge key={c} variant="outline" className="text-xs text-red-400 border-red-800">{c}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Findings */}
        {findings.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">Issues Found ({findings.length})</h2>
            {findings.map((f: any, i: number) => {
              const cfg = SEVERITY_CONFIG[f.severity] || SEVERITY_CONFIG.medium
              return (
                <Card key={i} className="bg-zinc-900 border-zinc-800">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <cfg.icon className={`w-4 h-4 mt-0.5 shrink-0 ${cfg.color}`} />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-white">{f.title}</span>
                          <Badge variant="outline" className={`text-xs ${cfg.color} border-current`}>{cfg.label}</Badge>
                          {f.wcagCriteria && (
                            <Badge variant="outline" className="text-xs text-zinc-500 border-zinc-700">{f.wcagCriteria}</Badge>
                          )}
                        </div>
                        {f.description && (
                          <p className="text-xs text-zinc-400 leading-relaxed">{f.description}</p>
                        )}
                        {f.recommendation && (
                          <p className="text-xs text-amber-400/80 mt-1">→ {f.recommendation}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* SDG alignment */}
        {report.sdgAlignment && (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-white">Your Impact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-zinc-400">
              {report.sdgAlignment.sdg10 && <p>🌍 <span className="text-pink-300 font-medium">SDG 10:</span> {report.sdgAlignment.sdg10}</p>}
              {report.sdgAlignment.sdg8 && <p>🌍 <span className="text-red-300 font-medium">SDG 8:</span> {report.sdgAlignment.sdg8}</p>}
            </CardContent>
          </Card>
        )}

        {/* Review section */}
        {agreed ? (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-green-900/20 border border-green-700/40">
            <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
            <p className="text-green-300 text-sm font-medium">You've confirmed this report. Returning to dashboard...</p>
          </div>
        ) : (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-white">Confirm Your Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-zinc-400">
                Does this report accurately reflect your experience? Add any comments before confirming.
              </p>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Any additional thoughts or corrections... (optional)"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white placeholder:text-zinc-500 resize-none h-24 text-sm"
              />
              <Button
                onClick={handleAgree}
                disabled={submitting}
                className="w-full bg-green-600 hover:bg-green-700 gap-2"
              >
                <ThumbsUp className="w-4 h-4" />
                {submitting ? "Confirming..." : "Agree & Finish"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
