# Orderwhisper Flow

Build a premium SaaS web application called ORDERFLOW AI.

CORE PURPOSE:
An AI-powered order management platform that helps small businesses manage orders from WhatsApp, Instagram, and online stores without manually organizing messages and spreadsheets.

TARGET CUSTOMERS:

Instagram sellers

WhatsApp businesses

Home businesses

Small ecommerce stores

Product-based businesses

DESIGN DIRECTION:
Create a world-class modern SaaS interface inspired by Linear, Stripe, and Attio.

Visual identity:

Crisp white background.

Deep charcoal/navy sidebar.

Vibrant electric blue and violet accents.

Inter typography.

Premium spacing and clean layouts.

Elegant animations and micro-interactions.

Beautiful charts and data visualizations.

Responsive desktop and mobile experience.

Avoid generic AI dashboard designs.

APPLICATION PAGES:

DASHBOARD

Revenue overview.

Total orders.

Pending orders.

Completed orders.

Recent orders.

Revenue chart.

Order status distribution.

Best-selling products.

AI business insights.

Quick action buttons.

ORDERS

Create, edit and delete orders.

Search and filter orders.

Customer details.

Product quantities.

Order totals.

Delivery addresses.

Payment status.

Order status tracking.

Statuses: New, Confirmed, Processing, Shipped, Delivered, Cancelled.

AI ORDER ASSISTANT
This is the main differentiating feature.

Create an intelligent interface where users paste raw WhatsApp or Instagram messages.

Example:
"Hi, I need 2 chicken soups and 1 beef soup. My name is Sara, my phone is 01012345678, and I live in New Cairo."

The AI should:

Extract customer information.

Identify products and quantities.

Extract addresses.

Identify missing details.

Display structured order information.

Allow users to edit extracted information.

Require confirmation before creating orders.

Never invent missing customer details or product information.

PRODUCTS

Product catalog.

Product images.

Prices.

Inventory.

Stock alerts.

Add/edit/delete functionality.

CUSTOMERS

Customer profiles.

Contact information.

Purchase history.

Total spending.

Previous orders.

ANALYTICS

Revenue reports.

Order volume.

Best-selling products.

Customer retention.

Completion rates.

SETTINGS

Business profile.

Business logo.

Currency.

Delivery fees.

Account settings.

BILLING
Prepare a subscription-ready structure:

Free plan.

Starter plan.

Pro plan.
Do not implement fake payment processing.

NAVIGATION:
Use a sleek dark sidebar with:
Dashboard, Orders, AI Assistant, Products, Customers, Analytics, Settings.

TECHNOLOGY:

React.

TypeScript.

Tailwind CSS.

Supabase for authentication and database.

Gemini API for AI order extraction.

Secure server-side API calls.

IMPORTANT DEVELOPMENT RULES:

Build real functionality, not just visual mockups.

Use persistent database storage.

Isolate business data between accounts.

Never expose API keys.

Include proper loading, empty and error states.

Use reusable components.

Do not create fake integrations.

Clearly identify anything requiring configuration.

FIRST MILESTONE:
Build the complete UI, authentication, onboarding, dashboard, database structure and functional order CRUD.

Do not attempt all advanced integrations at once.

Deliver a polished, production-oriented foundation that can become a commercially sellable SaaS product.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1c1a458e-72e5-58fa-a331-52a60e7b0959).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
