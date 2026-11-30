# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Students going abroad to study** (primary), and **parents/guardians** who book or oversee services on a student's behalf. They are anxious, deadline-driven and handling high-stakes paperwork: visas, admissions, insurance. They need to trust who they hand documents to.
- **Agencies** (service providers) who list services, receive bookings, chat with clients and manage documents.
- **Admins** who verify agencies and run the platform.
- Role names and permissions per brand may differ from the current USER / AGENCY / ADMIN; this is **undecided** and must not be assumed.

## Product Purpose
GlobeAdmit is a multi-vendor marketplace for everything a student needs to study abroad. Clients find verified agencies, book a service, upload required documents, chat with the agency and track progress in one place. Success: a student completes a real booking and feels confident about who is handling their application.

Service categories: Visa Processing, University Application, Legal Support, Document Translation, Immigration Consultation, Health Insurance.

## Positioning
One marketplace covering the whole study-abroad journey (not just one step), with agencies verified by the platform and each booking carrying its own documents and chat thread. Sister business Dayfuna covers stays and travel; apartments and travel packages do not belong here.

## Operating Context
Booking lifecycle (pending, confirmed, in progress, completed, cancelled, refunded), per-booking document upload (PDF/DOC/DOCX/PNG/JPEG), per-booking chat, reviews and agency replies, notifications, admin-managed banners and blogs, agency commission. Web app is React 19 + Vite + Tailwind CSS v4 + React Router; talks to GlobeAdmitBackend. Local dev: web on 5174, API on 8001.

## Capabilities and Constraints
- Public browse: home, services, service detail, agencies, agency profile, blog.
- Auth: register (client or agency), login, forgot/reset password.
- Client area: dashboard, bookings, documents, messages, profile.
- Agency area: dashboard, services CRUD, bookings, clients, reviews, profile.
- Admin area: dashboard, users, agencies, bookings, services, blogs, banners, settings.
- Existing stack must stay (React, Tailwind v4, Lucide icons, Recharts); no new framework.
- Currency default USD; markets include Bangladesh and abroad destinations.

## Brand Commitments
Name: **GlobeAdmit**; domain globeadmit. No logo has been made yet: `src/assets/logo.png` and `public/favicon.png` are Dayfuna's and are placeholders. It must look clearly different from Dayfuna.

## Evidence on Hand
No real testimonials, customer counts or press. The testimonials, placeholder agencies and "30,000+ clients" style claims in the current code are sample content and must not be presented as real or extended with invented proof. The only real assets are the product's own features and the category list above.

## Product Principles
1. Trust before speed: show verification, process and who handles the documents.
2. Reduce anxiety: always make the next step and the current status obvious.
3. Paperwork is the product: documents, deadlines and status are first-class, not afterthoughts.
4. Plain, honest language; never fabricate proof.
5. Accessible and fast on modest phones and connections.

## Accessibility & Inclusion
Audience includes non-native English readers and users on mobile data. Keep copy plain, contrast strong, touch targets generous, and do not depend on color alone for status.
