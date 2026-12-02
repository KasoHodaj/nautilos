# Nautilos — nautilustridentofpaxos.com

One-page site for Nautilos boat tours & transfers, Gaios Port, Paxos, Greece.

## Sections

- Hero (real Ortholithos sunset photo)
- About: vessel photo + two crew cards — Tasos Mitsialis (Owner), Alexandros Mitsialis (Captain)
- Pricing
  Cruise and Transfers 
- Gallery 
- Booking: WhatsApp / Viber / Call / Instagram 
- Footer (newsletter + Facebook + TikTok marked coming soon)

## Features

- **EN / ΕΛ language toggle**
- SEO: meta description, Open Graph tags (nice link previews on WhatsApp/FB),
  schema.org LocalBusiness JSON-LD (Google business info)
- SVG favicon (gold trident on navy)
- Accessibility: alt text on photos, aria labels, visible keyboard focus states
- All photos compressed & optimized (54–250 KB each); no external image dependencies

## Google reviews (Guest Reviews section)

The section after "About" shows the newest good Google reviews (4★ and up, max 3),
plus the overall rating and review count. The reviews come from
[Featurable](https://featurable.com), which syncs them from the Google Business
Profile automatically; the site reads the widget's data
(`https://api.featurable.com/v2/widgets/<widget id>`) on every visit and shows it
in the site's own style, so Featurable's embed script is not used.

- Settings: `REVIEWS` at the top of `js/script.js` (widget id, minimum stars,
  how many to show, link to all reviews on Google).
- Featurable dashboard: keep the widget connected to the Google profile. If
  "allowed domains" is set there, it must include `nautilustridentofpaxos.com`.
- English page: Google's English translation, marked "Translated by Google".
  Greek page: each review as it was written.
- A note says the reviews are a selection, and the overall rating and count are
  Google's real totals for all reviews.
