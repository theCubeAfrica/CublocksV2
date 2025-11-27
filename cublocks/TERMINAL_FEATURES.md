# Cublocks MicroPython Terminal - Full-Featured Terminal

## Overview

The Robotics Playground terminal now provides a **full-fledged terminal experience** with support for both local commands (executed on the computer) and MicroPython commands (sent to the connected board).

## Features

### 1. **Dual Command Execution**
- **Local commands** - Fast execution on computer (ls, cd, help, clear, etc.)
- **MicroPython commands** - Forwarded to connected ESP32/microcontroller
- **Intelligent routing** - Automatically detects command type

### 2. **Local Terminal Commands**

#### File Operations
```bash
ls [path]           # List files and directories (from board)
dir [path]          # Alias for ls
pwd                 # Print working directory
cd <dir>            # Change directory
cat <file>          # Display file contents
mkdir <dir>         # Create directory on board
rm <file>           # Remove file from board
touch <file>        # Create empty file on board
```

#### System Commands
```bash
help                # Show all available commands
clear / cls         # Clear terminal screen
exit / quit         # Show disconnect message
```

#### Environment
```bash
env                 # Show environment variables
export VAR=value    # Set environment variable
whoami              # Show current user (micropython)
date                # Show current date/time
```

#### Board Information
```bash
info                # Show MicroPython board information
mem                 # Show memory usage (free/allocated)
df                  # Show filesystem information
```

#### Utilities
```bash
echo <text>         # Print text to terminal
uptime              # Show system uptime
```

### 3. **MicroPython REPL Commands**

All Python code is forwarded to the board:
```python
import machine              # Import modules
from machine import Pin     # Standard Python imports
led = Pin(2, Pin.OUT)       # Create objects
led.on()                    # Execute methods
print("Hello")              # Print output
dir()                       # List modules
help()                      # MicroPython help
```

### 4. **Keyboard Shortcuts**

#### Navigation
- **Tab** - Command completion (shows suggestions)
- **↑/↓** - Navigate command history
- **Ctrl+A** - Move to beginning of line
- **Ctrl+E** - Move to end of line
- **Ctrl+L** - Clear screen

#### Editing
- **Ctrl+K** - Kill (delete) to end of line
- **Ctrl+U** - Kill (delete) to beginning of line
- **Ctrl+Shift+C** - Copy selected text
- **Ctrl+Shift+V** - Paste from clipboard

#### Control
- **Ctrl+C** - Interrupt running program (KeyboardInterrupt)
- **Ctrl+D** - Soft reset MicroPython board
- **Enter** - Execute command

### 5. **Command History**
- **Persistent history** - Commands saved during session
- **Up/Down arrows** - Navigate through previous commands
- **History size** - Unlimited during session
- **Displayed in status bar** - Shows count

### 6. **Tab Completion**
Press **Tab** to:
- **Single match** - Auto-complete command
- **Multiple matches** - Show all possible completions

Example:
```bash
$ hel<Tab>          # Completes to: help
$ l<Tab>            # Shows: ls  (multiple options)
```

### 7. **Multi-line Support**
For multi-line Python code:
```python
$ def hello():        # Press Enter
... print("Hello")   # Continues with ...
...                   # Empty line executes
```

### 8. **Real-time Serial Data**
- **Live output** from MicroPython board
- **Error messages** displayed immediately
- **Print statements** shown in real-time
- **Automatic scrolling** to latest output

### 9. **Visual Enhancements**
- **Syntax highlighting** - Python keywords, strings, numbers
- **Color-coded output** - Errors, info, success messages
- **Status bar** - Connection status, command history count
- **Header bar** - Quick reference for shortcuts

### 10. **Connection Awareness**
- **Welcome message** on connect
- **Graceful disconnect** handling
- **Port display** in header
- **Connection indicator** (● symbol)

## Usage Examples

### Basic File Management
```bash
$ ls                    # List files on board
boot.py
main.py
lib/

$ cat main.py          # View file contents
from machine import Pin
led = Pin(2, Pin.OUT)
led.on()

$ mkdir projects       # Create directory
$ cd projects          # Change to directory
$ pwd                  # Show current path
/projects
```

### Board Information
```bash
$ info                 # Board details
MicroPython Board Information:
(name='micropython', version=(1, 20, 0))
esp32

$ mem                  # Memory info
Memory Information:
Free: 98304 bytes
Allocated: 31696 bytes

$ df                   # Disk space
Filesystem Information:
Total: 2097152 bytes
Free: 1835008 bytes
```

### Python Execution
```bash
$ import machine
$ led = machine.Pin(2, machine.Pin.OUT)
$ led.on()            # LED turns on
$ led.off()           # LED turns off

$ for i in range(5):
...     print(i)
...
0
1
2
3
4
```

### Command History & Completion
```bash
$ help<Tab>           # Auto-completes to help
$ ls                  # Command executed
boot.py main.py lib/
$ <Up>                # Recalls: ls
$ clear               # Clear screen
```

## Implementation Details

### Architecture
- **TerminalCommandHandler** class (`src/renderer/utils/terminalCommands.js`)
  - Parses and routes commands
  - Executes local commands
  - Provides tab completion
  - Maintains environment variables

- **ReplTerminal** component (`src/renderer/components/ReplTerminal.jsx`)
  - React component with state management
  - Keyboard event handling
  - Serial communication via IPC
  - Real-time output display

### Command Routing Logic
```javascript
1. User types command and presses Enter
2. Check if command is local (help, ls, cd, etc.)
   - YES: Execute locally, display output
   - NO: Forward to MicroPython board via serial_run
3. Display result in terminal
4. Add to command history
5. Show new prompt
```

### IPC Communication
```javascript
// Local command (handled by TerminalCommandHandler)
help → Local execution → Output displayed

// MicroPython command (sent to board)
import machine → IPC invoke('serial_run') → Board executes → Output received
```

## Future Enhancements (Optional)

### Possible Additions
1. **Pipe support** - `cat file.py | grep "import"`
2. **Output redirection** - `ls > files.txt`
3. **File editing** - `nano file.py` (simple editor)
4. **Script execution** - `./script.py`
5. **Aliases** - `alias ll='ls -la'`
6. **Job control** - Background processes with &
7. **Search** - Ctrl+R for reverse search
8. **Syntax validation** - Before sending Python code
9. **Auto-indentation** - For Python blocks
10. **Colorized help** - Better formatted help output

## Testing

### Test Local Commands
```bash
$ help              # Should show help message
$ clear             # Should clear screen
$ ls                # Should list board files (if connected)
$ env               # Should show environment
$ echo Hello World  # Should print: Hello World
```

### Test MicroPython Commands
```bash
$ import sys                    # Should import
$ print(sys.implementation)     # Should show board info
$ 1 + 1                         # Should print: 2
```

### Test Tab Completion
```bash
$ hel<Tab>          # Should complete to: help
$ l<Tab>            # Should show: ls, etc.
```

### Test Keyboard Shortcuts
- Type text and press **Ctrl+A** - Cursor moves to start
- Type text and press **Ctrl+E** - Cursor moves to end
- Type command and press **↑** - Shows previous command
- Press **Ctrl+L** - Clears screen

## Conclusion

The Cublocks MicroPython Terminal now provides a **professional, full-featured terminal experience** that rivals standalone terminal applications while maintaining seamless integration with the MicroPython REPL.

**Key Benefits:**
- ✅ Faster workflow with local commands
- ✅ Familiar Unix/Linux terminal feel
- ✅ Tab completion for efficiency
- ✅ Command history for convenience
- ✅ Real-time MicroPython interaction
- ✅ Professional keyboard shortcuts
- ✅ Educational value (teaches terminal usage)

Perfect for students learning both programming and command-line interfaces!
