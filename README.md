# Samvit

A school skill-development programme: trained college-student mentors, a hackathon finale instead of exams, and a certificate.
This repo holds the Samvit website (landing page, student dashboard, faculty dashboard).

## Run it
Open `index.html` in a browser. It is one self-contained file, so it also works on any static host (Cloudflare Pages, GitHub Pages).

## Edit it
The page in `index.html` is built from the files in `src/`:

- `src/parts/`: styles (`*.css`), page markup (`student*.html`, `faculty.html`) and scripts (`common.js`, `room.js`, `student.js`, `faculty.js`)
- `src/site_template.html`: the landing page and sign-in shell
- `src/build_site.py`: joins everything into one file

```
cd src
python3 build_site.py     # writes src/site.html
cp site.html ../index.html
```

## Status
Login, classes, XP and the leaderboard use sample data stored in the browser. A real backend (Supabase) is planned.
