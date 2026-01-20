import * as fs from 'fs';
import * as path from 'path';
import { PlaywrightResults, Screenshot, ReportConfig } from './types.js';
import { getHtmlTemplate } from './template.js';

export async function generateReport(config: ReportConfig): Promise<string> {
  const {
    title = 'Visual Test Report',
    outputDir = './visual-report',
    resultsPath = './test-results/results.json',
    screenshotsDir = './test-results',
  } = config;

  // Create output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Read Playwright results
  let results: PlaywrightResults;

  if (fs.existsSync(resultsPath)) {
    const rawResults = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));
    results = parsePlaywrightResults(rawResults, screenshotsDir);
  } else {
    // Generate from screenshots directory
    results = generateFromScreenshots(screenshotsDir);
  }

  // Copy screenshots to output directory
  const screenshotsOutputDir = path.join(outputDir, 'screenshots');
  if (!fs.existsSync(screenshotsOutputDir)) {
    fs.mkdirSync(screenshotsOutputDir, { recursive: true });
  }

  for (const screenshot of results.screenshots) {
    if (fs.existsSync(screenshot.path)) {
      const destPath = path.join(screenshotsOutputDir, path.basename(screenshot.path));
      fs.copyFileSync(screenshot.path, destPath);
      screenshot.path = `screenshots/${path.basename(screenshot.path)}`;
    }
  }

  // Generate HTML
  const html = getHtmlTemplate(title, results);

  // Write HTML file
  const htmlPath = path.join(outputDir, 'index.html');
  fs.writeFileSync(htmlPath, html);

  return htmlPath;
}

function parsePlaywrightResults(raw: any, screenshotsDir: string): PlaywrightResults {
  const screenshots: Screenshot[] = [];
  const tests: any[] = [];

  // Parse Playwright JSON format
  if (raw.suites) {
    for (const suite of raw.suites) {
      parsePlaywrightSuite(suite, tests, screenshots, screenshotsDir);
    }
  }

  // Find any additional screenshots in the directory
  if (fs.existsSync(screenshotsDir)) {
    const files = fs.readdirSync(screenshotsDir);
    for (const file of files) {
      if (file.match(/\.(png|jpg|jpeg|gif)$/i)) {
        const filePath = path.join(screenshotsDir, file);
        const exists = screenshots.some(s => path.basename(s.path) === file);
        if (!exists) {
          screenshots.push({
            name: file.replace(/\.[^.]+$/, ''),
            path: filePath,
            testName: 'Manual Screenshot',
            timestamp: fs.statSync(filePath).mtimeMs,
          });
        }
      }
    }
  }

  return {
    stats: {
      total: tests.length,
      passed: tests.filter(t => t.status === 'passed').length,
      failed: tests.filter(t => t.status === 'failed').length,
      skipped: tests.filter(t => t.status === 'skipped').length,
      duration: tests.reduce((sum, t) => sum + t.duration, 0),
    },
    tests,
    screenshots,
  };
}

function parsePlaywrightSuite(suite: any, tests: any[], screenshots: Screenshot[], screenshotsDir: string): void {
  if (suite.specs) {
    for (const spec of suite.specs) {
      for (const test of spec.tests || []) {
        const result = test.results?.[0];
        if (result) {
          tests.push({
            name: `${suite.title} > ${spec.title}`,
            status: result.status,
            duration: result.duration || 0,
            error: result.error?.message,
            screenshots: [],
            retry: result.retry || 0,
          });

          // Extract attachments
          if (result.attachments) {
            for (const attachment of result.attachments) {
              if (attachment.contentType?.startsWith('image/') && attachment.path) {
                screenshots.push({
                  name: attachment.name || 'screenshot',
                  path: attachment.path,
                  testName: `${suite.title} > ${spec.title}`,
                  timestamp: Date.now(),
                });
              }
            }
          }
        }
      }
    }
  }

  if (suite.suites) {
    for (const childSuite of suite.suites) {
      parsePlaywrightSuite(childSuite, tests, screenshots, screenshotsDir);
    }
  }
}

function generateFromScreenshots(screenshotsDir: string): PlaywrightResults {
  const screenshots: Screenshot[] = [];

  function scanDir(dir: string): void {
    if (!fs.existsSync(dir)) return;

    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDir(fullPath);
      } else if (entry.name.match(/\.(png|jpg|jpeg|gif)$/i)) {
        screenshots.push({
          name: entry.name.replace(/\.[^.]+$/, ''),
          path: fullPath,
          testName: path.relative(screenshotsDir, dir) || 'Screenshots',
          timestamp: fs.statSync(fullPath).mtimeMs,
        });
      }
    }
  }

  scanDir(screenshotsDir);

  return {
    stats: {
      total: screenshots.length,
      passed: screenshots.length,
      failed: 0,
      skipped: 0,
      duration: 0,
    },
    tests: [],
    screenshots,
  };
}
