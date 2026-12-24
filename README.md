# Pack

Packing lists that work themselves out.

**[Open the app](https://codemastervy.github.io/pack/)**. It's the full app, not a demo: nothing to sign up for, and everything you enter is saved in your browser on your device.

<p>
  <img src="docs/screenshots/laptop.png" alt="pack on a laptop" width="49%">
  <img src="docs/screenshots/laptop-2.png" alt="Another pack screen on a laptop" width="49%">
</p>
<p align="center"><img src="docs/screenshots/phone.png" alt="pack on a phone" width="280"></p>

- **Plan a trip:** nights away, what kind of trip (flying, road trip, beach, hiking, city, work, camping, snow, with kids, with a pet, overseas, a wedding, filming with a camera or drone) and the weather. Pack builds the list from about 90 rules, with counts that fit: 9 nights gets 8 pairs of socks, a weekend gets 3; washing available caps clothes at about four days' worth.
- **Tick things off** as they go in the bag, with a progress bar, per-section groups and "hide packed". Change counts, rename or move things, take them off, or add several of your own at once ("snorkel x2, 3 books").
- **Before you go:** the jobs people forget (check in, tyres, rubbish, windows), and a note on what has to go in carry-on when you're flying.
- **Remembers:** anything you add by hand comes back on future trips of the same kind ("Snorkel" for beach trips).
- **Change the trip** (another night, rain forecast) and the list updates, keeping your ticks, your own items, the counts you changed and the things you took off.
- **Use again** for a trip you repeat, **share** or print the list, untick it for **packing to come home**, or get a calendar reminder the night before.
- Works on phones and laptops, light and dark mode, and without a connection. Everything is stored in your browser; back up and restore as a file.

## Sync across devices (optional, not switched on)

A Cloudflare Worker with passkey sign-in and a D1 database is ready in `worker/`, and the app side is in `src/cloud/`. It stays off until you deploy the Worker and set one repo variable. See [docs/CLOUD.md](docs/CLOUD.md).

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm test
npm run build    # static files in dist/
```
