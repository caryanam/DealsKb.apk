# DealsKB Android Client

DealsKB is a production-grade Android mobile application built with **React Native (Expo SDK 54)** and **TypeScript**. It implements a high-performance auction marketplace supporting buyers, sellers, dealers, and admins with distinct, role-based workflows, live WebSocket updates, secure token-based authentication, and a robust payment gateway.

---

## 🚀 Key Features

*   **Role-Based Navigation:** Complete separation of user roles (Buyer, Seller, Dealer, Admin) using custom route protection and specific stack redirects.
*   **Live Auctions:** Bid dynamically in real-time using secure WebSocket connections with automated backoff reconnects, active bid lists, and visual urgency timers.
*   **Subscription Payments:** Injects secure Razorpay checkout gateway dynamically inside an isolated `WebView` to guarantee native UI stability and clean transaction feedback loops.
*   **Premium Design System:** Vibrant styling utilizing HSL and hex color systems, custom status chips, customized loaders, and interactive components.
*   **Media & Document Uploads:** Seamless gallery picker grids for product photos, camera picker integration, and document uploaders (for RCs, PAN, Aadhaar) for seller and dealer verification.

---

## 🛠 Tech Stack

*   **Framework:** Expo SDK 54 (Bare Workflow Prebuilt for Android)
*   **Language:** TypeScript (Strict Mode)
*   **Navigation:** Expo Router v4 (File-based navigation)
*   **State Management:** Zustand (Auth states, app-level toasts) & React Query v5 (Data queries caching)
*   **Forms & Validation:** React Hook Form with Zod schema verification
*   **HTTP Client:** Axios with custom request/response interceptors for token auto-refreshes

---

## 📦 Directory Structure

```
d:\DealsKB-apk
├── app/                      # Expo Router File-Based Routing
│   ├── (auth)/               # Authentication stack (Login, OTP, Reset)
│   ├── (buyer)/              # Buyer portal tabs
│   ├── (seller)/             # Seller portal tabs
│   ├── (dealer)/             # Dealer portal tabs
│   ├── (admin)/              # Admin management tabs
│   ├── admin/                # Stack screens for admin actions (users, reports, analytics)
│   ├── chat/                 # Conversational messaging screens
│   ├── community/            # Group requests and join details
│   ├── payment/              # Payment checkout & plans Webview portal
│   ├── product/              # Product details and live bidding page
│   ├── _layout.tsx           # Global layouts with routing and providers
│   └── index.tsx             # Root entry gateway
├── src/
│   ├── api/                  # API clients (Auth, Products, Chat, Admin, Payments)
│   ├── components/           # Reusable UI & Domain Components
│   ├── constants/            # Global API endpoints, colors, theme, and labels
│   ├── hooks/                # Custom React Hooks (WebSocket, ImagePicker)
│   ├── store/                # Zustand Global Stores (Auth, Toasts)
│   ├── types/                # TypeScript Interfaces and Request Payloads
│   └── utils/                # Helper functions, formatter, and validators
├── assets/                   # App icons, splash screens, and image resources
└── dealskb.apk               # Compiled Native Android APK
```

---

## ⚙️ Development & Build Setup

### Prerequisites
*   Node.js (v18+ recommended)
*   Java Development Kit (JDK 21)
*   Android SDK Command Line Tools

### 1. Installation
To install the application dependencies, run the following in the project root:
```bash
npm install
```

### 2. Run in Development Mode
To boot up the Metro bundler and connect a physical device or emulator, execute:
```bash
npx expo start
```

### 3. Generate Native Android Code (Prebuild)
To refresh or generate the native `/android` directory, run:
```bash
npx expo prebuild --clean
```

### 4. Compile Production APK (Local Build)
To compile and assemble the final unsigned debug APK, use the local Gradle wrapper:
```bash
cd android
./gradlew assembleDebug
```
Once compilation finishes successfully, the output APK is moved directly to the root of the workspace:
*   [dealskb.apk](file:///d:/DealsKB-apk/dealskb.apk)

---

## 🔒 Security & API Integration

*   **Auth Store:** Secure storage of tokens via `expo-secure-store` which automatically intercepts and appends authorization headers.
*   **Base URL:** All backend queries point to the production-ready API base: `https://backend.dealskb.com/api`
*   **WebSockets:** Subscribes dynamically to `wss://backend.dealskb.com/api/ws/auction/{product_id}` for auction state sync, new bid ticks, and end-timer triggers.
