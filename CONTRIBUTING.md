# Contributing to Playwright Visual Report

First off, thanks for taking the time to contribute! This project is built by humans, for humans working with AI.

## Code of Conduct

Be kind. Be helpful. We're all here to make development workflows better.

## How Can I Contribute?

### Reporting Bugs

Before creating a bug report, please check existing issues to avoid duplicates.

When reporting a bug, include:
- **A clear, descriptive title**
- **Steps to reproduce** the issue
- **Expected behavior** vs what actually happened
- **Screenshots** if applicable
- **Environment details** (OS, Node.js version, browser)

### Suggesting Features

Feature suggestions are welcome! Please:
- Use a clear, descriptive title
- Explain why this feature would be useful
- Provide examples of how it would work

### Pull Requests

1. Fork the repo and create your branch from `main`
2. If you've added code, add tests if applicable
3. Ensure the test suite passes
4. Make sure your code lints
5. Write a clear PR description

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/playwright-visual-report.git
cd playwright-visual-report

# Install dependencies
npm install

# Build the project
npm run build

# Link for local testing
npm link
```

## Project Structure

```
playwright-visual-report/
├── src/
│   ├── index.ts      # Main exports
│   ├── cli.ts        # CLI entry point
│   ├── generator.ts  # Report generation logic
│   ├── template.ts   # HTML template with embedded JS
│   └── types.ts      # TypeScript interfaces
├── dist/             # Compiled output
├── package.json
├── tsconfig.json
└── README.md
```

## Style Guide

- Use TypeScript
- Use ESM modules
- Keep functions focused and well-named
- Add JSDoc comments for public APIs
- Follow existing code patterns

## Testing Changes

After making changes:

```bash
# Build
npm run build

# Test with a real Playwright project
cd /path/to/your/playwright/project
npx playwright test
pvr generate
```

## Questions?

Feel free to open an issue for any questions about contributing.
