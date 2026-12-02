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

The section after "About" loads the latest reviews from the Google Business
Profile on every visit and shows only the good ones (4★ and up, max 3). It stays
hidden until it is configured. To switch it on:

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project
   and add a billing account (Google requires one, even within the free usage).
2. Enable **Maps JavaScript API** and **Places API (New)**.
3. Create an **API key** and restrict it:
   - Application restrictions → Websites: `https://nautilustridentofpaxos.com/*`
   - API restrictions → only the two APIs above
4. Set a daily quota limit for Places API (Quotas page), so usage can never
   exceed the free tier. Each page visit that reaches the section is one request.
5. Find the **Place ID** with the
   [Place ID Finder](https://developers.google.com/maps/documentation/places/web-service/place-id).
6. Put both values in `GOOGLE_REVIEWS` at the top of `js/script.js`.

Notes:
- Google returns at most 5 reviews per request; the site shows the best of those.
- The overall rating and review count shown are Google's real totals (all reviews).
- Review text is shown in its original language, with the author's name, date and
  a link to all reviews on Google, as Google's terms require.
