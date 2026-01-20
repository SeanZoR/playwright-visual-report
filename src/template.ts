import { PlaywrightResults } from './types.js';

export function getHtmlTemplate(title: string, results: PlaywrightResults): string {
  const screenshotsJson = JSON.stringify(results.screenshots);
  const statsJson = JSON.stringify(results.stats);
  const testsJson = JSON.stringify(results.tests);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
      --bg-primary: #0c0a09;
      --bg-secondary: #1c1917;
      --bg-tertiary: #292524;
      --text-primary: #fafaf9;
      --text-secondary: #a8a29e;
      --accent: #10b981;
      --error: #ef4444;
      --warning: #f59e0b;
      --info: #3b82f6;
      --border: #44403c;
    }

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
    }

    .header {
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border);
      padding: 1rem 2rem;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header-content {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header h1 {
      font-size: 1.5rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .header h1::before {
      content: '📸';
    }

    .stats {
      display: flex;
      gap: 1.5rem;
    }

    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
    }

    .stat-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
    }

    .stat.passed .stat-value { color: var(--accent); }
    .stat.failed .stat-value { color: var(--error); }
    .stat.skipped .stat-value { color: var(--warning); }

    .main {
      display: flex;
      max-width: 1400px;
      margin: 0 auto;
      min-height: calc(100vh - 80px);
    }

    .sidebar {
      width: 300px;
      background: var(--bg-secondary);
      border-right: 1px solid var(--border);
      overflow-y: auto;
      height: calc(100vh - 80px);
      position: sticky;
      top: 80px;
    }

    .sidebar-header {
      padding: 1rem;
      border-bottom: 1px solid var(--border);
      font-weight: 600;
    }

    .screenshot-list {
      padding: 0.5rem;
    }

    .screenshot-item {
      padding: 0.75rem;
      border-radius: 0.5rem;
      cursor: pointer;
      margin-bottom: 0.25rem;
      transition: background 0.15s;
    }

    .screenshot-item:hover {
      background: var(--bg-tertiary);
    }

    .screenshot-item.active {
      background: var(--bg-tertiary);
      border: 1px solid var(--accent);
    }

    .screenshot-item-name {
      font-size: 0.875rem;
      font-weight: 500;
      word-break: break-word;
    }

    .screenshot-item-test {
      font-size: 0.75rem;
      color: var(--text-secondary);
      margin-top: 0.25rem;
    }

    .content {
      flex: 1;
      padding: 1.5rem;
      overflow: auto;
    }

    .viewer {
      position: relative;
      background: var(--bg-secondary);
      border-radius: 0.75rem;
      overflow: hidden;
      border: 1px solid var(--border);
    }

    .viewer-header {
      padding: 1rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .viewer-title {
      font-weight: 600;
    }

    .viewer-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn {
      padding: 0.5rem 1rem;
      border-radius: 0.375rem;
      border: 1px solid var(--border);
      background: var(--bg-tertiary);
      color: var(--text-primary);
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.15s;
    }

    .btn:hover {
      background: var(--border);
    }

    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #000;
    }

    .btn-primary:hover {
      background: #059669;
    }

    .image-container {
      position: relative;
      display: flex;
      justify-content: center;
      padding: 1rem;
      min-height: 400px;
    }

    .image-wrapper {
      position: relative;
      display: inline-block;
    }

    .image-wrapper img {
      max-width: 100%;
      max-height: 70vh;
      border-radius: 0.5rem;
    }

    .annotation {
      position: absolute;
      border: 2px solid var(--info);
      background: rgba(59, 130, 246, 0.1);
      cursor: pointer;
      transition: all 0.15s;
    }

    .annotation:hover {
      background: rgba(59, 130, 246, 0.2);
    }

    .annotation-number {
      position: absolute;
      top: -10px;
      left: -10px;
      width: 20px;
      height: 20px;
      background: var(--info);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 700;
    }

    .drawing-area {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      cursor: crosshair;
    }

    .selection-box {
      position: absolute;
      border: 2px dashed var(--accent);
      background: rgba(16, 185, 129, 0.1);
      pointer-events: none;
    }

    .comments-panel {
      margin-top: 1.5rem;
      background: var(--bg-secondary);
      border-radius: 0.75rem;
      border: 1px solid var(--border);
    }

    .comments-header {
      padding: 1rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .comments-title {
      font-weight: 600;
    }

    .comment-count {
      background: var(--bg-tertiary);
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.875rem;
    }

    .comments-list {
      padding: 1rem;
      max-height: 300px;
      overflow-y: auto;
    }

    .comment-item {
      display: flex;
      gap: 1rem;
      padding: 0.75rem;
      background: var(--bg-tertiary);
      border-radius: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .comment-number {
      width: 24px;
      height: 24px;
      background: var(--info);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 700;
      flex-shrink: 0;
    }

    .comment-content {
      flex: 1;
    }

    .comment-screenshot {
      font-size: 0.75rem;
      color: var(--text-secondary);
      margin-bottom: 0.25rem;
    }

    .comment-text {
      font-size: 0.875rem;
    }

    .comment-actions {
      display: flex;
      gap: 0.25rem;
    }

    .comment-btn {
      padding: 0.25rem 0.5rem;
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      border-radius: 0.25rem;
    }

    .comment-btn:hover {
      background: var(--border);
      color: var(--text-primary);
    }

    .output-panel {
      margin-top: 1.5rem;
      background: var(--bg-secondary);
      border-radius: 0.75rem;
      border: 1px solid var(--border);
    }

    .output-header {
      padding: 1rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .output-title {
      font-weight: 600;
    }

    .output-content {
      padding: 1rem;
    }

    .output-textarea {
      width: 100%;
      min-height: 150px;
      background: var(--bg-primary);
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      color: var(--text-primary);
      padding: 1rem;
      font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
      font-size: 0.875rem;
      resize: vertical;
    }

    .output-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 0.75rem;
    }

    .modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.75);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s;
    }

    .modal.active {
      opacity: 1;
      pointer-events: auto;
    }

    .modal-content {
      background: var(--bg-secondary);
      border-radius: 0.75rem;
      border: 1px solid var(--border);
      width: 90%;
      max-width: 500px;
      max-height: 90vh;
      overflow: auto;
    }

    .modal-header {
      padding: 1rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .modal-title {
      font-weight: 600;
    }

    .modal-close {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      font-size: 1.5rem;
      line-height: 1;
    }

    .modal-body {
      padding: 1rem;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    .form-label {
      display: block;
      margin-bottom: 0.5rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .form-textarea {
      width: 100%;
      min-height: 100px;
      background: var(--bg-primary);
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      color: var(--text-primary);
      padding: 0.75rem;
      font-size: 0.875rem;
      resize: vertical;
    }

    .form-textarea:focus {
      outline: none;
      border-color: var(--accent);
    }

    .modal-footer {
      padding: 1rem;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: var(--text-secondary);
    }

    .empty-state-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .toast {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      background: var(--accent);
      color: #000;
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      font-weight: 500;
      transform: translateY(100px);
      opacity: 0;
      transition: all 0.3s;
      z-index: 1001;
    }

    .toast.show {
      transform: translateY(0);
      opacity: 1;
    }

    @media (max-width: 768px) {
      .main {
        flex-direction: column;
      }

      .sidebar {
        width: 100%;
        height: auto;
        max-height: 200px;
        position: relative;
        top: 0;
      }

      .stats {
        flex-wrap: wrap;
        gap: 1rem;
      }

      .header-content {
        flex-direction: column;
        gap: 1rem;
      }
    }
  </style>
</head>
<body>
  <header class="header">
    <div class="header-content">
      <h1>${escapeHtml(title)}</h1>
      <div class="stats">
        <div class="stat">
          <span class="stat-value" id="total-count">0</span>
          <span class="stat-label">Screenshots</span>
        </div>
        <div class="stat passed">
          <span class="stat-value" id="passed-count">0</span>
          <span class="stat-label">Passed</span>
        </div>
        <div class="stat failed">
          <span class="stat-value" id="failed-count">0</span>
          <span class="stat-label">Failed</span>
        </div>
        <div class="stat">
          <span class="stat-value" id="comment-count">0</span>
          <span class="stat-label">Comments</span>
        </div>
      </div>
    </div>
  </header>

  <main class="main">
    <aside class="sidebar">
      <div class="sidebar-header">Screenshots</div>
      <div class="screenshot-list" id="screenshot-list"></div>
    </aside>

    <section class="content">
      <div class="viewer">
        <div class="viewer-header">
          <span class="viewer-title" id="viewer-title">Select a screenshot</span>
          <div class="viewer-actions">
            <button class="btn" id="toggle-mode" title="Toggle annotation mode">
              ✏️ Annotate
            </button>
          </div>
        </div>
        <div class="image-container" id="image-container">
          <div class="empty-state" id="empty-state">
            <div class="empty-state-icon">📷</div>
            <p>Select a screenshot from the sidebar to start reviewing</p>
          </div>
        </div>
      </div>

      <div class="comments-panel">
        <div class="comments-header">
          <span class="comments-title">Comments</span>
          <span class="comment-count" id="comments-badge">0</span>
        </div>
        <div class="comments-list" id="comments-list">
          <div class="empty-state">
            <p>No comments yet. Click "Annotate" and draw a box on the screenshot to add comments.</p>
          </div>
        </div>
      </div>

      <div class="output-panel">
        <div class="output-header">
          <span class="output-title">📋 Claude Command</span>
          <button class="btn btn-primary" id="copy-output">Copy to Clipboard</button>
        </div>
        <div class="output-content">
          <textarea class="output-textarea" id="output-textarea" readonly placeholder="Comments will appear here as a copyable command for Claude..."></textarea>
        </div>
      </div>
    </section>
  </main>

  <div class="modal" id="comment-modal">
    <div class="modal-content">
      <div class="modal-header">
        <span class="modal-title">Add Comment</span>
        <button class="modal-close" id="modal-close">&times;</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">What feedback do you have for this area?</label>
          <textarea class="form-textarea" id="comment-input" placeholder="Describe what needs to be changed or fixed..."></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn" id="modal-cancel">Cancel</button>
        <button class="btn btn-primary" id="modal-save">Add Comment</button>
      </div>
    </div>
  </div>

  <div class="toast" id="toast">Copied to clipboard!</div>

  <script>
    // Data
    const screenshots = ${screenshotsJson};
    const stats = ${statsJson};
    const tests = ${testsJson};

    // State
    let currentScreenshot = null;
    let isAnnotating = false;
    let isDrawing = false;
    let startX = 0;
    let startY = 0;
    let comments = [];
    let pendingAnnotation = null;

    // Elements
    const screenshotList = document.getElementById('screenshot-list');
    const imageContainer = document.getElementById('image-container');
    const emptyState = document.getElementById('empty-state');
    const viewerTitle = document.getElementById('viewer-title');
    const toggleModeBtn = document.getElementById('toggle-mode');
    const commentModal = document.getElementById('comment-modal');
    const commentInput = document.getElementById('comment-input');
    const commentsList = document.getElementById('comments-list');
    const outputTextarea = document.getElementById('output-textarea');
    const copyOutputBtn = document.getElementById('copy-output');
    const toast = document.getElementById('toast');

    // Initialize
    function init() {
      document.getElementById('total-count').textContent = screenshots.length;
      document.getElementById('passed-count').textContent = stats.passed;
      document.getElementById('failed-count').textContent = stats.failed;

      // Load saved comments
      const saved = localStorage.getItem('pvr-comments');
      if (saved) {
        comments = JSON.parse(saved);
        updateCommentCount();
        renderCommentsList();
        generateOutput();
      }

      renderScreenshotList();
      setupEventListeners();

      // Select first screenshot if available
      if (screenshots.length > 0) {
        selectScreenshot(screenshots[0]);
      }
    }

    function renderScreenshotList() {
      screenshotList.innerHTML = screenshots.map((s, i) => \`
        <div class="screenshot-item" data-index="\${i}">
          <div class="screenshot-item-name">\${escapeHtml(s.name)}</div>
          <div class="screenshot-item-test">\${escapeHtml(s.testName)}</div>
        </div>
      \`).join('');
    }

    function selectScreenshot(screenshot) {
      currentScreenshot = screenshot;
      viewerTitle.textContent = screenshot.name;

      // Update sidebar
      document.querySelectorAll('.screenshot-item').forEach((el, i) => {
        el.classList.toggle('active', screenshots[i] === screenshot);
      });

      // Render image
      emptyState.style.display = 'none';
      const wrapper = document.createElement('div');
      wrapper.className = 'image-wrapper';
      wrapper.innerHTML = \`<img src="\${screenshot.path}" alt="\${escapeHtml(screenshot.name)}">\`;

      // Clear and add new content
      imageContainer.innerHTML = '';
      imageContainer.appendChild(wrapper);

      // Render existing annotations
      renderAnnotations(wrapper);

      // Add drawing area if in annotate mode
      if (isAnnotating) {
        addDrawingArea(wrapper);
      }
    }

    function renderAnnotations(wrapper) {
      const screenshotComments = comments.filter(c => c.screenshotPath === currentScreenshot.path);
      screenshotComments.forEach((comment, i) => {
        const annotation = document.createElement('div');
        annotation.className = 'annotation';
        annotation.style.left = comment.x + '%';
        annotation.style.top = comment.y + '%';
        annotation.style.width = comment.width + '%';
        annotation.style.height = comment.height + '%';
        annotation.innerHTML = \`<div class="annotation-number">\${i + 1}</div>\`;
        annotation.addEventListener('click', () => highlightComment(comment.id));
        wrapper.appendChild(annotation);
      });
    }

    function addDrawingArea(wrapper) {
      const drawingArea = document.createElement('div');
      drawingArea.className = 'drawing-area';

      drawingArea.addEventListener('mousedown', handleMouseDown);
      drawingArea.addEventListener('mousemove', handleMouseMove);
      drawingArea.addEventListener('mouseup', handleMouseUp);

      wrapper.appendChild(drawingArea);
    }

    function handleMouseDown(e) {
      if (!isAnnotating) return;

      const rect = e.target.getBoundingClientRect();
      startX = ((e.clientX - rect.left) / rect.width) * 100;
      startY = ((e.clientY - rect.top) / rect.height) * 100;
      isDrawing = true;

      // Create selection box
      const selectionBox = document.createElement('div');
      selectionBox.className = 'selection-box';
      selectionBox.id = 'selection-box';
      selectionBox.style.left = startX + '%';
      selectionBox.style.top = startY + '%';
      e.target.appendChild(selectionBox);
    }

    function handleMouseMove(e) {
      if (!isDrawing) return;

      const rect = e.target.getBoundingClientRect();
      const currentX = ((e.clientX - rect.left) / rect.width) * 100;
      const currentY = ((e.clientY - rect.top) / rect.height) * 100;

      const selectionBox = document.getElementById('selection-box');
      if (selectionBox) {
        const width = currentX - startX;
        const height = currentY - startY;

        selectionBox.style.left = (width >= 0 ? startX : currentX) + '%';
        selectionBox.style.top = (height >= 0 ? startY : currentY) + '%';
        selectionBox.style.width = Math.abs(width) + '%';
        selectionBox.style.height = Math.abs(height) + '%';
      }
    }

    function handleMouseUp(e) {
      if (!isDrawing) return;
      isDrawing = false;

      const rect = e.target.getBoundingClientRect();
      const endX = ((e.clientX - rect.left) / rect.width) * 100;
      const endY = ((e.clientY - rect.top) / rect.height) * 100;

      const width = Math.abs(endX - startX);
      const height = Math.abs(endY - startY);

      // Remove selection box
      const selectionBox = document.getElementById('selection-box');
      if (selectionBox) {
        selectionBox.remove();
      }

      // Minimum size check
      if (width < 2 || height < 2) return;

      // Store pending annotation
      pendingAnnotation = {
        x: Math.min(startX, endX),
        y: Math.min(startY, endY),
        width,
        height,
        screenshotPath: currentScreenshot.path,
      };

      // Open comment modal
      openCommentModal();
    }

    function openCommentModal() {
      commentInput.value = '';
      commentModal.classList.add('active');
      commentInput.focus();
    }

    function closeCommentModal() {
      commentModal.classList.remove('active');
      pendingAnnotation = null;
    }

    function saveComment() {
      if (!pendingAnnotation || !commentInput.value.trim()) return;

      const comment = {
        id: Date.now().toString(),
        ...pendingAnnotation,
        text: commentInput.value.trim(),
        timestamp: Date.now(),
      };

      comments.push(comment);
      saveComments();
      updateCommentCount();
      renderCommentsList();
      generateOutput();

      // Re-render current screenshot
      if (currentScreenshot) {
        selectScreenshot(currentScreenshot);
      }

      closeCommentModal();
    }

    function deleteComment(id) {
      comments = comments.filter(c => c.id !== id);
      saveComments();
      updateCommentCount();
      renderCommentsList();
      generateOutput();

      if (currentScreenshot) {
        selectScreenshot(currentScreenshot);
      }
    }

    function highlightComment(id) {
      const commentEl = document.querySelector(\`[data-comment-id="\${id}"]\`);
      if (commentEl) {
        commentEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        commentEl.style.background = 'var(--border)';
        setTimeout(() => {
          commentEl.style.background = '';
        }, 1000);
      }
    }

    function saveComments() {
      localStorage.setItem('pvr-comments', JSON.stringify(comments));
    }

    function updateCommentCount() {
      document.getElementById('comment-count').textContent = comments.length;
      document.getElementById('comments-badge').textContent = comments.length;
    }

    function renderCommentsList() {
      if (comments.length === 0) {
        commentsList.innerHTML = \`
          <div class="empty-state">
            <p>No comments yet. Click "Annotate" and draw a box on the screenshot to add comments.</p>
          </div>
        \`;
        return;
      }

      commentsList.innerHTML = comments.map((c, i) => {
        const screenshot = screenshots.find(s => s.path === c.screenshotPath);
        return \`
          <div class="comment-item" data-comment-id="\${c.id}">
            <div class="comment-number">\${i + 1}</div>
            <div class="comment-content">
              <div class="comment-screenshot">\${escapeHtml(screenshot?.name || 'Unknown')}</div>
              <div class="comment-text">\${escapeHtml(c.text)}</div>
            </div>
            <div class="comment-actions">
              <button class="comment-btn" onclick="deleteComment('\${c.id}')" title="Delete">🗑️</button>
            </div>
          </div>
        \`;
      }).join('');
    }

    function generateOutput() {
      if (comments.length === 0) {
        outputTextarea.value = '';
        return;
      }

      const output = \`Based on my visual review of the test screenshots, here are the issues I found:

\${comments.map((c, i) => {
  const screenshot = screenshots.find(s => s.path === c.screenshotPath);
  return \`\${i + 1}. **\${screenshot?.name || 'Screenshot'}**: \${c.text}\`;
}).join('\\n\\n')}

Please fix these issues.\`;

      outputTextarea.value = output;
    }

    function copyToClipboard() {
      outputTextarea.select();
      document.execCommand('copy');
      showToast();
    }

    function showToast() {
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 2000);
    }

    function toggleAnnotateMode() {
      isAnnotating = !isAnnotating;
      toggleModeBtn.textContent = isAnnotating ? '✅ Done' : '✏️ Annotate';
      toggleModeBtn.classList.toggle('btn-primary', isAnnotating);

      if (currentScreenshot) {
        selectScreenshot(currentScreenshot);
      }
    }

    function escapeHtml(str) {
      if (!str) return '';
      return str.replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
    }

    function setupEventListeners() {
      // Screenshot selection
      screenshotList.addEventListener('click', (e) => {
        const item = e.target.closest('.screenshot-item');
        if (item) {
          const index = parseInt(item.dataset.index);
          selectScreenshot(screenshots[index]);
        }
      });

      // Toggle annotate mode
      toggleModeBtn.addEventListener('click', toggleAnnotateMode);

      // Modal events
      document.getElementById('modal-close').addEventListener('click', closeCommentModal);
      document.getElementById('modal-cancel').addEventListener('click', closeCommentModal);
      document.getElementById('modal-save').addEventListener('click', saveComment);

      // Copy output
      copyOutputBtn.addEventListener('click', copyToClipboard);

      // Keyboard shortcuts
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeCommentModal();
        }
        if (e.key === 'Enter' && e.ctrlKey && commentModal.classList.contains('active')) {
          saveComment();
        }
      });
    }

    // Start
    init();
  </script>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
