interface SdgBadgeProps {
  sdg: 8 | 10
  compact?: boolean
}

const SDG_DATA = {
  8: {
    title: "Decent Work & Economic Growth",
    description: "Fair compensation for neurodivergent accessibility expertise",
    color: "bg-red-900/30 border-red-700/50 text-red-300",
    number: "SDG 8",
  },
  10: {
    title: "Reduced Inequalities",
    description: "Removing digital barriers for neurodivergent users",
    color: "bg-pink-900/30 border-pink-700/50 text-pink-300",
    number: "SDG 10",
  },
}

export function SdgBadge({ sdg, compact = false }: SdgBadgeProps) {
  const data = SDG_DATA[sdg]

  if (compact) {
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded text-xs border ${data.color}`}>
        🌍 {data.number}
      </span>
    )
  }

  return (
    <div className={`rounded-lg border p-4 ${data.color}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">🌍</span>
        <span className="font-semibold text-sm">{data.number}: {data.title}</span>
      </div>
      <p className="text-xs opacity-80">{data.description}</p>
    </div>
  )
}
