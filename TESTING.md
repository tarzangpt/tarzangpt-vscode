# Testing Guide for TarzanGPT VSCode Extension

## Local Development & Testing

### Prerequisites
- VS Code installed
- Node.js 20.x or higher
- TarzanGPT API token from https://tarzangpt.com/settings/api-tokens

### Setup

1. **Clone and install dependencies:**
```bash
cd /Users/namitasudan/Namita/code/tarzangpt-vscode
npm install
```

2. **Compile the extension:**
```bash
npm run compile
```

### Running the Extension in Development

**Method 1: Using F5 (Recommended)**

1. Open the project in VS Code
2. Press `F5` (or Run → Start Debugging)
3. A new "Extension Development Host" window will open
4. The extension is now active in this window

**Method 2: Using Command Palette**

1. Open Command Palette (Ctrl+Shift+P / Cmd+Shift+P)
2. Run "Debug: Start Debugging"
3. Select "Run Extension"

### Testing the Extension

#### Test 1: Configure API Token

1. In the Extension Development Host window:
2. Open Settings (Ctrl+, / Cmd+,)
3. Search for "TarzanGPT"
4. Paste your API token in `tarzangpt.apiToken`

#### Test 2: Generate from Selection

1. Create a new file with some code:
```javascript
function calculateTotal(items) {
  let total = 0;
  for (let item of items) {
    total += item.price * item.quantity;
  }
  return total;
}
```

2. Select the code
3. Right-click → "TarzanGPT: Generate Diagram from Selection"
4. Choose "flowchart"
5. Verify diagram preview appears

#### Test 3: Generate from File

1. Open any code file
2. Command Palette → "TarzanGPT: Generate Diagram from Current File"
3. Choose diagram type
4. Verify diagram generates

#### Test 4: Custom Diagram

1. Command Palette → "TarzanGPT: Generate Custom Diagram"
2. Select "sequence"
3. Enter: "User logs in, system validates, database checks, returns token"
4. Verify diagram generates

#### Test 5: Preview Features

1. After generating a diagram, verify:
   - Preview panel opens
   - Diagram renders correctly
   - "Copy Code" button works
   - "Save as File" button works
   - Mermaid code is displayed below diagram

#### Test 6: Error Handling

1. **No API token:**
   - Remove API token from settings
   - Try to generate diagram
   - Verify error message with "Open Settings" button

2. **Invalid token:**
   - Set invalid API token
   - Try to generate diagram
   - Verify 401 error message

3. **No selection:**
   - Don't select any code
   - Run "Generate from Selection"
   - Verify error message

### Watch Mode for Development

Keep TypeScript compiler running in watch mode:

```bash
npm run watch
```

Then press F5 to start debugging. The extension will auto-reload when you save files.

### Building .vsix Package

To create a distributable .vsix file:

```bash
# Install vsce if you haven't
npm install -g @vscode/vsce

# Package the extension
vsce package
```

This creates `tarzangpt-vscode-0.1.0.vsix`

### Installing .vsix Locally

1. In VS Code Command Palette
2. Run "Extensions: Install from VSIX..."
3. Select the .vsix file
4. Reload VS Code

### Testing Checklist

- [ ] Extension activates without errors
- [ ] Welcome message appears on first activation
- [ ] API token configuration works
- [ ] Generate from selection works
- [ ] Generate from file works
- [ ] Custom diagram generation works
- [ ] All diagram types work (flowchart, sequence, class, er, gantt, state)
- [ ] Preview panel renders diagrams
- [ ] Copy code button works
- [ ] Save file button works
- [ ] Credits remaining shown in notification
- [ ] Error messages are clear and helpful
- [ ] Context menu items appear
- [ ] Settings sync works
- [ ] Extension works in light and dark themes

### Common Issues

**Issue: "Cannot find module"**
- Run `npm install` again
- Run `npm run compile`

**Issue: "Extension not activating"**
- Check console for errors (Help → Toggle Developer Tools)
- Verify package.json activation events are correct

**Issue: "TypeScript errors"**
- Run `npm run compile` to see errors
- Fix errors and recompile

### Debugging Tips

1. **View Extension Logs:**
   - Help → Toggle Developer Tools
   - Go to Console tab
   - Look for "TarzanGPT" messages

2. **Set Breakpoints:**
   - Open source files in VS Code
   - Click left gutter to set breakpoints
   - Press F5 to debug

3. **Inspect Variables:**
   - When stopped at breakpoint
   - Use Debug sidebar to inspect variables

### Performance Testing

1. Test with large files (1000+ lines)
2. Test with very long selections
3. Monitor memory usage in Task Manager
4. Check API response times

### Next Steps After Testing

Once manual testing passes:

1. Create GitHub repository
2. Set up CI/CD with GitHub Actions
3. Add automated tests
4. Prepare for VS Code Marketplace publishing
