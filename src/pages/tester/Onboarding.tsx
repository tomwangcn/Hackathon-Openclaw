import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Brain, Smartphone, ArrowRight, ArrowLeft, Check } from "lucide-react"

const ND_OPTIONS = [
  { value: "adhd", label: "ADHD", emoji: "⚡" },
  { value: "autism", label: "Autism", emoji: "🧩" },
  { value: "dyslexia", label: "Dyslexia", emoji: "📖" },
  { value: "dyspraxia", label: "Dyspraxia", emoji: "🎯" },
  { value: "dyscalculia", label: "Dyscalculia", emoji: "🔢" },
  { value: "tourette", label: "Tourette's", emoji: "💫" },
  { value: "anxiety", label: "Anxiety", emoji: "🌊" },
  { value: "ocd", label: "OCD", emoji: "🔄" },
  { value: "other", label: "Other", emoji: "✨" },
]

const ASSISTIVE_TECH = [
  { value: "screen_reader", label: "Screen Reader" },
  { value: "magnifier", label: "Screen Magnifier" },
  { value: "voice_control", label: "Voice Control" },
  { value: "switch_device", label: "Switch Device" },
  { value: "eye_tracker", label: "Eye Tracker" },
  { value: "keyboard_only", label: "Keyboard Only" },
  { value: "none", label: "None" },
]

const DEVICES = [
  { value: "desktop", label: "Desktop/Laptop" },
  { value: "mobile", label: "Mobile Phone" },
  { value: "tablet", label: "Tablet" },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    ndCategories: [] as string[],
    diagnosticStatus: "",
    assistiveTech: [] as string[],
    devices: [] as string[],
  })

  const toggleArray = (key: "ndCategories" | "assistiveTech" | "devices", value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((v) => v !== value)
        : [...prev[key], value],
    }))
  }

  const handleSubmit = async () => {
    setSaving(true)
    try {
      await fetch("/api/auth/onboard", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(form),
      })
      navigate("/tester/dashboard")
    } catch (err) {
      console.error("Onboarding failed:", err)
    } finally {
      setSaving(false)
    }
  }

  const steps = [
    // Step 0: Your Brain
    <div key="brain" className="space-y-6">
      <div className="text-center mb-8">
        <Brain className="w-12 h-12 text-amber-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white">Your Brain</h2>
        <p className="text-zinc-400 mt-2">
          Help us match you with the right testing opportunities.
          <br />
          <span className="text-xs">All information is confidential and optional.</span>
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-3">
          Neurodivergent profile (select all that apply)
        </label>
        <div className="grid grid-cols-3 gap-3">
          {ND_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => toggleArray("ndCategories", opt.value)}
              className={`p-3 rounded-lg border text-sm text-left transition-all ${
                form.ndCategories.includes(opt.value)
                  ? "border-amber-400 bg-amber-400/10 text-amber-300"
                  : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-500"
              }`}
            >
              <span className="text-lg mr-2">{opt.emoji}</span>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-3">Diagnostic status</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: "formal", label: "Formally diagnosed" },
            { value: "self", label: "Self-identified" },
            { value: "awaiting", label: "Awaiting assessment" },
            { value: "prefer_not", label: "Prefer not to say" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setForm((p) => ({ ...p, diagnosticStatus: opt.value }))}
              className={`p-3 rounded-lg border text-sm transition-all ${
                form.diagnosticStatus === opt.value
                  ? "border-amber-400 bg-amber-400/10 text-amber-300"
                  : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-500"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>,

    // Step 1: Your Setup
    <div key="setup" className="space-y-6">
      <div className="text-center mb-8">
        <Smartphone className="w-12 h-12 text-amber-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white">Your Setup</h2>
        <p className="text-zinc-400 mt-2">What devices and tools do you use?</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-3">Devices</label>
        <div className="grid grid-cols-3 gap-3">
          {DEVICES.map((d) => (
            <button
              key={d.value}
              onClick={() => toggleArray("devices", d.value)}
              className={`p-4 rounded-lg border text-sm text-center transition-all ${
                form.devices.includes(d.value)
                  ? "border-amber-400 bg-amber-400/10 text-amber-300"
                  : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-500"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-3">
          Assistive technology (select all that apply)
        </label>
        <div className="grid grid-cols-2 gap-3">
          {ASSISTIVE_TECH.map((a) => (
            <button
              key={a.value}
              onClick={() => toggleArray("assistiveTech", a.value)}
              className={`p-3 rounded-lg border text-sm text-left transition-all ${
                form.assistiveTech.includes(a.value)
                  ? "border-amber-400 bg-amber-400/10 text-amber-300"
                  : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-500"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>,
  ]

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all ${
                i <= step ? "bg-amber-400" : "bg-zinc-700"
              }`}
            />
          ))}
        </div>

        {/* Step content */}
        {steps[step]}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="border-zinc-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>

          {step < steps.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} className="bg-amber-500 hover:bg-amber-600">
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={saving} className="bg-amber-500 hover:bg-amber-600">
              {saving ? "Saving..." : "Complete"} <Check className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>

        <p className="text-center text-zinc-500 text-xs mt-6">
          Contributing to UN SDG 10: Reduced Inequalities
        </p>
      </div>
    </div>
  )
}
