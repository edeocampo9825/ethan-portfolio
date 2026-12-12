# EthanDev. Portfolio — Updated Source Files

This package contains the updated HTML, CSS, and JavaScript source files for the portfolio.

## Files
- `index.html` — updated home page with selected projects and a build approach
- `projects.html` — focused project list with completed projects and one work-in-progress
- `about.html` — grouped technical skills and leadership summary
- `highlights.html` — new page for leadership roles, recognitions, and academic milestones
- `contact.html` — contact form prepares an email draft instead of falsely reporting that a message was sent
- `mygame.html` and `sti-notifier.html` — additional project breakdown sections
- `changelog.html` — carried over from the original site
- `style.css` and `script.js` — styles and interactions for the updated pages

## Important: keep your existing asset folders
The uploaded source files reference files that were not part of the upload, including:
- `assets/profile.jpg`
- `assets/mygame-preview.png`
- `assets/sti-notifier-preview.png`
- `assets/MyGame.zip`
- `assets/Ethan-Harvey-De-Ocampo-Resume.docx`
- `images/` school logo files

Keep your original `assets/` and `images/` folders when copying these updated source files into your project.

## Apply the update
1. Make a backup of your current portfolio folder.
2. Copy the files in this package into the root of your existing portfolio project, replacing matching source files.
3. Keep the existing `assets/` and `images/` folders.
4. Open `index.html` locally and check the pages, theme toggle, navigation, filters, and links.
5. Deploy the updated folder to Vercel.

## Contact form note
No server-side form service was configured in the source you provided. The updated form therefore opens the visitor's default email app with a prefilled draft. The visitor must press Send in that email app. For direct website submissions without opening an email app, connect a form backend/service later.


PREVIEW IMAGE FIX
The Home, Projects, MyGame, and STI Notifier pages now use uniquely named clean preview files:
- assets/mygame-preview-clean.webp
- assets/sti-notifier-preview-clean.webp
These avoid accidentally loading older preview files from an earlier local project copy. Copy the complete assets folder when updating.
