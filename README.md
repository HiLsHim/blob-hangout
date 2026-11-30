# Blob Hangout — 3D small detailed city prototype

A mobile-friendly 3D social hangout prototype with a single shared Supabase Realtime channel called `blob-hangout-global-v1`.

## Included
- 3D third-person camera and a compact, detailed low-poly town with central plaza, fountain, benches, shops, trees and waterfront.
- One shared global lobby (no room codes).
- Blob movement, nickname and colour.
- Mobile joystick, jump and fly controls; WASD/arrow keys on desktop.
- Giant, Speed, Super Jump, Fly and Rainbow power toggles.
- PWA manifest, service worker and iPhone home-screen icon.

## Setup multiplayer
1. Create a project at https://supabase.com/.
2. In project settings, find Project URL and the public anon/publishable key.
3. Enable Realtime for your project. This prototype uses Realtime Broadcast and Presence; it does not need a database table.
4. Open the game, tap the menu button, paste the URL and public key, and save. Share the same site with players.
5. Everyone joins the same fixed global channel. Do not share a secret/service-role key; only use the public browser key.

## Publish with GitHub Pages
1. Create a GitHub repository.
2. Upload all files from this folder to the repository root.
3. Go to Settings → Pages → Deploy from a branch.
4. Choose `main` and `/ (root)`, then Save.
5. Open the HTTPS Pages URL in Safari on iPhone.
6. Safari Share → Add to Home Screen.

## Important prototype limitations
- The listed powers are unlocked for testing and saved in localStorage on that device. They are not yet synced to a player account or backed by real purchases. Clearing browser data or switching devices can reset this prototype ownership.
- No payment processing is included. Real-money purchases require a secure server-side purchase verification flow; never grant paid powers based only on browser/localStorage data.
- This is a prototype global lobby, not a production MMO server. Realtime Broadcast is client-trusted, and positions can be spoofed. Large player counts need an authoritative server, interest management, rate limits, moderation and persistent accounts.
- The city is a procedural starter map, not a finished detailed open-world city.
- Chat is intentionally not included yet. Add moderation/reporting and safety controls before adding public chat.
- Multiplayer requires internet. The service worker caches the app shell only.


Visual update: the blob avatars now use a glossy lime-green jelly style with a dark green outline and large black eyes. The compact city has been restyled as a night-time downtown skyline with taller towers, glowing windows, rooftop beacons, and warm street lamps.


## PC and laptop controls
- Move: WASD or arrow keys
- Jump: Space
- Toggle Fly: F
- Rotate third-person camera: click and drag the mouse
- The mobile joystick and touch buttons remain available on phones and tablets.
