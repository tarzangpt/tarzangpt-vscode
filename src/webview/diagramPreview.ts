import * as vscode from 'vscode';

let currentPanel: vscode.WebviewPanel | undefined;
let currentMermaidCode: string = '';

export function showDiagramPreview(mermaidCode: string, diagramType: string): void {
  // Clean the mermaid code - remove markdown code fences if present
  let cleanedCode = mermaidCode.trim();
  // Remove ```mermaid and ``` if they exist
  cleanedCode = cleanedCode.replace(/^```mermaid\s*/i, '').replace(/```\s*$/, '').trim();

  // Store the cleaned code for message handlers
  currentMermaidCode = cleanedCode;

  const columnToShowIn = vscode.window.activeTextEditor
    ? vscode.window.activeTextEditor.viewColumn
    : undefined;

  if (currentPanel) {
    // If panel exists, reveal it and update content
    currentPanel.reveal(columnToShowIn);
    currentPanel.webview.html = getWebviewContent(cleanedCode, diagramType);
  } else {
    // Create new panel
    currentPanel = vscode.window.createWebviewPanel(
      'tarzangptPreview',
      `TarzanGPT: ${diagramType} Diagram`,
      columnToShowIn || vscode.ViewColumn.Two,
      {
        enableScripts: true,
        retainContextWhenHidden: true
      }
    );

    currentPanel.webview.html = getWebviewContent(cleanedCode, diagramType);

    // Handle messages from webview
    currentPanel.webview.onDidReceiveMessage(
      message => {
        switch (message.command) {
          case 'copy':
            vscode.env.clipboard.writeText(currentMermaidCode);
            vscode.window.showInformationMessage('Mermaid code copied to clipboard!');
            return;
          case 'save':
            saveDiagramToFile(currentMermaidCode);
            return;
        }
      },
      undefined
    );

    // Reset panel when closed
    currentPanel.onDidDispose(
      () => {
        currentPanel = undefined;
        currentMermaidCode = '';
      },
      undefined
    );
  }
}

async function saveDiagramToFile(mermaidCode: string): Promise<void> {
  const uri = await vscode.window.showSaveDialog({
    filters: {
      'Mermaid': ['mmd', 'mermaid'],
      'Markdown': ['md'],
      'All Files': ['*']
    },
    defaultUri: vscode.Uri.file('diagram.mmd')
  });

  if (uri) {
    await vscode.workspace.fs.writeFile(uri, Buffer.from(mermaidCode, 'utf8'));
    vscode.window.showInformationMessage(`Diagram saved to ${uri.fsPath}`);
  }
}

function getWebviewContent(mermaidCode: string, diagramType: string): string {
  // Escape the mermaid code for JSON
  const escapedCode = mermaidCode.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$/g, '\\$');

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net; style-src 'unsafe-inline'; img-src data: https:;">
    <title>TarzanGPT Diagram Preview</title>
    <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            padding: 20px;
            margin: 0;
            background-color: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 1px solid var(--vscode-panel-border);
        }
        .title {
            font-size: 18px;
            font-weight: 600;
        }
        .actions {
            display: flex;
            gap: 10px;
        }
        button {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 8px 16px;
            cursor: pointer;
            border-radius: 4px;
            font-size: 13px;
        }
        button:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        .diagram-container {
            background-color: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            overflow: auto;
            max-width: 100%;
        }
        .mermaid {
            display: flex;
            justify-content: center;
            align-items: center;
        }
        .code-container {
            margin-top: 20px;
            padding: 15px;
            background-color: var(--vscode-textBlockQuote-background);
            border-radius: 4px;
            border-left: 4px solid var(--vscode-textBlockQuote-border);
        }
        pre {
            margin: 0;
            white-space: pre-wrap;
            word-wrap: break-word;
            font-family: 'Courier New', Courier, monospace;
            font-size: 12px;
        }
        .code-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">TarzanGPT: ${diagramType.toUpperCase()} Diagram</div>
        <div class="actions">
            <button onclick="copyCode()">Copy Code</button>
            <button onclick="saveCode()">Save as File</button>
        </div>
    </div>

    <div class="diagram-container">
        <div class="mermaid">
${escapedCode}
        </div>
    </div>

    <div class="code-container">
        <div class="code-header">
            <span>Mermaid Code</span>
        </div>
        <pre>${mermaidCode.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
    </div>

    <script>
        const vscode = acquireVsCodeApi();

        // Initialize Mermaid
        mermaid.initialize({
            startOnLoad: true,
            theme: 'default',
            securityLevel: 'loose'
        });

        function copyCode() {
            vscode.postMessage({
                command: 'copy'
            });
        }

        function saveCode() {
            vscode.postMessage({
                command: 'save'
            });
        }
    </script>
</body>
</html>`;
}
