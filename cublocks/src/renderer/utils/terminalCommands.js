// Terminal command handler for local execution before sending to MicroPython board
// Provides full-fledged terminal feel with common Unix/Linux commands

class TerminalCommandHandler {
    constructor(ipc, defaultPortPath) {
        this.ipc = ipc;
        this.portPath = defaultPortPath;
        this.currentDir = '/';
        this.fileSystem = {
            '/': { type: 'dir', files: {} }
        };
        this.environment = {
            USER: 'micropython',
            HOME: '/',
            PWD: '/',
            PATH: '/bin:/usr/bin',
        };
    }

    // Check if command should be handled locally
    isLocalCommand(command) {
        const cmd = command.trim().split(/\s+/)[0];
        const localCommands = [
            'help', 'clear', 'cls', 'exit', 'quit',
            'ls', 'dir', 'pwd', 'cd', 'cat', 'echo',
            'mkdir', 'rm', 'touch', 'mv', 'cp',
            'env', 'export', 'unset', 'whoami',
            'date', 'uptime', 'info', 'mem', 'df'
        ];
        return localCommands.includes(cmd);
    }

    // Execute local command and return output
    async executeLocal(command) {
        const parts = command.trim().split(/\s+/);
        const cmd = parts[0];
        const args = parts.slice(1);

        try {
            switch (cmd) {
                case 'help':
                    return this.helpCommand();
                
                case 'clear':
                case 'cls':
                    return { clear: true };
                
                case 'exit':
                case 'quit':
                    return { output: 'Use the Disconnect button to close connection.\n' };
                
                case 'ls':
                case 'dir':
                    return { output: await this.lsCommand(args) };
                
                case 'pwd':
                    return { output: `${this.currentDir}\n` };
                
                case 'cd':
                    return { output: this.cdCommand(args) };
                
                case 'cat':
                    return { output: await this.catCommand(args) };
                
                case 'echo':
                    return { output: args.join(' ') + '\n' };
                
                case 'mkdir':
                    return { output: await this.mkdirCommand(args) };
                
                case 'rm':
                    return { output: await this.rmCommand(args) };
                
                case 'touch':
                    return { output: await this.touchCommand(args) };
                
                case 'mv':
                case 'cp':
                    return { output: `${cmd}: Command not fully implemented yet\n` };
                
                case 'env':
                    return { output: this.envCommand() };
                
                case 'export':
                    return { output: this.exportCommand(args) };
                
                case 'whoami':
                    return { output: `${this.environment.USER}\n` };
                
                case 'date':
                    return { output: new Date().toString() + '\n' };
                
                case 'uptime':
                    return { output: `System uptime: ${Math.floor(process.uptime ? process.uptime() : 0)}s\n` };
                
                case 'info':
                    return { output: await this.infoCommand() };
                
                case 'mem':
                    return { output: await this.memCommand() };
                
                case 'df':
                    return { output: await this.dfCommand() };
                
                default:
                    return null; // Not a local command
            }
        } catch (error) {
            return { output: `Error: ${error.message}\n` };
        }
    }

    // Command implementations
    helpCommand() {
        return {
            output: `Cublocks MicroPython Terminal - Available Commands:

LOCAL COMMANDS (executed on computer):
  help              Show this help message
  clear, cls        Clear terminal screen
  ls, dir [path]    List files and directories
  pwd               Print working directory
  cd <dir>          Change directory
  cat <file>        Display file contents
  echo <text>       Print text to terminal
  mkdir <dir>       Create directory
  rm <file>         Remove file
  touch <file>      Create empty file
  env               Show environment variables
  export VAR=value  Set environment variable
  whoami            Show current user
  date              Show current date/time
  
MICROPYTHON COMMANDS (sent to board):
  import <module>   Import MicroPython module
  dir()             List available modules
  help()            MicroPython help
  mem.info()        Memory info from board
  os.listdir()      List files on board
  [Any Python code] Execute on MicroPython board

SHORTCUTS:
  Ctrl+C            Interrupt running program
  Ctrl+D            Soft reset MicroPython
  Ctrl+L            Clear screen
  Ctrl+A            Move to line start
  Ctrl+E            Move to line end
  Up/Down Arrow     Navigate command history
  Ctrl+Shift+C      Copy selection
  Ctrl+Shift+V      Paste text

Type any Python code to execute on the connected MicroPython board.
\n`
        };
    }

    async lsCommand(args) {
        const path = args[0] || this.currentDir;
        
        try {
            // Try to list from MicroPython board if connected
            if (this.ipc && this.portPath) {
                const result = await this.ipc.invoke('serial_run', this.portPath, `import os; print(os.listdir('${path}'))`);
                if (result.success && result.output) {
                    return result.output + '\n';
                }
            }
            
            // Fallback to local simulation
            return `boot.py\nmain.py\nlib/\n`;
        } catch (error) {
            return `ls: cannot access '${path}': ${error.message}\n`;
        }
    }

    cdCommand(args) {
        if (args.length === 0) {
            this.currentDir = this.environment.HOME;
            this.environment.PWD = this.currentDir;
            return '';
        }
        
        const newDir = args[0];
        if (newDir === '..') {
            const parts = this.currentDir.split('/').filter(p => p);
            parts.pop();
            this.currentDir = '/' + parts.join('/');
        } else if (newDir.startsWith('/')) {
            this.currentDir = newDir;
        } else {
            this.currentDir = `${this.currentDir}/${newDir}`.replace(/\/+/g, '/');
        }
        
        this.environment.PWD = this.currentDir;
        return '';
    }

    async catCommand(args) {
        if (args.length === 0) {
            return 'cat: missing file operand\n';
        }
        
        const filename = args[0];
        
        try {
            // Try to read from MicroPython board
            if (this.ipc && this.portPath) {
                const result = await this.ipc.invoke('serial_run', this.portPath, 
                    `with open('${filename}', 'r') as f: print(f.read())`);
                if (result.success && result.output) {
                    return result.output + '\n';
                }
            }
            
            return `cat: ${filename}: No such file or directory\n`;
        } catch (error) {
            return `cat: ${filename}: ${error.message}\n`;
        }
    }

    async mkdirCommand(args) {
        if (args.length === 0) {
            return 'mkdir: missing operand\n';
        }
        
        const dirname = args[0];
        
        try {
            if (this.ipc && this.portPath) {
                const result = await this.ipc.invoke('serial_run', this.portPath, 
                    `import os; os.mkdir('${dirname}')`);
                if (result.success) {
                    return ``;
                }
            }
            
            return `mkdir: cannot create directory '${dirname}'\n`;
        } catch (error) {
            return `mkdir: ${error.message}\n`;
        }
    }

    async rmCommand(args) {
        if (args.length === 0) {
            return 'rm: missing operand\n';
        }
        
        const filename = args[0];
        
        try {
            if (this.ipc && this.portPath) {
                const result = await this.ipc.invoke('serial_run', this.portPath, 
                    `import os; os.remove('${filename}')`);
                if (result.success) {
                    return ``;
                }
            }
            
            return `rm: cannot remove '${filename}'\n`;
        } catch (error) {
            return `rm: ${error.message}\n`;
        }
    }

    async touchCommand(args) {
        if (args.length === 0) {
            return 'touch: missing file operand\n';
        }
        
        const filename = args[0];
        
        try {
            if (this.ipc && this.portPath) {
                const result = await this.ipc.invoke('serial_run', this.portPath, 
                    `with open('${filename}', 'w') as f: pass`);
                if (result.success) {
                    return ``;
                }
            }
            
            return `touch: cannot create '${filename}'\n`;
        } catch (error) {
            return `touch: ${error.message}\n`;
        }
    }

    envCommand() {
        return Object.entries(this.environment)
            .map(([key, val]) => `${key}=${val}`)
            .join('\n') + '\n';
    }

    exportCommand(args) {
        if (args.length === 0) {
            return this.envCommand();
        }
        
        const assignment = args.join(' ');
        const [key, ...valueParts] = assignment.split('=');
        const value = valueParts.join('=');
        
        if (key && value !== undefined) {
            this.environment[key] = value;
            return '';
        }
        
        return 'export: invalid syntax\n';
    }

    async infoCommand() {
        try {
            if (this.ipc && this.portPath) {
                const result = await this.ipc.invoke('serial_run', this.portPath, 
                    `import sys; print(sys.implementation); print(sys.platform)`);
                if (result.success && result.output) {
                    return `MicroPython Board Information:\n${result.output}\n`;
                }
            }
            
            return 'Not connected to MicroPython board\n';
        } catch (error) {
            return `info: ${error.message}\n`;
        }
    }

    async memCommand() {
        try {
            if (this.ipc && this.portPath) {
                const result = await this.ipc.invoke('serial_run', this.portPath, 
                    `import gc; print('Free:', gc.mem_free(), 'bytes'); print('Allocated:', gc.mem_alloc(), 'bytes')`);
                if (result.success && result.output) {
                    return `Memory Information:\n${result.output}\n`;
                }
            }
            
            return 'Not connected to MicroPython board\n';
        } catch (error) {
            return `mem: ${error.message}\n`;
        }
    }

    async dfCommand() {
        try {
            if (this.ipc && this.portPath) {
                const result = await this.ipc.invoke('serial_run', this.portPath, 
                    `import os; s = os.statvfs('/'); print('Total:', s[0]*s[2], 'bytes'); print('Free:', s[0]*s[3], 'bytes')`);
                if (result.success && result.output) {
                    return `Filesystem Information:\n${result.output}\n`;
                }
            }
            
            return 'Not connected to MicroPython board\n';
        } catch (error) {
            return `df: ${error.message}\n`;
        }
    }

    // Tab completion support
    getCompletions(partial) {
        const commands = [
            'help', 'clear', 'cls', 'exit', 'quit',
            'ls', 'dir', 'pwd', 'cd', 'cat', 'echo',
            'mkdir', 'rm', 'touch', 'mv', 'cp',
            'env', 'export', 'whoami', 'date',
            'import', 'dir()', 'help()', 'print'
        ];
        
        return commands.filter(cmd => cmd.startsWith(partial));
    }
}

export default TerminalCommandHandler;
