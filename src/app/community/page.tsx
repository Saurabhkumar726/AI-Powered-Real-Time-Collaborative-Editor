// src/app/community/page.tsx
import React from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Users, MessageSquare, Sparkles, ArrowRight } from 'lucide-react'

export default function CommunityPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <Users className="w-3.5 h-3.5" />
            <span>DevCollab Community</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">
            Connect with Builders & Contributors
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Share templates, request features, and collaborate with engineers using DevCollab worldwide.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: MessageSquare,
              title: 'Feature Discussions',
              desc: 'Propose new AI utilities, editor blocks, or integrations and vote on upcoming roadmap items.',
              href: '/roadmap',
              cta: 'View Roadmap',
            },
            {
              icon: Sparkles,
              title: 'Template Showcase',
              desc: 'Share RFCs, PRDs, Sprint Retrospectives, and Architecture Decision Records with the community.',
              href: '/features',
              cta: 'Explore Features',
            },
            {
              icon: Users,
              title: 'Contributor Support',
              desc: 'Need help setting up Supabase pgvector or Yjs Realtime channels locally? Reach out anytime.',
              href: '/contact',
              cta: 'Contact Team',
            },
          ].map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col"
              >
                <Icon className="w-6 h-6 text-violet-600 dark:text-violet-400 mb-3" />
                <h2 className="text-base font-bold mb-2">{card.title}</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed flex-1 mb-4">
                  {card.desc}
                </p>
                <Link
                  href={card.href}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )
          })}
        </div>
      </section>
    </MarketingShell>
  )
}
