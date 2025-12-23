import * as vscode from 'vscode';
import { TarzanGPTClient } from './api/client';
import { generateFromSelection } from './commands/generateFromSelection';
import { generateFromFile } from './commands/generateFromFile';
import { generateCustom } from './commands/generateCustom';

let client: TarzanGPTClient;

export function activate(context: vscode.ExtensionContext) {
  console.log('TarzanGPT extension is now active!');

  // Initialize API client
  client = new TarzanGPTClient();

  // Register commands
  const generateFromSelectionCmd = vscode.commands.registerCommand(
    'tarzangpt.generateFromSelection',
    () => generateFromSelection(client)
  );

  const generateFromFileCmd = vscode.commands.registerCommand(
    'tarzangpt.generateFromFile',
    () => generateFromFile(client)
  );

  const generateCustomCmd = vscode.commands.registerCommand(
    'tarzangpt.generateCustom',
    () => generateCustom(client)
  );

  // Add commands to subscriptions
  context.subscriptions.push(
    generateFromSelectionCmd,
    generateFromFileCmd,
    generateCustomCmd
  );

  // Listen for configuration changes
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('tarzangpt.apiToken')) {
        const config = vscode.workspace.getConfiguration('tarzangpt');
        const newToken = config.get<string>('apiToken', '');
        client.updateToken(newToken);
        vscode.window.showInformationMessage('TarzanGPT API token updated');
      }
    })
  );

  // Show welcome message on first activation
  const hasShownWelcome = context.globalState.get('tarzangpt.hasShownWelcome');
  if (!hasShownWelcome) {
    showWelcomeMessage(context);
  }
}

async function showWelcomeMessage(context: vscode.ExtensionContext) {
  const action = await vscode.window.showInformationMessage(
    'Welcome to TarzanGPT! To get started, you need to configure your API token.',
    'Get API Token',
    'Configure Now',
    'Later'
  );

  if (action === 'Get API Token') {
    vscode.env.openExternal(vscode.Uri.parse('https://tarzangpt.com/settings/api-tokens'));
  } else if (action === 'Configure Now') {
    vscode.commands.executeCommand('workbench.action.openSettings', 'tarzangpt.apiToken');
  }

  context.globalState.update('tarzangpt.hasShownWelcome', true);
}

export function deactivate() {
  console.log('TarzanGPT extension is now deactivated');
}
