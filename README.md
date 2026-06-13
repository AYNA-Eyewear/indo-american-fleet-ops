# Indo American Fleet Ops — iOS Glass Mobile App

Premium mobile-first fleet rental operations app for Indo American LLC.

## Company

**Company:** Indo American LLC  
**Owner:** Abdul Mohammed Bari Khan  
**Phone:** +1 630 915 1775  
**Registered Address:** 5412 Main St, Morton Grove

## Purpose

This app is designed for a car rental / leased vehicle operation with around 30 cars. It helps the business track:

- Vehicle inventory
- Driver/client assignment
- Driver phone
- Weekly rent
- Amount due
- Amount paid
- Payment status
- Next payment date
- Driver insurance proof status
- Insurance expiry date
- Maintenance status
- Maintenance cost
- Notes and follow-up actions

## Important Insurance Disclaimer

This app only tracks whether driver-provided insurance proof is collected, pending, expired, or missing.

It does not verify legal insurance coverage, policy validity, business compliance, rental-company coverage requirements, or claim eligibility. Indo American LLC should consult a licensed insurance/legal professional for compliance.

## UI / UX Direction

- iOS-style bottom tab bar
- Liquid glass panels
- Floating wallet-style vehicle cards
- Swipe-style status chips
- Premium dashboard home screen
- Smooth screen transitions
- Better add/edit vehicle modal
- Payment and maintenance timelines
- Mobile-first PWA layout
- Canvas ambient animation

## Tech Stack

- HTML
- CSS
- JavaScript
- localStorage
- PWA manifest
- Service worker
- Canvas animation

## Files

- `index.html`
- `style.css`
- `script.js`
- `manifest.json`
- `service-worker.js`
- `README.md`

## Suggested Repo Name

`indo-american-fleet-ops`

## GitHub Pages Link Format

`https://YOUR_USERNAME.github.io/indo-american-fleet-ops/`


## Fix Note

Runtime metric ID mismatch was fixed so the dashboard loads correctly and demo data can render without JavaScript errors.


## V3 Button Fix

This version replaces the native `<dialog>` modal with a custom iOS-compatible overlay modal and disables service-worker caching to prevent stale JavaScript from blocking button clicks on mobile browsers.


## V4 No-JSON Client Version

The client-facing version removes the JSON console, import, and export controls. The app now focuses only on practical phone use: dashboard, fleet records, payments, maintenance, insurance-proof status, and add/edit vehicle workflow. Data still saves locally in the browser using localStorage.
