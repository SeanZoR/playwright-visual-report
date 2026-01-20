export interface TestResult {
  name: string;
  status: 'passed' | 'failed' | 'skipped' | 'timedOut';
  duration: number;
  error?: string;
  screenshots: Screenshot[];
  retry: number;
}

export interface Screenshot {
  name: string;
  path: string;
  testName: string;
  timestamp: number;
}

export interface PlaywrightResults {
  stats: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    duration: number;
  };
  tests: TestResult[];
  screenshots: Screenshot[];
}

export interface Comment {
  id: string;
  screenshotPath: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  timestamp: number;
}

export interface ReportConfig {
  title?: string;
  outputDir?: string;
  resultsPath?: string;
  screenshotsDir?: string;
  openBrowser?: boolean;
}
