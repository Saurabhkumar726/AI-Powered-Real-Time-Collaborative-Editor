# Stripe Subscription & Billing Setup Guide

Follow this step-by-step guide to configure Stripe Test Mode, Products, Prices, Webhooks, and the Customer Portal for **DevCollab**.

---

## 1. Create a Stripe Account & Enable Test Mode
1. Sign up or log in at [dashboard.stripe.com](https://dashboard.stripe.com/).
2. Toggle **Test mode** ON in the top-right corner of the Stripe Dashboard.
3. Navigate to **Developers → API keys** and copy your **Secret key** (`sk_test_...`).

## 2. Create Products & Recurring Prices
Go to **Product catalog → + Add product** and create the following 4 recurring prices:

1. **Pro Monthly**:
   - Name: `DevCollab Pro`
   - Pricing model: **Recurring** — `$9.99 USD` / **Monthly**
   - Copy the Price ID (`price_...`) → `STRIPE_PRO_MONTHLY_PRICE_ID`
2. **Pro Yearly**:
   - Under `DevCollab Pro`, click **+ Add another price**
   - Pricing model: **Recurring** — `$99.00 USD` / **Yearly**
   - Copy the Price ID (`price_...`) → `STRIPE_PRO_YEARLY_PRICE_ID`
3. **Team Monthly**:
   - Name: `DevCollab Team`
   - Pricing model: **Recurring** — `$24.99 USD` / **Monthly**
   - Copy the Price ID (`price_...`) → `STRIPE_TEAM_MONTHLY_PRICE_ID`
4. **Team Yearly**:
   - Under `DevCollab Team`, click **+ Add another price**
   - Pricing model: **Recurring** — `$249.00 USD` / **Yearly**
   - Copy the Price ID (`price_...`) → `STRIPE_TEAM_YEARLY_PRICE_ID`

## 3. Configure Environment Variables
Add these keys to your `.env.local` (never commit `.env.local` to Git):

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_MONTHLY_PRICE_ID=price_...
STRIPE_PRO_YEARLY_PRICE_ID=price_...
STRIPE_TEAM_MONTHLY_PRICE_ID=price_...
STRIPE_TEAM_YEARLY_PRICE_ID=price_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 4. Run the Supabase Migration
Open the **Supabase SQL Editor** and execute:
- `supabase/migrations/009_subscriptions_and_ai_usage.sql`

This creates the `subscriptions` and `ai_usage` tables along with indexes and Row Level Security (RLS) policies.

## 5. Configure Stripe Customer Portal
1. In Stripe Dashboard, go to **Settings → Billing → Customer portal**.
2. Enable:
   - **Customers can cancel subscriptions** (recommend: cancel at end of billing period)
   - **Customers can switch plans** (add your Pro and Team products)
   - **Customers can update payment methods** and **view invoice history**
3. Save your Customer Portal settings.

## 6. Configure Webhook Endpoint
### Local Testing (Stripe CLI)
```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```
Copy the `whsec_...` signing secret printed by the CLI into `STRIPE_WEBHOOK_SECRET` in `.env.local`.

### Production Webhook
1. In Stripe Dashboard → **Developers → Webhooks → Add endpoint**.
2. Endpoint URL: `https://your-domain.com/api/stripe/webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
4. Copy the endpoint **Signing secret** (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.

## 7. Testing Checklist (Stripe Test Mode)
- **Successful Payment**: Use Stripe test card `4242 4242 4242 4242` (any future expiry, any 3-digit CVC). Verify `/pricing/success` loads and `subscriptions` updates to `plan = 'pro'` or `'team'`, `status = 'active'`.
- **Failed Payment**: Use test card `4000 0000 0000 0002` (declined) or trigger `stripe trigger invoice.payment_failed`. Verify `/settings/billing` shows `"Your payment could not be completed."` with **Try Again** and **Manage Billing**.
- **Subscription Cancellation**: Open **Manage Subscription** (`/settings/billing`) → Cancel plan. Verify `cancel_at_period_end = true` keeps paid access until `current_period_end`, and `customer.subscription.deleted` downgrades `plan = 'free'`.
- **Subscription Renewal**: Trigger `stripe trigger invoice.paid` and verify `current_period_end` advances and `status = 'active'`.
