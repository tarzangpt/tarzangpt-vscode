# Quick Start Guide

## For You (Developer)

### Test the Extension Right Now

1. **Open in VS Code:**
```bash
cd /Users/namitasudan/Namita/code/tarzangpt-vscode
code .
```

2. **Press F5:**
   - This launches the "Extension Development Host"
   - A new VS Code window will open

3. **Configure API Token:**
   - In the new window, open Settings (Cmd+,)
   - Search for "TarzanGPT"
   - Paste your API token from https://tarzangpt.com/settings/api-tokens

4. **Test It:**
   - Create a new file with some code
   - Select the code
   - Right-click → "TarzanGPT: Generate Diagram from Selection"
   - Choose "flowchart"
   - See the magic! ✨

### Make Changes

1. Edit files in `src/`
2. Keep `npm run watch` running in terminal
3. Reload Extension Development Host (Cmd+R in the extension window)

### Package for Distribution

```bash
npm install -g @vscode/vsce
vsce package
```

Creates: `tarzangpt-vscode-0.1.0.vsix`

## For End Users (Future)

### Install from .vsix

1. Download `tarzangpt-vscode-0.1.0.vsix`
2. In VS Code: Cmd+Shift+P
3. Run: `Extensions: Install from VSIX...`
4. Select the .vsix file
5. Reload VS Code

### Get API Token

1. Go to https://tarzangpt.com
2. Sign up / Log in
3. Navigate to Settings → API Tokens
4. Click "Generate New Token"
5. Copy the token

### Configure Extension

1. VS Code Settings (Cmd+,)
2. Search "TarzanGPT"
3. Paste token in `tarzangpt.apiToken`

### Use It

**Quick Test:**
1. Select code in any file
2. Right-click → "TarzanGPT: Generate Diagram from Selection"
3. Choose diagram type
4. View the generated diagram!

**Commands:**
- Generate from Selection
- Generate from Current File
- Generate Custom Diagram

All available in Command Palette (Cmd+Shift+P)

## Troubleshooting

**Extension not activating?**
- Check Developer Tools console (Help → Toggle Developer Tools)

**No commands showing?**
- Reload window (Cmd+R)
- Check extension is enabled

**Diagram not generating?**
- Verify API token is set
- Check internet connection
- Look at notification messages

## Next Steps

1. Test all features
2. Report bugs
3. Suggest improvements
4. Help with documentation
5. Create demo videos
