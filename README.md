# Playwright Visual Report

> Interactive visual test reports with contextual commenting — designed for AI-assisted workflows

[![npm version](https://img.shields.io/npm/v/playwright-visual-report.svg)](https://www.npmjs.com/package/playwright-visual-report)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Transform your Playwright test screenshots into an interactive report where you can annotate, comment, and generate formatted feedback — perfect for Claude Code, ChatGPT, or any AI-powered development workflow.

![Screenshot of playwright-visual-report](https://via.placeholder.com/800x450?text=Interactive+Visual+Report)

## Why This Exists

When reviewing visual test results with AI coding assistants, you often need to:

1. Look at screenshots from failed or completed tests
2. Identify specific UI issues or areas needing attention
3. Communicate those findings precisely to your AI assistant

**Playwright Visual Report** bridges this gap by letting you:

- Draw selection boxes directly on screenshots
- Add contextual comments to specific regions
- Generate a single, copy-paste-ready command with all your feedback
- Use that command in Claude Code, ChatGPT, or any AI assistant

## Features

- **Interactive Screenshot Viewer** — Browse all test screenshots in a clean sidebar
- **Visual Annotations** — Draw boxes on any area of a screenshot to highlight it
- **Contextual Comments** — Add detailed feedback tied to specific regions
- **AI-Ready Output** — One-click copy of formatted feedback for AI assistants
- **Test Statistics** — See pass/fail/skip counts at a glance
- **Dark Mode** — Easy on the eyes during late-night debugging sessions
- **Keyboard Shortcuts** — Navigate efficiently with `←` `→` `Delete` keys
- **Local Persistence** — Comments saved to localStorage, survives page refresh
- **Zero Dependencies at Runtime** — The generated HTML report is completely standalone

## Installation

```bash
npm install -g playwright-visual-report
```

Or use with npx:

```bash
npx playwright-visual-report generate
```

## Quick Start

### 1. Run Your Playwright Tests

First, ensure your Playwright config generates JSON results and screenshots:

```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    screenshot: 'on', // or 'only-on-failure'
  },
});
```

Run your tests:

```bash
npx playwright test
```

### 2. Generate the Visual Report

```bash
npx playwright-visual-report generate
```

This will:
- Read your `test-results/results.json`
- Collect all screenshots from `test-results/`
- Generate an interactive HTML report in `./visual-report/`
- Open it in your browser

### 3. Annotate and Comment

1. Click any screenshot in the sidebar
2. Draw a selection box on the area you want to comment on
3. Add your feedback in the modal
4. Repeat for all issues you find

### 4. Copy the AI Command

Click the **Copy for Claude** button to get a formatted command like:

```
Please review the following visual feedback from my Playwright tests:

Screenshot: homepage-initial-load.png
Region: (120, 45) to (340, 120)
Comment: The navigation bar is misaligned on mobile viewport. The hamburger menu icon overlaps with the logo.

Screenshot: checkout-form.png
Region: (200, 300) to (450, 380)
Comment: Form validation error messages are not visible. They should appear below each invalid field.

Please address these visual issues in the codebase.
```

## CLI Reference

### `generate` (alias: `gen`)

Generate a visual report from Playwright test results.

```bash
pvr generate [options]
```

| Option | Description | Default |
|--------|-------------|---------|
| `-t, --title <title>` | Report title | `"Visual Test Report"` |
| `-o, --output <dir>` | Output directory | `./visual-report` |
| `-r, --results <path>` | Path to Playwright results.json | `./test-results/results.json` |
| `-s, --screenshots <dir>` | Screenshots directory | `./test-results` |
| `--no-open` | Don't open browser after generating | — |

### `serve`

Open an existing visual report.

```bash
pvr serve [options]
```

| Option | Description | Default |
|--------|-------------|---------|
| `-d, --dir <dir>` | Report directory | `./visual-report` |

## Programmatic Usage

You can also use playwright-visual-report as a library:

```typescript
import { generateReport } from 'playwright-visual-report';

const reportPath = await generateReport({
  title: 'My Test Report',
  outputDir: './my-report',
  resultsPath: './test-results/results.json',
  screenshotsDir: './test-results',
});

console.log(`Report generated: ${reportPath}`);
```

## Integration with CI/CD

### GitHub Actions Example

```yaml
- name: Run Playwright tests
  run: npx playwright test

- name: Generate Visual Report
  if: always()
  run: npx playwright-visual-report generate --no-open

- name: Upload Visual Report
  uses: actions/upload-artifact@v4
  if: always()
  with:
    name: visual-report
    path: visual-report/
    retention-days: 30
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `←` | Previous screenshot |
| `→` | Next screenshot |
| `Delete` / `Backspace` | Delete selected comment |
| `Escape` | Cancel current selection |

## FAQ

### Can I use this without Playwright?

Yes! If no `results.json` is found, the tool will scan the screenshots directory and create a report from any `.png`, `.jpg`, `.jpeg`, or `.gif` files it finds.

```bash
pvr generate -s ./my-screenshots
```

### How do I customize the output format for different AI assistants?

The current output format works well with most AI assistants. If you need a different format, you can modify the generated text in the output textarea before copying.

### Are my comments stored anywhere?

Comments are stored in your browser's localStorage, tied to the specific report. They persist across page refreshes but are not uploaded anywhere. Your feedback stays private.

### Can I share annotated reports with my team?

The HTML report itself is shareable, but comments are stored locally. For team sharing, copy the generated output text and share that with your team or AI assistant.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Development

```bash
# Clone the repo
git clone https://github.com/SeanZoR/playwright-visual-report.git
cd playwright-visual-report

# Install dependencies
npm install

# Build
npm run build

# Link for local testing
npm link

# Run locally
pvr generate -s ./test-screenshots
```

## License

MIT License - see the [LICENSE](LICENSE) file for details.

---

Built with care for humans who work with AI. If this tool saves you time, consider giving it a star on GitHub!
