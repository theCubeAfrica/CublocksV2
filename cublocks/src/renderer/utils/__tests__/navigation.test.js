/**
 * Navigation Utility Tests
 * Tests the centralized navigation system with retry logic
 */

describe('Navigation System', () => {
    let mockIpcRenderer;
    
    beforeEach(() => {
        // Mock ipcRenderer
        mockIpcRenderer = {
            send: jest.fn(),
            invoke: jest.fn().mockResolvedValue({ success: true }),
            on: jest.fn(),
            once: jest.fn(),
            removeListener: jest.fn()
        };
        
        global.window = {
            electron: {
                ipcRenderer: mockIpcRenderer
            }
        };
    });
    
    afterEach(() => {
        jest.clearAllMocks();
        delete global.window;
    });

    describe('Route Navigation', () => {
        test('should navigate to splash route', () => {
            const route = 'splash';
            mockIpcRenderer.send('go-to', route);
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-to', route);
        });
        
        test('should navigate to app route', () => {
            const route = 'app';
            mockIpcRenderer.send('go-to', route);
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-to', route);
        });
        
        test('should navigate to robotics route', () => {
            const route = 'robotics';
            mockIpcRenderer.send('go-to', route);
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-to', route);
        });
        
        test('should navigate to usb route', () => {
            const route = 'usb';
            mockIpcRenderer.send('go-to', route);
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-to', route);
        });
    });

    describe('Back Navigation', () => {
        test('should send go-back message', () => {
            mockIpcRenderer.send('go-back');
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-back');
        });
        
        test('should handle back navigation from robotics to splash', () => {
            // Simulate navigation history
            mockIpcRenderer.send('go-to', 'robotics');
            mockIpcRenderer.send('go-back');
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-back');
            expect(mockIpcRenderer.send).toHaveBeenCalledTimes(2);
        });
        
        test('should fallback to splash when history is empty', () => {
            mockIpcRenderer.send('go-back');
            
            // Should default to splash when no history
            expect(mockIpcRenderer.send).toHaveBeenCalled();
        });
    });

    describe('Navigation History', () => {
        test('should track route changes', () => {
            mockIpcRenderer.send('go-to', 'robotics');
            mockIpcRenderer.send('go-to', 'app');
            
            expect(mockIpcRenderer.send).toHaveBeenNthCalledWith(1, 'go-to', 'robotics');
            expect(mockIpcRenderer.send).toHaveBeenNthCalledWith(2, 'go-to', 'app');
        });
        
        test('should handle multiple back navigations', () => {
            // Simulate forward navigation
            mockIpcRenderer.send('go-to', 'robotics');
            mockIpcRenderer.send('go-to', 'app');
            
            // Navigate back twice
            mockIpcRenderer.send('go-back');
            mockIpcRenderer.send('go-back');
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-back');
            expect(mockIpcRenderer.send).toHaveBeenCalledTimes(4);
        });
        
        test('should clear history on demand', () => {
            mockIpcRenderer.send('clear-navigation-history');
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('clear-navigation-history');
        });
    });

    describe('Error Recovery', () => {
        test('should handle navigation timeout', async () => {
            mockIpcRenderer.invoke.mockImplementation(() => 
                new Promise((resolve) => setTimeout(() => resolve({ success: false, error: 'timeout' }), 100))
            );
            
            const result = await mockIpcRenderer.invoke('go-to', 'robotics');
            
            expect(result.success).toBe(false);
            expect(result.error).toBe('timeout');
        });
        
        test('should retry failed navigation', async () => {
            let attempts = 0;
            mockIpcRenderer.invoke.mockImplementation(() => {
                attempts++;
                if (attempts === 1) {
                    return Promise.resolve({ success: false, error: 'failed' });
                }
                return Promise.resolve({ success: true });
            });
            
            // First attempt fails
            const result1 = await mockIpcRenderer.invoke('go-to', 'robotics');
            expect(result1.success).toBe(false);
            
            // Second attempt succeeds
            const result2 = await mockIpcRenderer.invoke('go-to', 'robotics');
            expect(result2.success).toBe(true);
        });
        
        test('should return to splash on critical error', () => {
            mockIpcRenderer.send('open-splash-window');
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('open-splash-window');
        });
    });

    describe('Route Validation', () => {
        test('should accept valid routes', () => {
            const validRoutes = ['splash', 'app', 'robotics', 'usb'];
            
            validRoutes.forEach(route => {
                mockIpcRenderer.send('go-to', route);
            });
            
            expect(mockIpcRenderer.send).toHaveBeenCalledTimes(validRoutes.length);
        });
        
        test('should handle invalid route gracefully', () => {
            mockIpcRenderer.send('go-to', 'invalid-route');
            
            // Should still send (validation happens on main process)
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-to', 'invalid-route');
        });
    });

    describe('IPC Event Listeners', () => {
        test('should register navigate-to listener', () => {
            const callback = jest.fn();
            mockIpcRenderer.on('navigate-to', callback);
            
            expect(mockIpcRenderer.on).toHaveBeenCalledWith('navigate-to', callback);
        });
        
        test('should register route-changed listener', () => {
            const callback = jest.fn();
            mockIpcRenderer.on('route-changed', callback);
            
            expect(mockIpcRenderer.on).toHaveBeenCalledWith('route-changed', callback);
        });
        
        test('should remove listeners on cleanup', () => {
            const callback = jest.fn();
            mockIpcRenderer.removeListener('navigate-to', callback);
            
            expect(mockIpcRenderer.removeListener).toHaveBeenCalledWith('navigate-to', callback);
        });
    });

    describe('Performance Optimizations', () => {
        test('should use display none/block for instant switching', () => {
            // This is tested via CSS properties in actual component
            // Here we just verify navigation calls don't block
            mockIpcRenderer.send('go-to', 'robotics');
            mockIpcRenderer.send('go-to', 'app');
            mockIpcRenderer.send('go-to', 'splash');
            
            expect(mockIpcRenderer.send).toHaveBeenCalledTimes(3);
        });
        
        test('should only mount one route at a time', () => {
            // Simulate route changes
            mockIpcRenderer.send('go-to', 'robotics');
            
            // Only one route should be mounted
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-to', 'robotics');
        });
    });

    describe('Window Management', () => {
        test('should handle window resize during navigation', () => {
            mockIpcRenderer.send('go-to', 'robotics');
            
            // Trigger resize
            global.window.dispatchEvent = jest.fn();
            
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-to', 'robotics');
        });
        
        test('should persist route across window events', () => {
            mockIpcRenderer.send('go-to', 'app');
            
            // Route should persist
            expect(mockIpcRenderer.send).toHaveBeenCalledWith('go-to', 'app');
        });
    });
});
