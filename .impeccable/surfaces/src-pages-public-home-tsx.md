---
version: 1
slug: "src-pages-public-home-tsx"
primary_target: "src/pages/public/Home.tsx"
related_targets: []
---

# Surface brief: GlobeAdmit public site (Home, Services, Agencies, Blog) + shared chrome

Scope and mode: Persuade for public pages; Operate (restrained use of the same world) for client/agency/admin dashboards.
Audience/job/action: student or guardian deciding which study-abroad service to book; primary action is finding and opening a service (search + category tags -> /services).
Proof/content: real data only from the API (categories, services, agencies). No invented customers, counts, testimonials or prices.
Constraints: React 19, Vite, Tailwind v4, Lucide icons; keep all routes and behavior; listing/agency imagery comes from uploads.
Unresolved: logo (Dayfuna's placeholder still in use), dashboard role naming per brand.

## Direction contract

THESIS: Studying abroad is a journey with a route, a status and a destination, so every service is a checked-baggage routing tag and the page is a tag counter, not a brochure. Refuses the trust-blue SaaS hero with a grid of icon cards.

OWN-WORLD: Drenched deep cobalt ground; white tag stock; signal orange for the live tag and the primary action; black ink on tags; pale blue secondary text on cobalt (never gray). Tags have a notched corner, a punched hole with string, perforation and a barcode strip. Each category owns a big condensed three-letter code (VIS, UNI, LEG, TRN, IMM, INS). Type: Archivo in condensed caps for display, Hanken Grotesk for body, a mono only for codes and booking references. Soft offset shadows, no hard block shadows. Recognizable with content removed: cobalt field, white notched tags, orange, giant letter codes.

STORY: A student sees at once that this covers the whole study-abroad journey, picks a service tag or searches, opens a verified agency's service, books it, then follows the booking like a bag moving through stages (status words in the tag's vocabulary).

FIRST VIEWPORT: Full-bleed cobalt. Giant condensed headline top-left at display scale. Below it a full-width rail with the six category tags hanging at slightly different angles, each a real link to its category. The search action sits as a boarding-pass-style bar directly under the headline, orange button "Find a service", unmistakable. No split hero, no badge row.

FORM: baggage tag and routing label, candidate 4 of 7 on the grounded list, seed:b049372c411cc5cc.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
