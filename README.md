# Fahim Ahmad | Engineering portfolio · Aero edition

## Preview

Extract this whole ZIP and open `index.html` in a modern browser. No installation or build step is needed. Photos, fonts, badges and both CVs are local. The video demos, social profiles and credential verification pages require internet access.

When opened from your computer, video links go directly to YouTube. On a web server they open in a dialog with a direct YouTube link. For a local web-server preview you can run `python -m http.server 8000` from the extracted folder and open http://localhost:8000/.

## Publish to GitHub Pages

1. Extract the ZIP. Open the folder that contains `index.html`.
2. Copy the extracted contents into the publishing root of your `FahimAhmad-BD.github.io` repository. Keep the Google ownership verification file, `CNAME`, `index.html`, `.nojekyll`, `robots.txt`, `sitemap.xml` and the `css`, `js`, `docs`, `images`, `fonts` and `projects` folders together. The empty `.nojekyll` file is intentional. Keep the custom domain set to `fahimahmad.com` in the repository’s Pages settings.
3. Commit and push the changes to your GitHub Pages publishing branch. This package needs no dependencies or build command.
4. After publication, open https://fahimahmad.com/ and check the homepage, a project and both CV downloads.

The homepage and six project pages retain their existing paths. The canonical links, structured data, social previews, sitemap and robots.txt use https://fahimahmad.com/. If you change domains, update that address in those files.

## Glass theme and interaction

The portable edition combines the styles in `css/style.css` and the scripts in `js/main.js`. The glass controls and surface lighting start at the Liquid glass comment. The pointer is drawn from `images/aero.svg`. Mesh density, the hover lights and motion preferences are handled by the final section of the script.

The mesh reacts to the mouse, scrolling and taps. It settles when idle. With reduced motion enabled it remains still, and in forced-colors mode the mesh is hidden.

## Edit the portfolio

- Edit `index.html` for the headline, highlighted results, project cards, career, education, extracurricular activities, credentials and contact details. Each project card uses a category in its `data-kind` attribute that matches a filter button.
- Edit the six files in `projects/` for case-study copy, specifications, gallery links and captions.
- Replace the files in `docs/` under the same names to update the CVs. Update any changed CV descriptions, filenames, navigation links and footer details on all seven pages.
- Adjust colors, type and responsive layouts in `css/style.css`. The first section defines the design variables. The code in `js/main.js` controls navigation, the photo carousel, filters, dialogs and copy-email action.
- Keep the typeface licenses in `fonts/` with the font files. The images directory includes the optimized assets used by this edition. Keep the source photography separately for future editing.

The homepage photos change every 18 seconds with a 1.4-second crossfade. Using an arrow or swiping resets the countdown. If reduced motion is enabled, the photos change manually without animation.

Use the arrow buttons to browse the workshop photos and project galleries. With gallery controls focused, the left and right arrow keys change the image. Escape closes a dialog or the mobile menu.

## Portrait and organisation logos

The header, footer and browser icon use the supplied portrait in `images/profile.webp`. The employer logos in `images/organizations/` are the supplied files for RB Labs, Cybernetics, Walton Digi-Tech and Spectrum. The two Cybernetics positions share one image.

The Education section is at `index.html#education`. The three extracurricular activities are at `index.html#eca`. Each entry contains a summary and expandable role details based on Fahim Ahmad’s descriptions. The screenshots are not part of the public files.

The university and student organisation marks are stored locally. Their sources are listed below.

- [AUST crest](https://iums.aust.edu/pg-admission/logo-aust.png) from the university admissions portal
- [Innovation and Design Club logo](https://austidc.org/wp-content/uploads/2021/08/idc-logo.png) from the club website
- [AUST Mars Rover logo](https://bd.linkedin.com/company/aust-mars-rover) from the team’s LinkedIn profile
- [AUST Rocketry logo](https://graph.facebook.com/110118314858746/picture?type=large) from the team’s Facebook profile, linked from [its directory listing](https://www.engineering10.com/BD/Dhaka/110118314858746/AUST-Rocketry)
