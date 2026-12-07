# OTOCASA website — deploy notes

Static multi-page site (55 pages). Upload the whole folder to Netlify / Cloudflare Pages (drag and drop). No build step.

## Photos to add (put in `images/`, any missing one is simply hidden)
Use real photographs of your own projects (landscape, ~1600px wide, JPG under 400 KB).
The pages look complete without them; add them as you collect good shots.

| File | What it should show |
|---|---|
| images/about-office.jpg | A.G.R Automation office entrance, Chandi Vyapar Bhawan, Patna |
| images/about-team.jpg | The A.G.R Automation team on site |
| images/architects-floorplan.jpg | An architect's floor plan on a desk with lighting and automation notes |
| images/brands/berker.png | Berker logo (transparent PNG, ~300px wide) |
| images/brands/litomatic.png | Litomatic logo (transparent PNG, ~300px wide) |
| images/brands/lumi.png | Lumi (Aqara) logo (transparent PNG, ~300px wide) |
| images/brands/starke-sound.png | Starke Sound logo (transparent PNG, ~300px wide) |
| images/brands/vibroxx.png | Vibroxx logo (transparent PNG, ~300px wide) |
| images/cap-cctv.jpg | Dome camera mounted on a building wall |
| images/cap-climate.jpg | Wall AC thermostat showing the room temperature |
| images/cap-dali.jpg | Office ceiling with addressable linear lighting |
| images/cap-energy.jpg | DIN-rail relay and distribution panel |
| images/cap-panels.jpg | Two-button keypad installed on a wall column |
| images/cap-presence.jpg | Corridor with ceiling presence sensor |
| images/cap-security.jpg | Smart lock on an apartment entrance door |
| images/cap-sensors.jpg | Row of small wall and ceiling sensors |
| images/cap-smart-lighting.jpg | Scene keypad labelled spot, cove, relax and night, with a universal socket |
| images/cost-planning.jpg | A floor plan with a lighting and automation layout marked on it |
| images/curtain-motors.jpg | A living room with motorised curtains half open |
| images/guide-automation-2.jpg | Multi-panel switch plate on a textured wall |
| images/guide-automation.jpg | Wall keypad with a universal USB socket |
| images/guide-cctv-2.jpg | NVR and PoE switch in a network rack |
| images/guide-cctv.jpg | Dome camera on a building entrance |
| images/guide-lighting-2.jpg | Downlights and wall lighting in a home cinema |
| images/guide-lighting.jpg | Layered lighting in a lounge with an arch light sculpture and downlights |
| images/guide-networking-2.jpg | Ceiling-mounted Wi-Fi access point in a home |
| images/guide-networking.jpg | Neatly terminated network rack with patch panel |
| images/guide-theatre-2.jpg | Acoustic wall panelling and tiered seating platform in a theatre room under construction |
| images/guide-theatre.jpg | Home cinema with five red recliners and a ceiling cove |
| images/home-proj-1.jpg | Private home theatre with red recliners and acoustic wall panels |
| images/home-proj-2.jpg | Media lounge with a curved sofa and sculptural arch light |
| images/home-proj-3.jpg | Touch screen and scene keypad installed on a feature wall |
| images/projector-room.jpg | Laser projector, ALR screen and speakers in a home theatre |
| images/projects-detail.jpg | Close-up of a finished keypad and universal socket installation |
| images/service-audio-visual.jpg | Projection screen wall with built-in speakers and a media cabinet |
| images/service-home-automation.jpg | Touch panel with scene and climate icons on a living room wall |
| images/service-home-theatre.jpg | Home cinema with two rows of red recliners and acoustic wall panels |
| images/service-lighting.jpg | Gold control panel with labelled lighting scenes: spot, wall washer, dining and mandir |
| images/service-networking.jpg | Neatly terminated network cabinet with patch panel |
| images/services-overview.jpg | Technician commissioning a control panel with relays and dimmers |
| images/smart-switches.jpg | Glass touch panel switch on a wall |
| images/space-apartments.jpg | Modern apartment living room with wall controls |
| images/space-government.jpg | Government building facade lit at dusk |
| images/space-healthcare.jpg | Clinic waiting area with soft lighting |
| images/space-highrise.jpg | High-rise residential tower at dusk |
| images/space-hotels.jpg | Hotel lobby with warm architectural lighting |
| images/space-malls.jpg | Shopping mall atrium with architectural lighting |
| images/space-offices.jpg | Open-plan office with ceiling lighting |
| images/space-parking.jpg | Basement car park with guidance lights |
| images/space-villas.jpg | Media lounge and home theatre in a residence |

`hero-home.jpg` = full-width background of the homepage hero (a dark, moody interior works best).
Brand logos: PNG with transparent background, ~300px wide, in `images/brands/` (e.g. `abb.png`). Without them the brand name shows as text.

## Forms
`main.js` top: Web3Forms key, Notion Worker URL, WhatsApp number. All three are already set.

## Interactive demos (no setup needed)
- Living-room simulator: home, how-automation-works, villas, smart-lighting, presence-energy-saving, climate-control
- Floor plans by apartment size (1 / 2 / 3 BHK): apartments
- Building dashboard (time of day, zones, kW): offices, malls-retail, hotels, healthcare, government, high-rise-buildings
- Parking: smart-parking
- DALI fixtures, groups and daylight dimming: dali-lighting
- Wireless mesh vs wired bus fault demo and chooser: wireless-vs-wired
All demos are labelled illustrative. Files: `demo.js`, `demo2.js`, `demo.css`.

## Editing content
Solution page content lives in the generator (`spaces_data.py`, `caps_data.py`). Size bands in the "Packages by scale" sections are planning guides; adjust them to match how you actually scope projects.

## Please verify before going live
- Size bands (sq ft / rooms) on every space page match how you scope.
- Brand blurbs on brands.html (especially Vibroxx, Ourican, Lumi, Legrand) match what you actually supply.
- Standards named: IS 9583, NBC 2016 (lighting-design page).
- DALI facts (DALI-2, up to 64 addresses per line) and the worked energy example on presence-energy-saving (illustrative, assumptions shown).
- The building dashboard shows saving percentages computed from made-up loads and occupancy. They are labelled illustrative; do not quote them as results. Change the profiles in `demo2.js` (PRE) if you want them closer to a real building.
- Hours (Mon-Sat 11-6:30) and region list.
- Prices on home-automation-cost.html come from you: Zigbee from Rs 25,000 (up to Rs 20-25 lakh for large projects), KNX and DALI from Rs 2.5 lakh. Confirm whether they exclude GST and edit the page if not.
- No project names, client names, testimonials or savings percentages are claimed anywhere. Add them only if you can stand behind them.
- Support page (support-amc.html) sends service requests through the same form pipeline as enquiries, with a generated reference like SR-261112-4821.
- No OTOCASA mobile app or product range is shown — add pages only if they exist.
