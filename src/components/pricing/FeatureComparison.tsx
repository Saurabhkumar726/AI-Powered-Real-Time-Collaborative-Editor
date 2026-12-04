// src/components/pricing/FeatureComparison.tsx
import React from 'react'
import { Check, Minus } from 'lucide-react'

const ROWS = [
  { feature: 'Collaborative Documents', free: '3 docs', pro: 'Unlimited', team: 'Unlimited' },
  { feature: 'Real-Time Yjs CRDT Editing', free: true, pro: true, team: true },
  { feature: 'AI Requests Allowance', free: '5 / day', pro: '500 / month', team: 'Unlimited' },
  { feature: 'Version History & Diffs', free: false, pro: true, team: true },
  { feature: 'Export (Markdown / PDF / TXT)', free: false, pro: true, team: true },
  { feature: 'Advanced Sharing (Passcode & Expiry)', free: false, pro: true, team: true },
  { feature: 'Team Workspaces & Permissions', free: false, pro: false, team: true },
  { feature: 'Admin Controls & Audit Logs', free: false, pro: false, team: true },
  { feature: 'Team Billing & Portal', free: false, pro: false, team: true },
  { feature: 'Support Level', free: 'Community', pro: 'Priority', team: 'Priority' },
]

function renderCell(val: boolean | string) {
  if (typeof val === 'string') {
    return <span className="text-xs font-medium text-gray-800 dark:text-gray-200">{val}</span>
  }
  if (val) {
    return <Check className="w-4 h-4 text-emerald-500 mx-auto" aria-label="Included" />
  }
  return <Minus className="w-4 h-4 text-gray-300 dark:text-gray-700 mx-auto" aria-label="Not included" />
}

export default function FeatureComparison() {
  return (
    <section aria-labelledby="comparison-heading" className="mt-20">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2 id="comparison-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Compare Plans & Capabilities
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          Every tier includes real-time CRDT synchronization. Upgrade for higher AI quotas and enterprise governance.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <table className="w-full text-left border-collapse min-w-[540px]">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/80">
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Feature
              </th>
              <th className="p-4 text-xs font-bold text-center text-gray-900 dark:text-gray-100">Free</th>
              <th className="p-4 text-xs font-bold text-center text-violet-600 dark:text-violet-400">Pro</th>
              <th className="p-4 text-xs font-bold text-center text-gray-900 dark:text-gray-100">Team</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {ROWS.map((row) => (
              <tr key={row.feature} className="hover:bg-gray-50/60 dark:hover:bg-gray-800/40 transition-colors">
                <td className="p-4 text-xs font-medium text-gray-800 dark:text-gray-200">
                  {row.feature}
                </td>
                <td className="p-4 text-center">{renderCell(row.free)}</td>
                <td className="p-4 text-center bg-violet-50/20 dark:bg-violet-950/10">{renderCell(row.pro)}</td>
                <td className="p-4 text-center">{renderCell(row.team)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
