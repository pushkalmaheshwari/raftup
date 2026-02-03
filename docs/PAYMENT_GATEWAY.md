# Payment Gateway Options for India - RaftUp

## Quick Comparison

| Gateway | Domestic Fee | International | Pool/Split Support | Connect/Marketplace | Best For |
|---------|-------------|---------------|-------------------|---------------------|----------|
| **Razorpay** | 2% | 3% | ✅ Route API | ✅ Razorpay Route | 🏆 Best overall for India |
| **Cashfree** | 1.75% | 2.75% | ✅ PaySplit | ✅ Marketplace | Lowest fees |
| **PayU** | 1.99% | 3% | ⚠️ Limited | ⚠️ Custom | Large volumes |
| **Stripe** | 2% + ₹2 | 3% | ✅ Connect | ✅ Full featured | International focus |
| **PhonePe PG** | 1.75% | ❌ | ❌ | ❌ | UPI-only apps |
| **Paytm PG** | 1.99% | 2.99% | ⚠️ Limited | ⚠️ Custom | Paytm ecosystem |

---

## 🏆 Recommendation: Razorpay (Primary) + Cashfree (Backup)

### Why Razorpay?

```
┌─────────────────────────────────────────────────────────────────┐
│                    RAZORPAY ADVANTAGES                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ✅ RAZORPAY ROUTE (Perfect for RaftUp)                         │
│  ────────────────────────────────────────                       │
│  • Split payments between platform and organizers               │
│  • Hold funds in escrow (Linked Accounts)                       │
│  • Automatic payouts to organizers                              │
│  • Refund management built-in                                   │
│                                                                  │
│  ✅ PAYMENT METHODS                                              │
│  ────────────────────────────────────────                       │
│  • UPI (PhonePe, GPay, Paytm) - Most popular in India          │
│  • Credit/Debit Cards                                           │
│  • Net Banking (50+ banks)                                      │
│  • Wallets (Paytm, Amazon Pay, etc.)                           │
│  • EMI options (for expensive trips)                            │
│  • Pay Later (Simpl, LazyPay)                                  │
│                                                                  │
│  ✅ DEVELOPER EXPERIENCE                                         │
│  ────────────────────────────────────────                       │
│  • Excellent React Native SDK                                   │
│  • Well-documented APIs                                         │
│  • Test mode with realistic flows                               │
│  • Webhooks for all events                                      │
│  • Dashboard analytics                                          │
│                                                                  │
│  ✅ COMPLIANCE                                                   │
│  ────────────────────────────────────────                       │
│  • RBI compliant                                                │
│  • PCI DSS certified                                            │
│  • GST invoicing built-in                                       │
│  • TDS handling for payouts                                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Razorpay Pricing (India)

```
┌─────────────────────────────────────────────────────────────────┐
│                    RAZORPAY PRICING                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STANDARD RATES                                                  │
│  ─────────────────                                              │
│  UPI:                    Free (0%) up to ₹2000, then 2%        │
│  Domestic Cards:         2%                                     │
│  Net Banking:            2%                                     │
│  Wallets:                2%                                     │
│  International Cards:    3%                                     │
│                                                                  │
│  ROUTE (Marketplace) - Additional                               │
│  ─────────────────────────────────                              │
│  Account creation:       Free                                   │
│  Transfers:              ₹2 per transfer                        │
│  Refunds:                Free                                   │
│                                                                  │
│  VOLUME DISCOUNTS (Negotiate at scale)                          │
│  ──────────────────────────────────────                         │
│  ₹10L+/month:            1.8%                                   │
│  ₹50L+/month:            1.5%                                   │
│  ₹1Cr+/month:            Custom                                 │
│                                                                  │
│  EXAMPLE: ₹5,000 event booking                                  │
│  ──────────────────────────────────                             │
│  Payment (UPI):          ₹0 (free under ₹2000 limit per txn)   │
│  Payment (Card):         ₹100 (2%)                              │
│  Route transfer:         ₹2                                     │
│  Net to organizer:       ₹4,898 - platform fee                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Razorpay Route: Perfect for Raft Pools

### How It Maps to RaftUp Features

```
┌─────────────────────────────────────────────────────────────────┐
│              RAZORPAY ROUTE FOR RAFT POOLS                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  RAFTUP FEATURE              RAZORPAY SOLUTION                  │
│  ───────────────────────────────────────────────                │
│                                                                  │
│  Organizer onboarding   →    Route Linked Account               │
│                              (KYC, bank details, auto-verify)   │
│                                                                  │
│  Pool contributions     →    Payment to Platform Account        │
│                              (held until release)               │
│                                                                  │
│  Escrow until event     →    Route Transfer with "on_hold"      │
│                              (release on event date)            │
│                                                                  │
│  Platform fee           →    Automatic commission deduction     │
│                              (configurable per transfer)        │
│                                                                  │
│  Organizer payout       →    Route Transfer to Linked Account   │
│                              (instant or scheduled)             │
│                                                                  │
│  Auto-refund            →    Refund API                         │
│                              (full or partial, any time)        │
│                                                                  │
│  Split payments         →    Multiple transfers from 1 payment  │
│                              (participant → platform + org)     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Implementation Example

```javascript
// 1. Onboard Organizer (Linked Account)
const createOrganizerAccount = async (organizer) => {
  const account = await razorpay.accounts.create({
    email: organizer.email,
    phone: organizer.phone,
    type: "route",
    legal_business_name: organizer.businessName,
    business_type: "individual", // or "partnership", "company"
    contact_name: organizer.name,
    profile: {
      category: "tours_and_travel",
      subcategory: "travel_agency",
      addresses: {
        registered: {
          street1: organizer.address,
          city: organizer.city,
          state: organizer.state,
          postal_code: organizer.pincode,
          country: "IN"
        }
      }
    },
    legal_info: {
      pan: organizer.pan, // Required for payouts > ₹50,000/month
      gst: organizer.gst  // Optional
    },
    bank_account: {
      ifsc_code: organizer.ifsc,
      account_number: organizer.accountNumber,
      beneficiary_name: organizer.accountName
    }
  });
  
  return account;
};

// 2. Create Payment for Pool Contribution
const createPoolPayment = async (contribution, user) => {
  const order = await razorpay.orders.create({
    amount: contribution.amount * 100, // Razorpay uses paise
    currency: "INR",
    receipt: `pool_${contribution.poolId}_${user.id}`,
    notes: {
      pool_id: contribution.poolId,
      event_id: contribution.eventId,
      user_id: user.id,
      type: "pool_contribution"
    }
  });
  
  return order;
};

// 3. Handle Payment Success - Hold in Escrow
const handlePaymentSuccess = async (payment) => {
  // Payment is automatically held in platform account
  // Record the contribution
  await db.poolContributions.update({
    where: { id: payment.notes.contribution_id },
    data: {
      status: 'paid',
      razorpay_payment_id: payment.id,
      paid_at: new Date()
    }
  });
  
  // Check if pool is fully funded
  const pool = await checkPoolStatus(payment.notes.pool_id);
  if (pool.collected >= pool.target) {
    await updatePoolStatus(pool.id, 'funded');
  }
};

// 4. Release Escrow to Organizer (on event date)
const releaseToOrganizer = async (pool, event) => {
  const organizer = await getOrganizer(event.organizerId);
  const platformFee = pool.total * 0.05; // 5% platform fee
  const organizerAmount = pool.total - platformFee;
  
  const transfer = await razorpay.transfers.create({
    account: organizer.razorpayAccountId,
    amount: organizerAmount * 100,
    currency: "INR",
    notes: {
      event_id: event.id,
      pool_id: pool.id,
      type: "organizer_payout"
    },
    // Optional: Schedule for event date
    // on_hold: true,
    // on_hold_until: eventStartTimestamp
  });
  
  return transfer;
};

// 5. Auto-Refund if Pool Not Met
const autoRefundPool = async (pool) => {
  const contributions = await db.poolContributions.findMany({
    where: { poolId: pool.id, status: 'paid' }
  });
  
  for (const contribution of contributions) {
    await razorpay.payments.refund(contribution.razorpay_payment_id, {
      amount: contribution.amountPaid * 100,
      notes: {
        reason: "pool_not_met",
        pool_id: pool.id
      }
    });
    
    await db.poolContributions.update({
      where: { id: contribution.id },
      data: { status: 'refunded', refundedAt: new Date() }
    });
  }
  
  await updatePoolStatus(pool.id, 'refunded');
};
```

### React Native Integration

```javascript
// RazorpayCheckout.js
import RazorpayCheckout from 'react-native-razorpay';

const PaymentButton = ({ order, user, onSuccess, onFailure }) => {
  const handlePayment = async () => {
    const options = {
      description: 'Pool Contribution - Weekend Rafting',
      image: 'https://raftup.app/logo.png',
      currency: order.currency,
      key: RAZORPAY_KEY_ID,
      amount: order.amount,
      name: 'RaftUp',
      order_id: order.id,
      prefill: {
        email: user.email,
        contact: user.phone,
        name: user.name
      },
      theme: { color: '#0077B6' },
      // Enable all payment methods
      config: {
        display: {
          blocks: {
            utib: { // UPI
              name: "Pay using UPI",
              instruments: [
                { method: "upi", flows: ["qr", "collect", "intent"] }
              ]
            },
            other: {
              name: "Other methods",
              instruments: [
                { method: "card" },
                { method: "netbanking" },
                { method: "wallet" }
              ]
            }
          },
          sequence: ["block.utib", "block.other"],
          preferences: { show_default_blocks: false }
        }
      }
    };

    try {
      const data = await RazorpayCheckout.open(options);
      // Payment successful
      await verifyPayment(data);
      onSuccess(data);
    } catch (error) {
      onFailure(error);
    }
  };

  return (
    <TouchableOpacity style={styles.payButton} onPress={handlePayment}>
      <Text style={styles.payText}>Pay ₹{order.amount / 100}</Text>
    </TouchableOpacity>
  );
};
```

---

## Alternative: Cashfree (Lowest Fees)

If cost is the primary concern, Cashfree offers:

```
┌─────────────────────────────────────────────────────────────────┐
│                    CASHFREE ADVANTAGES                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  💰 PRICING (Lower than Razorpay)                               │
│  ─────────────────────────────────                              │
│  UPI:                    1.75%                                  │
│  Domestic Cards:         1.75%                                  │
│  Net Banking:            1.75%                                  │
│  International:          2.75%                                  │
│                                                                  │
│  ✅ CASHFREE PAYSPLIT (Marketplace)                             │
│  ──────────────────────────────────                             │
│  • Similar to Razorpay Route                                    │
│  • Vendor onboarding with KYC                                   │
│  • Split payments                                               │
│  • Scheduled payouts                                            │
│                                                                  │
│  ⚠️ CONSIDERATIONS                                               │
│  ─────────────────                                              │
│  • Less popular SDK (fewer community resources)                 │
│  • Dashboard less intuitive than Razorpay                       │
│  • Support response slower                                      │
│  • Fewer payment method options                                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Fee Comparison: ₹10 Lakh Monthly Volume

| Gateway | UPI (60%) | Cards (30%) | NetBanking (10%) | Route/Split | **Total Fees** |
|---------|-----------|-------------|------------------|-------------|----------------|
| **Razorpay** | ₹0* | ₹6,000 | ₹2,000 | ₹1,000 | **₹9,000** |
| **Cashfree** | ₹10,500 | ₹5,250 | ₹1,750 | ₹500 | **₹18,000** |
| **Stripe** | N/A | ₹6,000 | N/A | ₹2,000 | **₹8,000+** |

*Razorpay UPI is free for transactions under ₹2000 (most pool contributions)

---

## Updated Architecture with Razorpay

```
┌─────────────────────────────────────────────────────────────────┐
│                 PAYMENT FLOW WITH RAZORPAY                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐                                               │
│  │  PARTICIPANT │                                               │
│  │   (Member)   │                                               │
│  └──────┬───────┘                                               │
│         │                                                        │
│         │ 1. Contribute to Pool                                 │
│         ▼                                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                 RAZORPAY CHECKOUT                         │   │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐            │   │
│  │  │  UPI   │ │  Card  │ │  Bank  │ │ Wallet │            │   │
│  │  │ (Free) │ │  (2%)  │ │  (2%)  │ │  (2%)  │            │   │
│  │  └────────┘ └────────┘ └────────┘ └────────┘            │   │
│  └──────────────────────┬───────────────────────────────────┘   │
│                         │                                        │
│                         │ 2. Payment Captured                   │
│                         ▼                                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              RAFTUP PLATFORM ACCOUNT                      │   │
│  │              (Escrow / Holding)                           │   │
│  │                                                           │   │
│  │  Pool: Weekend Rafting                                    │   │
│  │  Status: COLLECTING                                       │   │
│  │  ████████████░░░░░ ₹15,000 / ₹20,000                     │   │
│  └──────────────────────┬───────────────────────────────────┘   │
│                         │                                        │
│         ┌───────────────┴───────────────┐                       │
│         │                               │                        │
│         ▼                               ▼                        │
│  ┌─────────────────┐           ┌─────────────────┐              │
│  │  EVENT STARTS   │           │  POOL NOT MET   │              │
│  │  (Success Path) │           │  (Refund Path)  │              │
│  └────────┬────────┘           └────────┬────────┘              │
│           │                             │                        │
│           │ 3a. Route Transfer          │ 3b. Refund API        │
│           ▼                             ▼                        │
│  ┌─────────────────┐           ┌─────────────────┐              │
│  │   ORGANIZER     │           │   PARTICIPANTS  │              │
│  │ Linked Account  │           │ Original Method │              │
│  │                 │           │                 │              │
│  │ ₹19,000         │           │ Full refunds    │              │
│  │ (minus 5% fee)  │           │                 │              │
│  └─────────────────┘           └─────────────────┘              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Final Recommendation

```
┌─────────────────────────────────────────────────────────────────┐
│                    RECOMMENDED SETUP                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  PRIMARY: Razorpay + Route                                      │
│  ─────────────────────────                                      │
│  • Best developer experience in India                           │
│  • UPI free for small transactions (most pool contributions)    │
│  • Route handles marketplace complexity                         │
│  • Excellent React Native SDK                                   │
│  • Strong compliance (RBI, GST, TDS)                           │
│                                                                  │
│  FALLBACK: Cashfree PaySplit                                    │
│  ──────────────────────────                                     │
│  • Lower fees if Razorpay becomes expensive at scale           │
│  • Keep integration modular for easy switch                    │
│                                                                  │
│  INTERNATIONAL (Future):                                        │
│  ────────────────────────                                       │
│  • Add Stripe for international tourists booking trips         │
│  • Razorpay handles INR, Stripe handles USD/EUR/GBP           │
│                                                                  │
│  COST ESTIMATE (₹10L monthly volume):                          │
│  ─────────────────────────────────────                         │
│  Razorpay fees:          ~₹9,000/month                         │
│  Platform revenue (5%):  ₹50,000/month                         │
│  Net margin:             ₹41,000/month ✅                       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Migration: Stripe → Razorpay in Spec

Changes needed in the specification:

| Component | Stripe Term | Razorpay Term |
|-----------|-------------|---------------|
| Marketplace | Stripe Connect | Razorpay Route |
| Vendor Account | Connected Account | Linked Account |
| Payment Intent | PaymentIntent | Order |
| Escrow | Manual hold | Transfer with on_hold |
| Payout | Transfer | Route Transfer |
| Webhook Events | payment_intent.succeeded | payment.captured |

The Fintech Agent tasks remain the same, just using Razorpay APIs instead of Stripe.
