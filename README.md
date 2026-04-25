# Security Operations Master Training

Author: Ravi Karnani

Copyright 2026 Ravi Karnani. All rights reserved.

## What this is

This is a static, GitHub Pages-ready training website for:

- Security Information and Event Management tools
- Extended Detection and Response
- Security Orchestration Automation and Response
- Detection Engineering
- Monitoring and observability
- Log analysis
- Threat intelligence and Digital Forensics and Incident Response tools
- Cloud computing across Amazon Web Services, Microsoft Azure, Google Cloud Platform, and Hybrid Cloud
- Security Operations Center and Digital Forensics and Incident Response workflows

## Files

- `index.html` - main page structure
- `assets/styles.css` - dark animated design
- `assets/app.js` - interactive behavior, progress tracking, search, scenario lab
- `assets/data.js` - all editable training content
- `assets/telemetry-map.svg` - visual asset used on the first screen

## How to update the training content

Open `assets/data.js`.

Each module has this structure:

```js
{
  id: "module-id",
  kicker: "Short label",
  title: "Module title",
  summary: "Module summary",
  lessons: [
    {
      title: "Lesson title",
      body: "Lesson explanation",
      points: ["Point 1", "Point 2"]
    }
  ],
  tools: [
    {
      name: "Tool name",
      category: "Tool category",
      fullForm: "Full abbreviation or expansion",
      what: "What it is",
      does: "What it does",
      features: ["Feature 1", "Feature 2"],
      remember: "Memory hook",
      interview: "Interview answer",
      scenarios: [
        {
          title: "Scenario title",
          signal: "What alert or symptom appears",
          steps: ["Step 1", "Step 2", "Step 3"],
          result: "Final answer or outcome"
        }
      ]
    }
  ]
}
```

After editing, open `index.html` in a browser and check the page.

## GitHub Pages deployment

1. Create a new GitHub repository.
2. Upload all files from this folder to the repository root.
3. Go to repository `Settings`.
4. Open `Pages`.
5. Select `Deploy from a branch`.
6. Choose the `main` branch and `/root`.
7. Save and wait for GitHub Pages to publish the site.

## Local use

This site does not require a build step. Open `index.html` directly in a browser.

## Ownership

Author: Ravi Karnani

Copyright 2026 Ravi Karnani. All rights reserved.
