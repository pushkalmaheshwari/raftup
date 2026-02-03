# RaftUp - Complete Product Specification v2.1

## Executive Summary

**RaftUp** is a cross-platform social ecosystem for river rafting that bridges the gap between professional organizers and the rafting community through high-reliability tools for event management, **safety**, and group finance.

### Tech Stack Summary
| Layer | Technology |
|-------|------------|
| Frontend | React Native + Expo (iOS, Android, Web) |
| Offline DB | WatermelonDB |
| Backend | Fastify on Supabase Edge Functions |
| Database | Supabase PostgreSQL + RLS |
| Payments | **Razorpay + Route** |
| Maps | Mapbox |
| Storage | Cloudflare R2 |
| SMS/Alerts | Twilio |

---

## 1. Core Pillars

### 1.1 🛡️ Safety First (Offline-Capable)

River rafting happens in remote areas with poor connectivity—safety features MUST work offline.

#### USGS Water Alert System
```
┌─────────────────────────────────────────────────────────────┐
│                 RIVER CONDITIONS DASHBOARD                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Rishikesh - Shivpuri Section                               │
│  Last Updated: 5 min ago (cached offline)                   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  FLOW RATE                    SAFETY LEVEL          │    │
│  │  ████████████░░░░░            🟡 MODERATE           │    │
│  │  2,450 cumecs                                       │    │
│  │  ▲ +15% from yesterday                              │    │
│  │                                                      │    │
│  │  Recommended: Class III+ experience                 │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ⚠️ ACTIVE ALERTS                                           │
│  • High water advisory until Aug 18                         │
│  • New strainer reported at KM 12.3 (2 days ago)           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Data Sources**:
- India-WRIS (Water Resources Information System)
- CWC (Central Water Commission) flood alerts
- IMD Weather forecasts
- Crowdsourced hazard reports

#### Digital Liability Waivers
- Mandatory e-signature before event confirmation
- Stored with timestamp and IP (legal compliance)
- Offline-capable: Sign on device, sync when connected
- Auto-reminder 48h before event if not signed

#### Emergency Heartbeat System
```
┌───────────────────────────────────────────────────────────────┐
│                    SAFETY HEARTBEAT FLOW                       │
├───────────────────────────────────────────────────────────────┤
│                                                                │
│   [Trip Starts] → Organizer taps "Start Trip"                 │
│         │                                                      │
│         ▼                                                      │
│   Expected end: start + duration + 2hr buffer                  │
│         │                                                      │
│         ├──────────────────────────────────┐                   │
│         ▼                                  ▼                   │
│   [Trip Ends OK]                   [Buffer Expires]            │
│   "Close Trip" tapped              No close received           │
│         │                                  │                   │
│         ▼                                  ▼                   │
│   ✅ Stats updated              ⚠️ ALERT SEQUENCE             │
│                                    │                           │
│                                    ├─▶ SMS to Organizer        │
│                                    ├─▶ +30min: Emergency Contact│
│                                    └─▶ +1hr: All Participants  │
│                                                                │
└───────────────────────────────────────────────────────────────┘
```

#### Crowdsourced Hazard Reporting
```
┌─────────────────────────────────────────┐
│         REPORT HAZARD                   │
├─────────────────────────────────────────┤
│                                         │
│  📍 Drop pin on map or use current GPS  │
│                                         │
│  Hazard Type:                           │
│  ○ Strainer (fallen tree)              │
│  ○ New rapid/hydraulic                 │
│  ● Rock/boulder                        │
│  ○ Debris                              │
│  ○ Other                               │
│                                         │
│  Severity: [🟢 Low] [🟡 Med] [🔴 High] │
│                                         │
│  📸 Add Photo (works offline)           │
│                                         │
│  [Submit Report]                        │
│                                         │
└─────────────────────────────────────────┘
```

---

### 1.2 💰 Financial System (Razorpay)

#### Why Razorpay for India

| Feature | Razorpay | Benefit |
|---------|----------|---------|
| **UPI** | Free under ₹2000 | Most contributions are free |
| **Route** | Built-in marketplace | Perfect for organizer payouts |
| **Compliance** | RBI, GST, TDS | No manual work |
| **SDK** | React Native ready | Fast integration |

#### Payment Methods Supported
```
┌─────────────────────────────────────────────────────────────┐
│                 RAZORPAY CHECKOUT                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│  │   UPI   │ │  Cards  │ │ NetBank │ │ Wallets │           │
│  │  FREE*  │ │   2%    │ │   2%    │ │   2%    │           │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘           │
│                                                              │
│  UPI Apps: GPay, PhonePe, Paytm, BHIM                       │
│  Cards: Visa, Mastercard, RuPay, Amex                       │
│  Banks: 50+ supported                                        │
│  Wallets: Paytm, Amazon Pay, Mobikwik                       │
│  EMI: Available for trips > ₹3000                           │
│                                                              │
│  *Free for transactions under ₹2000                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

#### Razorpay Route: Organizer Marketplace

```
┌─────────────────────────────────────────────────────────────┐
│              ORGANIZER ONBOARDING (ROUTE)                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Step 1: Basic Details                                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Business Name: [River Rapids Adventures        ]    │   │
│  │ Contact Name:  [Rahul Sharma                   ]    │   │
│  │ Email:         [rahul@riverrapids.in           ]    │   │
│  │ Phone:         [+91 98765 43210                ]    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  Step 2: KYC Documents                                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ PAN Card:      [ABCDE1234F    ] ✅ Verified        │   │
│  │ GST Number:    [Optional      ]                     │   │
│  │ Aadhaar:       [Linked        ] ✅ Verified        │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  Step 3: Bank Account                                       │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Account Name:  [Rahul Sharma                   ]    │   │
│  │ Account No:    [XXXXXXXX1234                   ]    │   │
│  │ IFSC Code:     [HDFC0001234                    ]    │   │
│  │ Bank:          [HDFC Bank - Auto detected      ]    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  [Complete Setup →]                                         │
│                                                              │
│  ℹ️ Payouts processed within 2-3 business days             │
│  ℹ️ TDS deducted automatically as per IT rules             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

#### Enhanced "Raft Pool" System

```
┌─────────────────────────────────────────────────────────────┐
│                    RAFT POOL - ADVANCED                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Rishikesh Weekend Adventure                                 │
│  Created by: Priya M.                                        │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  POOL BREAKDOWN                                      │    │
│  │                                                      │    │
│  │  Base Event Cost:           ₹16,000                 │    │
│  │  + Camping Equipment:       ₹2,000                  │    │
│  │  + Meals (2 days):          ₹2,000                  │    │
│  │  ─────────────────────────────────                  │    │
│  │  TOTAL:                     ₹20,000                 │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  SPLIT TYPE: [Equal] [●Custom] [Itemized]                   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  CONTRIBUTIONS                                       │    │
│  │                                                      │    │
│  │  Priya M. (organizer)                               │    │
│  │  └─ Base: ₹4,000 + Camping: ₹2,000 = ₹6,000 ✅ PAID│    │
│  │                                                      │    │
│  │  Amit K.                                            │    │
│  │  └─ Base: ₹4,000 + Meals: ₹1,000 = ₹5,000   ✅ PAID│    │
│  │                                                      │    │
│  │  Sneha R.                                           │    │
│  │  └─ Base: ₹4,000 + Meals: ₹1,000 = ₹5,000   ⏳ DUE │    │
│  │                                                      │    │
│  │  Vikram S.                                          │    │
│  │  └─ Base: ₹4,000 = ₹4,000                   ⏳ DUE │    │
│  │                                                      │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│  ESCROW STATUS                                               │
│  ████████████░░░░░░░░ 55% (₹11,000 / ₹20,000)              │
│                                                              │
│  💰 Funds held in escrow until: Aug 15, 2025 9:00 AM       │
│  ⚠️  Auto-refund if minimum (4 people) not met by Aug 10   │
│                                                              │
│  [Invite via WhatsApp] [Send Reminder] [Adjust Splits]      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

#### Payment Flow Architecture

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
│  │ (minus 5% fee)  │           │ (UPI/Card/Bank) │              │
│  └─────────────────┘           └─────────────────┘              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

#### Razorpay Integration Code

```javascript
// ============================================
// ORGANIZER ONBOARDING (Linked Account)
// ============================================

const createOrganizerAccount = async (organizer) => {
  const account = await razorpay.accounts.create({
    email: organizer.email,
    phone: organizer.phone,
    type: "route",
    legal_business_name: organizer.businessName,
    business_type: organizer.isCompany ? "partnership" : "individual",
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
      pan: organizer.pan,
      gst: organizer.gst || null
    },
    bank_account: {
      ifsc_code: organizer.ifsc,
      account_number: organizer.accountNumber,
      beneficiary_name: organizer.accountName
    }
  });
  
  // Store in database
  await db.profiles.update({
    where: { id: organizer.id },
    data: { 
      razorpay_account_id: account.id,
      is_verified_organizer: account.status === 'activated'
    }
  });
  
  return account;
};

// ============================================
// POOL CONTRIBUTION PAYMENT
// ============================================

const createPoolPayment = async (contribution, user) => {
  const order = await razorpay.orders.create({
    amount: contribution.amount * 100, // Razorpay uses paise
    currency: "INR",
    receipt: `pool_${contribution.poolId}_${user.id}`,
    notes: {
      pool_id: contribution.poolId,
      event_id: contribution.eventId,
      user_id: user.id,
      contribution_id: contribution.id,
      type: "pool_contribution"
    }
  });
  
  return order;
};

// ============================================
// WEBHOOK: PAYMENT SUCCESS
// ============================================

const handlePaymentCaptured = async (payment) => {
  const { pool_id, contribution_id } = payment.notes;
  
  // Update contribution status
  await db.poolContributions.update({
    where: { id: contribution_id },
    data: {
      status: 'paid',
      razorpay_payment_id: payment.id,
      amount_paid: payment.amount / 100,
      paid_at: new Date()
    }
  });
  
  // Update pool collected amount
  const pool = await db.paymentPools.findUnique({ 
    where: { id: pool_id },
    include: { contributions: true }
  });
  
  const totalCollected = pool.contributions
    .filter(c => c.status === 'paid')
    .reduce((sum, c) => sum + c.amount_paid, 0);
  
  await db.paymentPools.update({
    where: { id: pool_id },
    data: { 
      collected_amount: totalCollected,
      status: totalCollected >= pool.total_target ? 'funded' : 'collecting'
    }
  });
  
  // Send confirmation
  await sendWhatsApp(payment.notes.user_id, 
    `✅ Payment of ₹${payment.amount/100} received for "${pool.name}"`
  );
};

// ============================================
// RELEASE TO ORGANIZER (Event Start)
// ============================================

const releaseToOrganizer = async (pool, event) => {
  const organizer = await db.profiles.findUnique({
    where: { id: event.organizer_id }
  });
  
  const platformFee = pool.collected_amount * 0.05; // 5% platform fee
  const organizerAmount = pool.collected_amount - platformFee;
  
  const transfer = await razorpay.transfers.create({
    account: organizer.razorpay_account_id,
    amount: Math.round(organizerAmount * 100), // paise
    currency: "INR",
    notes: {
      event_id: event.id,
      pool_id: pool.id,
      platform_fee: platformFee,
      type: "organizer_payout"
    }
  });
  
  await db.paymentPools.update({
    where: { id: pool.id },
    data: { 
      status: 'released',
      released_at: new Date(),
      transfer_id: transfer.id
    }
  });
  
  // Notify organizer
  await sendWhatsApp(organizer.id,
    `💰 ₹${organizerAmount} transferred for "${event.title}". Check your bank in 2-3 days.`
  );
  
  return transfer;
};

// ============================================
// AUTO-REFUND (Pool Not Met)
// ============================================

const autoRefundPool = async (pool) => {
  const contributions = await db.poolContributions.findMany({
    where: { pool_id: pool.id, status: 'paid' }
  });
  
  const refundResults = [];
  
  for (const contribution of contributions) {
    try {
      const refund = await razorpay.payments.refund(
        contribution.razorpay_payment_id,
        {
          amount: contribution.amount_paid * 100,
          speed: "normal", // or "optimum" for instant
          notes: {
            reason: "pool_minimum_not_met",
            pool_id: pool.id
          }
        }
      );
      
      await db.poolContributions.update({
        where: { id: contribution.id },
        data: { 
          status: 'refunded',
          refund_id: refund.id,
          refunded_at: new Date()
        }
      });
      
      refundResults.push({ contribution, refund, success: true });
      
    } catch (error) {
      refundResults.push({ contribution, error, success: false });
    }
  }
  
  await db.paymentPools.update({
    where: { id: pool.id },
    data: { status: 'refunded' }
  });
  
  // Notify all participants
  for (const result of refundResults) {
    if (result.success) {
      await sendWhatsApp(result.contribution.user_id,
        `💸 Refund of ₹${result.contribution.amount_paid} initiated. Pool didn't meet minimum participants.`
      );
    }
  }
  
  return refundResults;
};
```

#### React Native Razorpay Component

```jsx
// components/RazorpayCheckout.jsx
import RazorpayCheckout from 'react-native-razorpay';
import { RAZORPAY_KEY_ID } from '@env';

const PoolPaymentButton = ({ 
  order, 
  user, 
  poolName,
  onSuccess, 
  onFailure 
}) => {
  const handlePayment = async () => {
    const options = {
      description: `Pool Contribution - ${poolName}`,
      image: 'https://raftup.app/logo.png',
      currency: order.currency,
      key: RAZORPAY_KEY_ID,
      amount: order.amount,
      name: 'RaftUp',
      order_id: order.id,
      prefill: {
        email: user.email,
        contact: user.phone,
        name: user.displayName
      },
      theme: { color: '#0077B6' },
      config: {
        display: {
          blocks: {
            upi: {
              name: "Pay using UPI",
              instruments: [
                { method: "upi", flows: ["qr", "collect", "intent"] }
              ]
            },
            cards: {
              name: "Pay using Card",
              instruments: [
                { method: "card", issuers: ["HDFC", "ICICI", "SBI"] }
              ]
            },
            other: {
              name: "Other methods",
              instruments: [
                { method: "netbanking" },
                { method: "wallet" }
              ]
            }
          },
          sequence: ["block.upi", "block.cards", "block.other"],
          preferences: { show_default_blocks: false }
        }
      }
    };

    try {
      const data = await RazorpayCheckout.open(options);
      // Verify on backend
      const verified = await api.verifyPayment({
        razorpay_order_id: data.razorpay_order_id,
        razorpay_payment_id: data.razorpay_payment_id,
        razorpay_signature: data.razorpay_signature
      });
      
      if (verified.success) {
        onSuccess(data);
      } else {
        onFailure(new Error('Payment verification failed'));
      }
    } catch (error) {
      onFailure(error);
    }
  };

  return (
    <TouchableOpacity 
      style={styles.payButton} 
      onPress={handlePayment}
    >
      <View style={styles.payContent}>
        <Text style={styles.payText}>
          Pay ₹{(order.amount / 100).toLocaleString('en-IN')}
        </Text>
        <Text style={styles.paySubtext}>
          UPI • Cards • NetBanking
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  payButton: {
    backgroundColor: '#0077B6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  payContent: {
    alignItems: 'center',
  },
  payText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  paySubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
    marginTop: 4,
  }
});

export default PoolPaymentButton;
```

---

### 1.3 🏆 Community & Gamification

#### River Miles Tracker (GPS-Based)
```
┌─────────────────────────────────────────┐
│         YOUR RIVER JOURNEY              │
├─────────────────────────────────────────┤
│                                         │
│  🌊 LIFETIME STATS                      │
│  ┌─────────────────────────────────┐   │
│  │                                 │   │
│  │   247.5 km                      │   │
│  │   Total River Distance          │   │
│  │                                 │   │
│  │   ┌─────┬─────┬─────┬─────┐    │   │
│  │   │ I-II│ III │ IV  │ V   │    │   │
│  │   │ 120 │ 85  │ 35  │ 7.5 │    │   │
│  │   └─────┴─────┴─────┴─────┘    │   │
│  │                                 │   │
│  └─────────────────────────────────┘   │
│                                         │
│  🏅 RECENT BADGES                       │
│  [Ganga Explorer] [Class IV+] [Mentor] │
│                                         │
│  🗺️ RIVERS CONQUERED                   │
│  • Ganga (Rishikesh) - 45 km           │
│  • Beas (Manali) - 38 km               │
│  • Teesta (Sikkim) - 22 km             │
│  +5 more rivers                         │
│                                         │
└─────────────────────────────────────────┘
```

#### Badge System
```yaml
Badges:
  participation:
    - name: "First Splash"
      criteria: Complete first event
      icon: 💦
      
    - name: "River Rat"
      criteria: Complete 10 events
      icon: 🐀
      
    - name: "Century Club"
      criteria: Log 100 km on rivers
      icon: 💯

  skill:
    - name: "Class V Conqueror"
      criteria: Complete a Class V rapid
      icon: ⚡
      
    - name: "First Flip"
      criteria: Survive your first capsize
      icon: 🔄
      
    - name: "Multi-Day Master"
      criteria: Complete a 3+ day expedition
      icon: 🏕️

  rivers:
    - name: "Ganga Explorer"
      criteria: Raft all Rishikesh sections
      icon: 🕉️
      
    - name: "Himalayan Rafter"
      criteria: Raft 5 different Himalayan rivers
      icon: 🏔️

  safety:
    - name: "Safety First"
      criteria: Report 5 verified hazards
      icon: 🛡️
      
    - name: "Weather Watcher"
      criteria: Check conditions before 20 events
      icon: 🌤️

  community:
    - name: "Storyteller"
      criteria: Share 50 trip photos
      icon: 📸
      
    - name: "Mentor"
      criteria: Invite 10 new members
      icon: 🎓
```

---

## 2. Technical Architecture

### 2.1 System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              React Native + Expo                           │  │
│  │         (iOS, Android, Web - Single Codebase)             │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              ▼                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              WatermelonDB (Offline-First)                  │  │
│  │         Local SQLite with Sync to Supabase                │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND LAYER                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Supabase Edge Functions                       │  │
│  │                  (Fastify/Deno)                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│         │              │              │              │           │
│         ▼              ▼              ▼              ▼           │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐     │
│  │ Razorpay │   │  Twilio  │   │  Mapbox  │   │ India    │     │
│  │  Route   │   │   SMS    │   │   Maps   │   │  WRIS    │     │
│  └──────────┘   └──────────┘   └──────────┘   └──────────┘     │
│                                                                  │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                       DATA LAYER                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ PostgreSQL  │  │    Redis    │  │    Cloudflare R2        │  │
│  │ (Supabase)  │  │   (Cache)   │  │    (Media Storage)      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Tech Stack Details

| Layer | Technology | Why |
|-------|------------|-----|
| **Frontend** | React Native + Expo | Single codebase, OTA updates |
| **Offline DB** | WatermelonDB | High-performance sync, works offline |
| **Backend** | Supabase Edge Functions | Serverless, built-in auth |
| **Database** | PostgreSQL (Supabase) | RLS, realtime subscriptions |
| **Auth** | Supabase Auth | Google/Phone OTP, RLS integration |
| **Payments** | Razorpay + Route | Best for India, UPI free |
| **Maps** | Mapbox | Custom river layers, offline maps |
| **Storage** | Cloudflare R2 | 80% cheaper than S3 |
| **SMS** | Twilio | Reliable, good India coverage |
| **Analytics** | Mixpanel | User journey insights |
| **Monitoring** | Sentry | Error tracking |

### 2.3 Offline-First Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    OFFLINE-FIRST DATA FLOW                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────┐                                           │
│  │   USER ACTION    │                                           │
│  │  (e.g., Sign     │                                           │
│  │   waiver)        │                                           │
│  └────────┬─────────┘                                           │
│           │                                                      │
│           ▼                                                      │
│  ┌──────────────────┐     ┌──────────────────────────────┐     │
│  │  WatermelonDB    │     │   SYNC QUEUE                  │     │
│  │  (Local SQLite)  │────▶│   - Pending changes           │     │
│  │                  │     │   - Conflict resolution       │     │
│  │  • Events        │     │   - Retry logic               │     │
│  │  • Bookings      │     └──────────────┬───────────────┘     │
│  │  • Waivers       │                    │                      │
│  │  • Hazards       │                    ▼                      │
│  │  • User data     │     ┌──────────────────────────────┐     │
│  └──────────────────┘     │   CONNECTIVITY CHECK          │     │
│                           │   Online? ───────────────────▶│     │
│                           └──────────────┬───────────────┘     │
│                                          │                      │
│                           ┌──────────────▼───────────────┐     │
│                           │   SUPABASE REALTIME SYNC      │     │
│                           │   - Push local changes        │     │
│                           │   - Pull remote updates       │     │
│                           │   - Resolve conflicts         │     │
│                           └──────────────────────────────┘     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Database Schema

```sql
-- ============================================
-- USERS & PROFILES
-- ============================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  display_name VARCHAR(100),
  avatar_url TEXT,
  bio TEXT,
  location_city VARCHAR(100),
  location_state VARCHAR(50),
  experience_level VARCHAR(20) CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  
  -- Stats
  total_events INT DEFAULT 0,
  total_river_km DECIMAL(10,2) DEFAULT 0,
  
  -- Role
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('guest', 'member', 'admin')),
  
  -- Organizer-specific (Razorpay Route)
  organization_name VARCHAR(255),
  is_verified_organizer BOOLEAN DEFAULT FALSE,
  razorpay_account_id VARCHAR(255),  -- Linked Account ID
  pan_number VARCHAR(10),
  gst_number VARCHAR(15),
  
  -- Safety
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(15),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- EVENTS
-- ============================================

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID REFERENCES profiles(id) NOT NULL,
  
  -- Basic Info
  title VARCHAR(255) NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  
  -- Location (Indian Rivers)
  river_name VARCHAR(255) NOT NULL,
  river_section VARCHAR(255),
  state VARCHAR(50),
  put_in_location GEOGRAPHY(POINT),
  take_out_location GEOGRAPHY(POINT),
  meeting_point GEOGRAPHY(POINT),
  meeting_address TEXT,
  
  -- Schedule
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  estimated_duration_hours DECIMAL(4,1),
  
  -- Difficulty
  difficulty_level VARCHAR(10) CHECK (difficulty_level IN ('I', 'II', 'III', 'IV', 'V', 'V+')),
  min_age INT DEFAULT 12,
  swimming_required BOOLEAN DEFAULT TRUE,
  experience_required VARCHAR(20),
  
  -- Capacity
  min_participants INT DEFAULT 4,
  max_participants INT NOT NULL,
  
  -- Pricing (INR)
  base_price DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  early_bird_price DECIMAL(10,2),
  early_bird_deadline TIMESTAMP,
  
  -- Status
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- PAYMENT POOLS (Razorpay)
-- ============================================

CREATE TABLE payment_pools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) NOT NULL,
  creator_id UUID REFERENCES profiles(id) NOT NULL,
  
  name VARCHAR(255),
  total_target DECIMAL(10,2) NOT NULL,
  collected_amount DECIMAL(10,2) DEFAULT 0,
  
  -- Split type
  split_type VARCHAR(20) DEFAULT 'equal' CHECK (split_type IN ('equal', 'custom', 'itemized')),
  
  -- Escrow status
  status VARCHAR(20) DEFAULT 'collecting' CHECK (status IN ('collecting', 'funded', 'released', 'refunded', 'partial_refund')),
  escrow_release_date TIMESTAMP,
  
  -- Razorpay tracking
  transfer_id VARCHAR(255),  -- When released to organizer
  released_at TIMESTAMP,
  
  -- Deadlines
  contribution_deadline TIMESTAMP,
  auto_refund_if_not_met BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE pool_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pool_id UUID REFERENCES payment_pools(id) NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  amount_assigned DECIMAL(10,2) NOT NULL,
  amount_paid DECIMAL(10,2) DEFAULT 0,
  
  -- For itemized splits
  items JSONB,  -- [{name: "Camping", amount: 500}, ...]
  
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid', 'refunded')),
  
  -- Razorpay tracking
  razorpay_order_id VARCHAR(255),
  razorpay_payment_id VARCHAR(255),
  refund_id VARCHAR(255),
  
  paid_at TIMESTAMP,
  refunded_at TIMESTAMP,
  
  UNIQUE(pool_id, user_id)
);

-- ============================================
-- BOOKINGS & WAIVERS
-- ============================================

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  
  -- Payment link
  pool_contribution_id UUID REFERENCES pool_contributions(id),
  
  -- Waiver
  waiver_signed_at TIMESTAMP,
  waiver_signature TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(event_id, user_id)
);

-- ============================================
-- SAFETY
-- ============================================

CREATE TABLE active_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) NOT NULL,
  organizer_id UUID REFERENCES profiles(id) NOT NULL,
  
  started_at TIMESTAMP NOT NULL,
  expected_end TIMESTAMP NOT NULL,
  buffer_minutes INT DEFAULT 120,
  
  closed_at TIMESTAMP,
  
  -- Alert tracking
  alert_level INT DEFAULT 0,
  last_alert_at TIMESTAMP,
  
  UNIQUE(event_id)
);

CREATE TABLE river_hazards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES profiles(id) NOT NULL,
  
  location GEOGRAPHY(POINT) NOT NULL,
  river_name VARCHAR(255) NOT NULL,
  state VARCHAR(50),
  
  hazard_type VARCHAR(50) CHECK (hazard_type IN ('strainer', 'rapid', 'dam', 'rock', 'debris', 'other')),
  severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high')),
  description TEXT,
  photo_urls TEXT[],
  
  -- Crowdsource validation
  confirmations INT DEFAULT 1,
  disputes INT DEFAULT 0,
  
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'disputed')),
  
  reported_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  
  -- Offline sync
  local_id VARCHAR(50),
  synced_at TIMESTAMP
);

-- ============================================
-- COMMUNITY
-- ============================================

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES profiles(id) NOT NULL,
  event_id UUID REFERENCES events(id),
  
  content TEXT,
  media_urls TEXT[],
  river_name VARCHAR(255),
  
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  badge_type VARCHAR(50) NOT NULL,
  badge_name VARCHAR(100) NOT NULL,
  
  earned_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, badge_type)
);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE pool_contributions ENABLE ROW LEVEL SECURITY;

-- Profiles: Public read, self update
CREATE POLICY "Profiles viewable by all" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Events: Published visible, organizer manages own
CREATE POLICY "Published events visible" ON events
  FOR SELECT USING (status = 'published' OR organizer_id = auth.uid());

CREATE POLICY "Organizers manage own events" ON events
  FOR ALL USING (organizer_id = auth.uid());

-- Contributions: Own or organizer can view
CREATE POLICY "View own contributions" ON pool_contributions
  FOR SELECT USING (
    user_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM payment_pools p 
      JOIN events e ON p.event_id = e.id 
      WHERE p.id = pool_contributions.pool_id 
      AND e.organizer_id = auth.uid()
    )
  );
```

---

## 4. Agent Pipeline

### 4.1 Specialized Agents

```
┌─────────────────────────────────────────────────────────────────┐
│                    AGENT SPECIALIZATION                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    ARCHITECT AGENT                      │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • Database schema design & migrations                  │     │
│  │  • API contract design (OpenAPI spec)                   │     │
│  │  • Architecture Decision Records (ADRs)                 │     │
│  │  • System integration planning                          │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /docs/adr/*, /api/openapi.yaml, /db/migrations/*      │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    DEVOPS AGENT                         │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • Supabase project setup & RLS policies                │     │
│  │  • CI/CD pipelines (GitHub Actions)                     │     │
│  │  • Expo EAS build configuration                         │     │
│  │  • Cloudflare R2 setup                                  │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /.github/workflows/*, /eas.json, /supabase/*          │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    MOBILE AGENT                         │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • React Native + Expo app structure                    │     │
│  │  • WatermelonDB offline-first implementation            │     │
│  │  • Mapbox integration with river layers                 │     │
│  │  • GPS tracking for river distance                      │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /app/*, /src/screens/*, /src/db/*, /src/maps/*        │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    FINTECH AGENT                        │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • Razorpay integration (Orders, Payments)              │     │
│  │  • Route setup (Organizer onboarding)                   │     │
│  │  • Pool escrow logic                                    │     │
│  │  • Auto-refund system                                   │     │
│  │  • Webhook handlers                                     │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /supabase/functions/razorpay-*,                       │     │
│  │  /src/screens/payment/*, /src/components/checkout/*    │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    SAFETY AGENT                         │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • India-WRIS / CWC water data integration              │     │
│  │  • IMD weather API integration                          │     │
│  │  • Twilio SMS for alerts                                │     │
│  │  • Emergency heartbeat cron job                         │     │
│  │  • Hazard reporting system                              │     │
│  │  • Digital waiver system                                │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /supabase/functions/safety-*,                         │     │
│  │  /src/screens/safety/*, /src/components/hazard/*       │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 Agent Task Breakdown

#### Phase 1: Foundation (Week 1-2)

| Agent | Tasks | Dependencies |
|-------|-------|--------------|
| **Architect** | Schema design, API spec, ADRs | None |
| **DevOps** | Supabase setup, CI/CD, EAS config | None |

#### Phase 2: Core Features (Week 3-4)

| Agent | Tasks | Dependencies |
|-------|-------|--------------|
| **Mobile** | Navigation, auth screens, offline DB | Architect |
| **Fintech** | Razorpay setup, organizer onboarding | Architect, DevOps |
| **Safety** | Water API integration, waiver system | Architect |

#### Phase 3: Integration (Week 5-6)

| Agent | Tasks | Dependencies |
|-------|-------|--------------|
| **Mobile** | Event screens, pool UI, maps | Fintech, Safety |
| **Fintech** | Pool flow, webhooks, refunds | Mobile |
| **Safety** | Heartbeat cron, hazard UI | Mobile, DevOps |

#### Phase 4: Polish (Week 7-8)

| Agent | Tasks | Dependencies |
|-------|-------|--------------|
| **All** | Bug fixes, testing, optimization | All |
| **DevOps** | Production deployment, monitoring | All |

---

## 5. Deployment

### 5.1 Infrastructure Costs (India)

| Component | Provider | Monthly Cost |
|-----------|----------|--------------|
| Database + Auth | Supabase Pro | ₹2,000 |
| Edge Functions | Supabase | Included |
| Web Hosting | Vercel Pro | ₹1,600 |
| Mobile Builds | Expo EAS | ₹8,000 |
| Media Storage | Cloudflare R2 | ~₹400 |
| Maps | Mapbox | Free tier |
| SMS Alerts | Twilio | ~₹1,500 |
| Payments | Razorpay | 2% per txn |
| **Total** | | **~₹13,500/mo** |

### 5.2 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy RaftUp

on:
  push:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm test
      - run: npm run typecheck

  deploy-api:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1
      - run: supabase functions deploy
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_TOKEN }}

  deploy-web:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-args: ${{ github.ref == 'refs/heads/main' && '--prod' || '' }}

  deploy-mobile:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: expo/expo-github-action@v8
        with:
          eas-version: latest
          token: ${{ secrets.EXPO_TOKEN }}
      - run: eas build --platform all --auto-submit
```

---

## 6. Environment Variables

```env
# App
APP_URL=https://raftup.app
API_URL=https://api.raftup.app

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_KEY=eyJhbGci...

# Razorpay
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxx

# Twilio
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_PHONE_NUMBER=+91xxxxx

# Mapbox
MAPBOX_ACCESS_TOKEN=pk.xxxxx

# Cloudflare R2
R2_ACCESS_KEY_ID=xxxxx
R2_SECRET_ACCESS_KEY=xxxxx
R2_BUCKET_NAME=raftup-media
R2_ENDPOINT=https://xxxxx.r2.cloudflarestorage.com

# Monitoring
SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
MIXPANEL_TOKEN=xxxxx
```

---

## 7. Popular Indian Rivers (Seed Data)

```javascript
const indianRivers = [
  {
    name: "Ganga",
    sections: [
      { name: "Shivpuri-Rishikesh", state: "Uttarakhand", difficulty: "III", distance: 16 },
      { name: "Marine Drive-Rishikesh", state: "Uttarakhand", difficulty: "III+", distance: 26 },
      { name: "Kaudiyala-Rishikesh", state: "Uttarakhand", difficulty: "IV", distance: 35 }
    ]
  },
  {
    name: "Beas",
    sections: [
      { name: "Pirdi-Jhiri", state: "Himachal Pradesh", difficulty: "II+", distance: 14 },
      { name: "Bhuntar-Bajaura", state: "Himachal Pradesh", difficulty: "III", distance: 18 }
    ]
  },
  {
    name: "Teesta",
    sections: [
      { name: "Melli-Teesta Bazaar", state: "Sikkim", difficulty: "IV", distance: 28 }
    ]
  },
  {
    name: "Zanskar",
    sections: [
      { name: "Padum-Nimmu", state: "Ladakh", difficulty: "IV+", distance: 105 }
    ]
  },
  {
    name: "Kundalika",
    sections: [
      { name: "Kolad Section", state: "Maharashtra", difficulty: "II+", distance: 12 }
    ]
  },
  {
    name: "Barapole",
    sections: [
      { name: "Coorg Section", state: "Karnataka", difficulty: "III+", distance: 8 }
    ]
  }
];
```

---

## Summary

### Key Changes from v2.0

| Aspect | v2.0 (Stripe) | v2.1 (Razorpay) |
|--------|---------------|-----------------|
| **Payment Gateway** | Stripe Connect | Razorpay Route |
| **UPI Support** | ❌ | ✅ Free under ₹2000 |
| **Domestic Fees** | 2% + ₹2 | 2% (cards), 0% (UPI) |
| **KYC** | International | PAN/Aadhaar (India) |
| **Compliance** | Manual | GST/TDS built-in |
| **Currency** | Multi | INR focused |
| **Rivers** | US examples | Indian rivers |

### Final Stack

```
Frontend:     React Native + Expo
Offline:      WatermelonDB
Backend:      Supabase Edge Functions
Database:     PostgreSQL (Supabase)
Auth:         Supabase Auth (Phone OTP)
Payments:     Razorpay + Route
Maps:         Mapbox
Storage:      Cloudflare R2
SMS:          Twilio
Cost:         ~₹13,500/month + 2% transactions
```

---

*Document Version: 2.1*  
*Updated: Razorpay Integration for India Market*
