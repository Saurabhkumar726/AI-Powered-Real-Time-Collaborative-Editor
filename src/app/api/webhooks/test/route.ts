// src/app/api/webhooks/test/route.ts
export const maxDuration = 15

export async function POST(req: Request) {
  try {
    const { url, name } = await req.json()

    if (!url) {
      return new Response('Missing webhook URL', { status: 400 })
    }

    const isDiscord = url.includes('discord.com/api/webhooks')
    const isSlack = url.includes('hooks.slack.com')

    let payload: any

    if (isDiscord) {
      payload = {
        username: 'DevCollab',
        avatar_url: 'https://cdn-icons-png.flaticon.com/512/2920/2920244.png',
        embeds: [
          {
            title: '🎉 DevCollab Webhook Connected',
            description: `Successfully configured outbound webhook for **${name || 'DevCollab Workspace'}**!`,
            color: 8140269, // Violet
            timestamp: new Date().toISOString(),
          },
        ],
      }
    } else if (isSlack) {
      payload = {
        text: `🎉 *DevCollab Webhook Connected*: Successfully verified for *${name || 'DevCollab Workspace'}*!`,
      }
    } else {
      payload = {
        event: 'test.ping',
        message: 'DevCollab Webhook test successful',
        timestamp: new Date().toISOString(),
      }
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    return Response.json({ success: res.ok, status: res.status })
  } catch (error: any) {
    console.error('Webhook test error:', error)
    return Response.json(
      { success: false, error: error.message || 'Webhook request failed' },
      { status: 500 }
    )
  }
}
