# RideMotto — Your Road. Your Roadside Partner.

An isolated Remotion campaign built from the repository's actual application components. No changes are required in `mobile/`, `admin/`, or `server/`.

## Deliverables

- `../out/ridemotto-commercial.mp4`: RideMottoCommercial, 60 seconds / 3,600 frames.
- `../out/ridemotto-mobile.mp4`: RideMottoMobile, 30 seconds / 1,800 frames.
- `../out/ridemotto-admin.mp4`: RideMottoAdmin, 30 seconds / 1,800 frames.

All three use 1920 × 1080, 60 FPS, H.264 with AAC stereo sound. Each has its own timeline and SFX stem. The main film follows the supplied nine-scene timing: 0 / 4 / 9 / 17 / 25 / 34 / 42 / 50 / 56 / 60 seconds.

## Preview and render

From `commercial/`:

```powershell
npm ci
npx playwright install chromium
npm run studio
```

Studio: http://localhost:3100. Select one of the three compositions, then press Space to play. For production output:

```powershell
npm run typecheck
npm run lint
npm run stills
npm run render
npm run verify
```

`scripts/render.mjs` uses Playwright's Chrome Headless Shell on this Windows workstation. Set `REMOTION_BROWSER_EXECUTABLE` to a compatible headless-shell executable to override its location. The MP4s are written to the repository-level `out/`, as requested. All dependencies and production sources live in `commercial/`.

## Capture workflow and safety boundary

No Android device was connected when ADB was checked. Mobile footage therefore uses an explicitly identified **React Native Web demonstration of the original screen components**, rather than native Android footage or a verified Expo session. The original TSX screens are imported directly; they are not redesigned for the film.

The admin capture runs the original `admin/src/App.tsx`, navigator, views, sidebar, and topbar. Playwright clicks sidebar entries, scrolls the dashboard, and captures the rendered interfaces at a 1600 × 1000 viewport with 1.5× device scale. A full-height capture of the original dashboard content is clipped inside the browser frame and moved with frame-based easing, revealing its actual recent rescue table without replacing the interface. Mobile screenshots use 390 × 844 with the same scale. Device frames retain that ratio. The separately recorded mobile request interaction uses the same portrait viewport; its source recording is 390 × 844 and is encoded at 780 × 1688, without claiming added source detail.

```powershell
npm run capture:serve
# In a second terminal:
npm run capture
node scripts/record-interactions.mjs
```

The harness serves only on 127.0.0.1:3200. `capture/vite.config.mjs` routes the admin API base to `/demo-api` and redirects mobile services, socket hooks, authentication, navigation, location, and image picking to local adapters. It never starts the application server or reads its environment files. Playwright fulfills all admin API calls from fictional fixtures and blocks external origins except OpenStreetMap tile hosts. A demo-only token exists solely in the browser's local storage and has no server validity. No real account, rescue request, payment, or database mutation is used. Admin navigation is recorded by clicking the actual sidebar entries.

OpenStreetMap tiles are cached in `capture/tiles/`; their attribution remains inside the captured maps. Network requests and browser errors are recorded in `evidence/capture-report.json`. Raw navigation recordings are stored under `evidence/navigation/` and are ignored by Git. The request-form recording is `public/captures/mobile-request.mp4`. It is decoded at 60 FPS into `public/captures/request-frames/` for deterministic Remotion playback, avoiding frame-seeking errors in this screen recording. The conversion repeats source frames as necessary; it does not create new captured motion. Main-film playback slows that short interaction to 0.75×, while the mobile cutdown plays it at 1.3×.

The demo clock advances normally from 6 December 2026, 10:00 Asia/Manila, preserving animations while making appointment dates repeatable. Mobile `Inter` requests fall back to locally available Arial, as the repository does not bundle Inter. Native map rendering is represented by a Leaflet adapter using fixture coordinates and a demonstration route. It does not verify Google Maps, OS location permission, routing accuracy, travel time, service coverage, push notifications, or live socket delivery. File picking is disabled. App navigation is adapted to local URLs. Safe-area insets are zero inside the captured screen, with decorative device frames supplied by Remotion.

## Demonstration states and verified source

The film labels the UI footage “Actual application components · Demo data”; rescue scenes additionally identify the map/location demonstration. All names, account IDs, inventory quantities, amounts, dates, status records, and coordinates in the harness are fictional fixture data. Prices and metrics are demonstration values, not commercial claims.

Customer screens imported directly:

- `CustomerHome.tsx`: original home and service/product cards.
- `LocateLocation/CustomerLocation.tsx`: actual pin-location button, request sheet, mechanic-search overlay, assigned-mechanic and arrival panels.
- `LocateLocation/CustomerServiceStatus.tsx`: original completed-service receipt with supplied demo route parameters.
- `CustomerService/CustomerService.tsx`: service catalogue.
- `CustomerService/CustomerBooking.tsx`: mechanic picker, calendar, availability slots and reservation controls.
- `CustomerService/CustomerBookingProcess/CustomerBookingConfirmation.tsx`: original review-and-confirm screen.
- `CustomerService/CustomerBookingProcess/CustomerBookingStatus.tsx`: original pending-confirmation screen.

The request-form clip records real clicks on these original components: pin location, choose Motorcycle, enter Honda Click 125i, choose Flat Tire, confirm, and display the local mechanic-search state. The customer accepted/arrived states are supplied by the demo socket adapter. Mechanic footage imports `MechanicHome.tsx` and `MechanicReservation.tsx`; incoming requests and accepted jobs come from fixtures, while the arrival-button interaction runs the actual component handler against the local adapter. A completed-service receipt is demonstrated; no real job is completed. Customer and mechanic histories were inspected in source but are not independently exercised against a database.

Admin captures use the original `ViewDashboard.tsx`, `ViewBookings.tsx`, `ViewGPSTracking.tsx`, `ViewProducts.tsx`, `ViewServices.tsx`, and `ViewUsers.tsx`. Dashboard totals are calculated by the original component from fixtures, rather than drawn into the screenshots. The default GPS view is Taguig; the fictional Sam Garcia request is placed within that view. Other rescue fixture locations are demonstration coordinates in Manila. GPS records do not move live in the film.

Backend implementation was checked at these source boundaries:

- `server/src/features/tracking/controllers/requestAssistance.controller.ts` and `services/requestAssistanceService.ts` implement rescue creation.
- `server/src/features/socket/handlers/customer.handler.ts` wires `customer_request`, `send_location`, and `cancel_request`.
- `server/src/features/socket/handlers/mechanic.handler.ts` wires acceptance, arrival/status, location, and completion handlers.
- `server/src/features/socket/controllers/mechanicAccept.controller.ts`, `statusUpdate.controller.ts`, and `jobCompletion.controller.ts` broadcast accepted, arrival/status, and completed states.
- `server/src/features/appointments/controllers/createAppointment.controller.ts` accepts optional uploaded payment proof and creates the appointment through the service/repository path.
- The actual admin tracking service calls the implemented need-rescue, active-mechanics, active-jobs, and recent-rescues endpoints. The older `getActiveTracking.controller.ts` file is commented out; it is not treated as an operational endpoint.

These are **source checks and local UI demonstrations**, not an end-to-end deployment certification. No database-backed rescue, live GPS feed, or deployed payment flow was executed. The GCash component was inspected: it presents a QR code and proof upload, followed by pending payment verification. The film states this explicitly. Its personal QR asset is not shown, and no instant verification is implied. Cash bookings also remain pending staff confirmation.

## Branding and asset sources

The commercial logo assets `public/brand/logo.svg` and `public/brand/rider.svg` are byte-identical copies of the official `mobile/assets/icons/Logo.svg`. They supply the shared branding, intro emblem, and outro logo across all three compositions, preserving the SVG's colors, proportions, and transparency. Logos baked into authentic application captures remain part of that footage. Other supplied icons, splash assets, motorcycle Lottie JSON, and admin logos remain in `public/brand/`. Existing service and product photography is copied from `server/uploads/` into `public/demo-media/`, then displayed by the original application components. Mobile's header image is imported directly by its existing screen. No generated or unrelated UI imagery is used.

Campaign typography uses the repository's installed Space Grotesk font; its SIL Open Font License is included as `public/brand/SpaceGrotesk-OFL.txt`. RideMotto assets and supplied photography retain their existing ownership. OpenStreetMap map data attribution: https://www.openstreetmap.org/copyright.

## Soundtrack and effects

`scripts/audio.mjs` synthesizes an original 60-second instrumental score, plus independent transition/click/SFX stems for each edit. The score uses a deterministic seed, layered chord pads, bass, plucked melody, kick, and percussion. It includes no sampled music or third-party recording. WAV files are stereo, 48 kHz. Composition-level gain and end fades keep the soundtrack and effects independently controllable.

For a replacement, put your licensed track at `public/audio/soundtrack.mp3`, then run:

```powershell
npm run audio
npm run render
npm run verify
```

`npm run audio` analyzes actual decoded samples in 10 ms RMS windows, extracts local onset peaks with a 260 ms exclusion window, estimates BPM from onset intervals, and writes `src/audio.json` plus `evidence/audio-analysis.json`. The original score analysis reports 120 BPM. Scene changes use the fixed requested timings on the original 0.5-second beat grid; the progress accent responds to the measured onset positions. Original-score transition effects also follow those edit points. Replacing music updates the accent onsets automatically, but does **not** retime the specified storyboard: review and adjust cut timings and SFX events for a replacement with a different beat grid. This onset detector is intended for rhythmic material and is not a robust musical beat tracker for arbitrary audio.

Remotion props: `musicVolume` and `sfxVolume` range from 0 to 1; set either to 0 to mute its stem. `soundtrack` optionally overrides the public-relative filename. The default mix uses music 0.8 and SFX 0.65. Studio's props editor supports preview changes. Final exports receive a two-pass EBU R128 loudness master targeting -16 LUFS and -1.5 dB true peak, using FFmpeg while copying video without re-encoding. Studio plays the unmastered mix. `scripts/master.mjs` can also master existing exports independently. Programmatic renders can pass the props to both composition selection and rendering; see the [Remotion rendering API](https://www.remotion.dev/docs/renderer/render-media).

## Verification evidence

- `evidence/compositions.json`: dimensions, durations, FPS and props read by Remotion.
- `evidence/frames/`: representative frames covering every scene and substate in each edit.
- `evidence/studio-preview.png`, `studio-playback.png`, and `studio-report.json`: local Studio preview and playback check.
- `evidence/capture-report.json`: isolated capture network log and runtime errors.
- `evidence/interaction-recording.json`: actual request-form interaction provenance.
- `evidence/audio-analysis.json`: measured score onsets and BPM.
- `evidence/verification.json`: ffprobe output summary, complete FFmpeg A/V decode result, measured integrated loudness and true peak for every final MP4.
- `evidence/source-manifest.json`: original source/brand asset hashes and captured-asset hashes.

Motion is deterministic and frame based: `Sequence`, `spring`, `interpolate`, masked typography, perspective device entrances, browser camera zooms, cursor emphasis and paced interface match cuts. No CSS animation drives the final video timeline. Live application animations are baked into the captured footage. Representative frames are checked visually for framing, legibility, clipping, and correct demonstration states. Full decoding checks every encoded frame and audio packet; it does not constitute real-world workflow testing.

## Transition and sound review revision

The original cut points and 60/30/30-second durations remain unchanged. Scenes now overlap for 30 frames instead of fading to a flat background before every cut. The problem/brand and ecosystem reveals use a masked push-in; the customer phone and admin browser retain their geometry across related views; rescue assistance uses a directional wipe; booking and monitoring use pull-back reveals; management views use shared browser navigation, a horizontal wipe, and an upward mask. The closing background dissolves before the logo appears, avoiding overlapping titles. Fast push-ins have a brief, restrained blur. Booking and mechanic state changes blend inside stable device frames.

`src/timing.json` supplies the scene boundaries, request-footage retiming anchors, and local interaction frames. Mobile touch rings use the captured 390 × 844 screen coordinates inside each device, so they follow its rotation and scale. The request clip skips its initial loading frames and holds the existing captured states for legibility. Mechanic acceptance and arrival taps precede their matching demo UI responses. Completion is an editorial state reveal, rather than a tap that falsely bypasses the app's completion/payment workflow. Desktop cursor tips arrive at actual sidebar entries two frames before pressing; the existing destination screenshot appears six frames after the press. Decorative clicks on metrics and screen imagery have been removed. Screenshot navigation and booking montage changes remain clearly identified demo footage, not live application execution.

Run `npm run sfx` to regenerate only the three SFX stems. The original soundtrack and audio-analysis metadata are preserved. Synthesized mouse clicks, soft mobile taps, differentiated directional swipes, restrained whooshes, reveal impacts, anticipation risers, and a completion chime are scheduled from the same frame events as the visuals. There are no fixed-offset filler clicks. Each frame corresponds to exactly 800 stereo sample pairs at 48 kHz; music and effects retain their independent volume props.

Run `node scripts/review-motion.mjs` while Studio is running to capture boundary and interaction-frame evidence for all three compositions, check pointer arrival and touch coordinates, match each UI event to its sound cue, verify playback advances, and verify protected assets against `evidence/enhancement-baseline.json`. Results are saved under `evidence/motion-review/`, with the audio cue sheet at `evidence/sfx-sync.json`. This revision is for Studio review: the existing files in `../out/` have not been re-rendered.
