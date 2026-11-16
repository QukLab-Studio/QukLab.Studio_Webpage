# QukLab.Studio — Owner-Authorized Portal & Live Content Management

Upgrade **QukLab.Studio** from a purely static portal to a **Firebase-backed public compliance site with owner-only authorization**, hiding all Store Console URL shortcuts, checklists, and direct-copy helpers from public visitors while allowing the verified studio owner (`quklab.studio@gmail.com`) to sign in via `#admin`, access Store Console submission tools, and edit website content live.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All core security, visibility, and editing decisions below reflect your confirmed choices and require Firebase project provisioning upon plan approval.

- **Confirmed Access Control**: **Firebase Authentication (Google Sign-In)** + **Cloud Firestore** with server-enforced Firestore Security Rules restricting admin access and all content writes strictly to verified owner email `quklab.studio@gmail.com`.
- **Confirmed Public View Cleanup**: Completely hide the **Store Console URLs** header button, **Copy Store Console Submission URLs** card button, **Store Console Checklist** footer link, and **Copy Direct URL** buttons on all compliance pages for unauthenticated public visitors.
- **Confirmed Live Owner Editing**: Authenticated owner access via `#admin` unlocks both the **Store Console URL Map & Checklist** and a live **Studio & Compliance Content Editor** (hero copy, RiskRadar Global details, SLA/operating hours, effective dates, and Support FAQs) saved in Cloud Firestore.

> [!NOTE]
> When you click **Proceed**, the next step will prompt you to approve Firebase setup so Cloud Firestore and Google Authentication can be provisioned for this project.

---

## 1. Overview & Core Concept

- **What It Does**: Splits the site cleanly into two experiences:
  1. **Public Experience (`#home`, `#privacy-policy`, `#data-deletion`, `#terms`, `#support`)**: Clean, distraction-free brand showcase and app-store compliance pages with zero developer-only shortcuts, checklists, or internal console modals exposed to public users or store reviewers.
  2. **Authorized Owner Console (`#admin`)**: Protected behind Google Sign-In and verified against `quklab.studio@gmail.com`, giving the studio owner private access to the Store Console URL Map, submission checklist, and live content editing persisted in Firestore.
- **Target Audience / Persona**:
  - **Public Users & Store Reviewers**: View polished brand info, Privacy Policy, Data Deletion form, Terms & EULA, and Support FAQs without seeing internal studio submission tools.
  - **Studio Owner (`quklab.studio@gmail.com`)**: Signs into `#admin` from any browser to copy live Play Console / App Store Connect URLs and update studio, product, or FAQ copy without redeploying code.
- **Key Value**: Prevents public visitors from accessing internal store-submission tooling while eliminating code redeploys for routine copy and FAQ updates.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Public Visitor Browsing**: Visitors land on `#home` and navigate across `#privacy-policy`, `#data-deletion`, `#terms`, and `#support`. The top navigation bar contains only the clean 3-zone layout (`QukLab.Studio` wordmark + 5 page links + mobile drawer toggle, with zero Store Console buttons). Compliance page headers show clean titles and effective dates with no `Copy Direct URL` buttons.
  2. **Owner Authentication (`#admin`)**: Navigating to `#admin` (or using a subtle `Owner Portal` footer link) presents a focused sign-in card with **Sign in with Google**.
     - *Authorized (`quklab.studio@gmail.com`, email verified)*: Unlocks the **Owner Dashboard** with two tabs (`Store Console URLs` and `Live Content Editor`) plus a top-bar **Owner Mode** indicator when browsing public views (revealing the Store Console tools and `Copy Direct URL` shortcuts only to the signed-in owner).
     - *Unauthorized Account*: Immediately blocks access, shows an explicit `"Access Restricted to quklab.studio@gmail.com"` notice, and offers **Sign Out**.
  3. **Live Content Editing & Publishing**: Inside the **Live Content Editor**, the owner edits hero text, RiskRadar Global title/platforms/summary, effective date, SLA/operating hours, and Support FAQs (add, edit, delete items), then clicks **Publish Changes** to save to Firestore or **Reset to Defaults** to restore baseline studio copy.

- **Visual Identity & Theme**:
  - Preserves the established dark slate studio palette (`#090D16` canvas, `#0F172A` structural cards, `#1E293B` hairline borders, `#6366F1` indigo primary actions, `#22D3EE` cyan accents, and `#EF4444` bright red hero highlight on `Red Dot`).
  - Uses `Plus Jakarta Sans` display headings, `DM Sans` body prose, and `JetBrains Mono` (`tabular-nums`) for submission URLs, timestamps, and tables.
  - Owner Dashboard follows single-elevation flat surface discipline (`1px` borders, clean segmented tab bar, crisp form inputs, explicit validation states, and non-blocking toast confirmations).

- **Interactive Feedback & Motion**:
  - Instant UI fallback to bundled default studio copy while Firestore hydrates so public pages render with zero layout shift.
  - Clear saving spinners, disabled double-submit guards, error banners on permission failures, and bottom-right toast notifications on publish or copy actions.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Server-Enforced Owner Rules in Firestore (`quklab.studio@gmail.com`)**
  - *Chosen Approach*: Enforce `request.auth != null && request.auth.token.email == 'quklab.studio@gmail.com' && request.auth.token.email_verified == true` directly in `firestore.rules` for all writes and private owner-console documents.
  - *Why*: Client-side UI hiding alone cannot protect mutable data; Firestore Security Rules guarantee that even if someone inspects the client bundle or calls the Firestore API directly, only the verified owner account can modify published content or read private owner records.
  - *Alternatives Considered*: Client-side passcode or build-time env flag, which either cannot persist live edits or lacks real authentication.

- **Decision 2: Public Read on `siteContent/public` + Private Read on `ownerConsole/config`**
  - *Chosen Approach*: Store editable public website copy in `siteContent/public` (public read, owner-only write with strict schema and field length validation) and store any private owner checklist/console state in `ownerConsole/config` (owner-only read and write).
  - *Why*: Keeps public compliance pages immediately readable without login while strictly isolating owner-only metadata and write privileges.

- **Decision 3: Google Sign-In (`signInWithPopup`) via Firebase Auth**
  - *Chosen Approach*: Authenticate the owner using Firebase Google Sign-In (`signInWithPopup`) rather than custom email/password tables.
  - *Why*: Integrates seamlessly with Google accounts (`quklab.studio@gmail.com`), enforces `email_verified == true` natively, and avoids password storage or reset flows.

---

## 4. Technical Architecture & Data Strategy

- **Architecture & Component Diagram**:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                   Browser Hash Router & Auth Context                    │
│   Public: (#home | #privacy-policy | #data-deletion | #terms | #support)│
│   Owner:  (#admin) ──▶ Firebase Auth (Google Sign-In Popup)             │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
          ┌─────────────────────────┴─────────────────────────┐
          ▼                                                   ▼
┌───────────────────────────────┐           ┌───────────────────────────────┐
│   Public View Shell           │           │   Owner-Only Experience       │
│  (No Console URLs/Checklists) │           │  (quklab.studio@gmail.com)    │
│  • Reads siteContent/public   │           │  • Unlocks #admin Console     │
│  • Hydrates w/ safe defaults  │           │  • Store Console URL Map      │
│  • Clean TopBar & Footer      │           │  • Live Content & FAQ Editor  │
└───────────────┬───────────────┘           └───────────────┬───────────────┘
                │                                           │
                └─────────────────────┬─────────────────────┘
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    Cloud Firestore + Security Rules                     │
│  • siteContent/public  ──▶ get: public | write: verified owner only     │
│  • ownerConsole/config ──▶ read/write: verified owner only              │
│  • /{document=**}      ──▶ default deny                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **Public Site Content (`siteContent/public`)**: Stores `heroPrefix`, `heroHighlight`, `heroDescription`, `flagshipName`, `flagshipPlatforms`, `flagshipSummary`, `effectiveDate`, `operatingHours`, `supportSla`, `faqs` (bounded array of `{ question, answer, actionRoute?, actionLabel? }`), and `updatedAt` timestamp.
  - **Owner Console Metadata (`ownerConsole/config`)**: Stores owner-only notes, app store bundle/package identifiers, and checklist completion states (`playPrivacyChecked`, `playDeletionChecked`, `appleSupportChecked`, `updatedAt`), readable and writable exclusively by the verified owner.
  - **Client Auth & Content Context**: Tracks `user`, `isAuthReady`, `isAuthorizedOwner` (`email === 'quklab.studio@gmail.com' && emailVerified`), `siteContent` (live Firestore data merged with static defaults), and `ownerConfig`.

- **Interactive Component & State Mapping**:
  - **Conditional Owner Affordances**: Header `Store Console URLs` button, Developer Verification `Copy Store Console Submission URLs` button, Footer `Store Console Checklist` button, and per-page `Copy Direct URL` buttons render **only** when `isAuthorizedOwner === true`. Public visitors never see them in the DOM.
  - **Admin Sign-In & Guard (`#admin`)**: Unauthenticated users see the Google Sign-In prompt; authenticated non-owners see an access-denied notice with Sign Out; the verified owner sees the tabbed **Store Console URL Map** (with checklist persistence in Firestore) and **Live Content Editor** (validated inputs, FAQ list editor, Publish & Reset actions).
  - **Firestore Error Handling**: All Firestore reads and writes wrap permission/network failures with structured `FirestoreErrorInfo` diagnostics and surface clear inline feedback.
