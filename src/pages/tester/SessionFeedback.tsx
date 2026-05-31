import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Star, Send } from "lucide-react"

const AREAS = [
  { value: "navigation", label: "Navigation" },
  { value: "forms", label: "Forms & Inputs" },
  { value: "reading", label: "Reading Content" },
  { value: "visual", label: "Visual Design" },
  { value: "audio", label: "Audio/Video" },
  { value: "other", label: "Other" },
]

const FEELINGS = [
  { value: "positive", label: "😊 Positive", color: "text-green-400" },
  { value: "neutral", label: "😐 Neutral", color: "text-zinc-400" },
  { value: "frustrated", label: "😤 Frustrated", color: "text-orange-400" },
  { value: "confused", label: "😕 Confused", color: "text-yellow-400" },
  { value: "anxious", label: "😰 Anxious", color: "text-red-400" },
]

export default function SessionFeedback() {
  const { id: sessionId } = useParams()
  const navigate = useNavigate()
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [feedback, setFeedback] = useState("")
  const [hardestArea, setHardestArea] = useState("")
  const [feeling, setFeeling] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await fetch(`/api/sessions/${sessionId}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ rating, feedback, hardestArea, feeling }),
      })
      navigate("/tester/dashboard")
    } catch (err) {
      console.error("Feedback submission failed:", err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Session Complete!</h1>
          <p className="text-zinc-400 mt-2">Your feedback helps us improve.</p>
        </div>

        {/* Star rating */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Overall experience</label>
          <div className="flex gap-2 justify-center">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHoverRating(n)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`w-8 h-8 ${
                    n <= (hoverRating || rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-zinc-600"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* How did you feel */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">How did this session make you feel?</label>
          <div className="grid grid-cols-3 gap-2">
            {FEELINGS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFeeling(f.value)}
                className={`p-2 rounded-lg border text-sm transition-all ${
                  feeling === f.value
                    ? "border-amber-400 bg-amber-400/10"
                    : "border-zinc-700 bg-zinc-800/50 hover:border-zinc-500"
                } ${f.color}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hardest area */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">What was hardest?</label>
          <div className="grid grid-cols-3 gap-2">
            {AREAS.map((a) => (
              <button
                key={a.value}
                onClick={() => setHardestArea(a.value)}
                className={`p-2 rounded-lg border text-sm transition-all ${
                  hardestArea === a.value
                    ? "border-amber-400 bg-amber-400/10 text-amber-300"
                    : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-500"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Text feedback */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Additional comments</label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Anything else you'd like to share..."
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white placeholder:text-zinc-500 resize-none h-24"
          />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!rating || submitting}
          className="w-full bg-amber-500 hover:bg-amber-600"
        >
          {submitting ? "Submitting..." : "Submit Feedback"} <Send className="w-4 h-4 ml-2" />
        </Button>

        <p className="text-center text-zinc-500 text-xs">
          Thank you for making the web more accessible — SDG 10
        </p>
      </div>
    </div>
  )
}
