# Amer Karim - Heat and Latent Heat Lab

The heat chapter of the Thanawiya physics course as a working page: specific heat, mixing two masses,
the specific heat measured by electrical heating, and latent heat for melting, boiling, condensing and
freezing.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **Q = m c dT** for the materials on the course sheet (water 4180, ice 2100, aluminium 900, copper
  385, iron 450, glass 840, lead 130, brass 380 J/(kg K)).
- **Mixing**: the final temperature from the energy balance, with the heat lost by one mass shown
  next to the heat gained by the other.
- **Lab specific heat**: `c = V I t / (m dT)` from a heater reading, with the electrical energy and
  the heater efficiency next to it.
- **Latent heat**: `Q = m L` for melting ice (334 kJ/kg) and boiling water (2.26 MJ/kg), both ways.
- **Ice below zero to warm water**: the three stages added up separately so you can see where the
  energy goes.
- Refusals: a zero mass, a zero rise in temperature, an unknown material, text that is not a number
  and an impossible ice range all raise a clear message instead of a made-up answer.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page
still loads `lib.js`.

## Files

- `lib.js` - every calculation and both tables, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/heat.test.mjs` - the suite.

## License

MIT, Amer Karim.