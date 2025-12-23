import * as vscode from 'vscode';
import { TarzanGPTClient } from '../api/client';
import { showDiagramPreview } from '../webview/diagramPreview';

export async function generateCustom(client: TarzanGPTClient): Promise<void> {
  // Check if API token is configured
  if (!client.isConfigured()) {
    const action = await vscode.window.showErrorMessage(
      'TarzanGPT API token not configured',
      'Open Settings'
    );
    if (action === 'Open Settings') {
      vscode.commands.executeCommand('workbench.action.openSettings', 'tarzangpt.apiToken');
    }
    return;
  }

  // Ask user for diagram type
  const config = vscode.workspace.getConfiguration('tarzangpt');
  const defaultType = config.get<string>('defaultDiagramType', 'flowchart');

  const diagramType = await vscode.window.showQuickPick(
    [
      { label: 'flowchart', description: 'Flowchart diagram' },
      { label: 'sequence', description: 'Sequence diagram' },
      { label: 'class', description: 'Class diagram' },
      { label: 'er', description: 'Entity Relationship diagram' },
      { label: 'gantt', description: 'Gantt chart' },
      { label: 'state', description: 'State diagram' }
    ],
    {
      placeHolder: `Select diagram type (default: ${defaultType})`,
      title: 'TarzanGPT: Diagram Type'
    }
  );

  if (!diagramType) {
    return; // User cancelled
  }

  // Ask user for input description
  const input = await vscode.window.showInputBox({
    prompt: 'Describe what you want in the diagram',
    placeHolder: 'e.g., User login process with authentication and error handling',
    ignoreFocusOut: true,
    validateInput: (value) => {
      if (!value.trim()) {
        return 'Please enter a description';
      }
      return null;
    }
  });

  if (!input) {
    return; // User cancelled
  }

  // Show progress
  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: 'TarzanGPT',
      cancellable: false
    },
    async (progress) => {
      progress.report({ message: 'Generating custom diagram...' });

      try {
        const result = await client.generateDiagram({
          type: diagramType.label,
          input: input.trim()
        });

        // Show success message with credits
        vscode.window.showInformationMessage(
          `Diagram generated! Credits remaining: ${result.creditsRemaining}`
        );

        // Show preview if enabled
        const autoPreview = config.get<boolean>('autoPreview', true);
        if (autoPreview) {
          showDiagramPreview(result.diagram, result.diagramType);
        } else {
          // Just create a new document with the Mermaid code
          const doc = await vscode.workspace.openTextDocument({
            content: result.diagram,
            language: 'mermaid'
          });
          await vscode.window.showTextDocument(doc);
        }

      } catch (error: any) {
        vscode.window.showErrorMessage(`TarzanGPT Error: ${error.message}`);
      }
    }
  );
}
