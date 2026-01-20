#!/usr/bin/env node

import { Command } from 'commander';
import { generateReport } from './generator.js';
import open from 'open';
import * as path from 'path';

const program = new Command();

program
  .name('playwright-visual-report')
  .description('Generate interactive visual test reports with contextual commenting for Claude Code workflows')
  .version('1.0.0');

program
  .command('generate')
  .alias('gen')
  .description('Generate a visual report from Playwright test results')
  .option('-t, --title <title>', 'Report title', 'Visual Test Report')
  .option('-o, --output <dir>', 'Output directory', './visual-report')
  .option('-r, --results <path>', 'Path to Playwright results.json', './test-results/results.json')
  .option('-s, --screenshots <dir>', 'Screenshots directory', './test-results')
  .option('--no-open', 'Do not open browser after generating')
  .action(async (options) => {
    console.log('🎨 Generating visual report...');

    try {
      const reportPath = await generateReport({
        title: options.title,
        outputDir: options.output,
        resultsPath: options.results,
        screenshotsDir: options.screenshots,
      });

      console.log(`✅ Report generated: ${reportPath}`);

      if (options.open !== false) {
        console.log('🌐 Opening in browser...');
        await open(reportPath);
      }
    } catch (error) {
      console.error('❌ Failed to generate report:', error);
      process.exit(1);
    }
  });

program
  .command('serve')
  .description('Serve an existing visual report')
  .option('-d, --dir <dir>', 'Report directory', './visual-report')
  .action(async (options) => {
    const reportPath = path.join(options.dir, 'index.html');
    console.log(`🌐 Opening report: ${reportPath}`);

    try {
      await open(reportPath);
    } catch (error) {
      console.error('❌ Failed to open report:', error);
      process.exit(1);
    }
  });

program.parse();
