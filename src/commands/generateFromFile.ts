import * as vscode from 'vscode';
import { TarzanGPTClient } from '../api/client';
import { showDiagramPreview } from '../webview/diagramPreview';

export async function generateFromFile(client: TarzanGPTClient): Promise<void> {
  const editor = vscode.window.activeTextEditor;

  if (!editor) {
    vscode.window.showErrorMessage('No active editor found');
    return;
  }

  const fileContent = editor.document.getText();

  if (!fileContent.trim()) {
    vscode.window.showErrorMessage('Current file is empty');
    return;
  }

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

  const selectedType = diagramType?.label || defaultType;

  // Get file name for context
  const fileName = editor.document.fileName.split('/').pop() || 'file';

  // Show progress
  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: 'TarzanGPT',
      cancellable: false
    },
    async (progress) => {
      progress.report({ message: `Generating diagram from ${fileName}...` });

      try {
        const result = await client.generateDiagram({
          type: selectedType,
          input: `File: ${fileName}\n\n${fileContent}`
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
