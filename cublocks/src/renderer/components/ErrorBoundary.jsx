import React from 'react';

import { getLogger } from "../../common/logger";

const boundaryLog = getLogger('renderer:errorboundary');
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        boundaryLog.error('React error boundary caught:', error, errorInfo);
        this.setState({ errorInfo });
    }

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100vh',
                    background: '#1a1a2e',
                    color: '#fff',
                    fontFamily: 'Arial, sans-serif',
                    padding: '40px'
                }}>
                    <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>😢 Oops! Something went wrong</h1>
                    <p style={{ 
                        maxWidth: '600px', 
                        textAlign: 'center', 
                        marginTop: '20px',
                        fontSize: '18px',
                        lineHeight: '1.6'
                    }}>
                        The app encountered an error. Your work should be auto-saved.
                        Try reloading the app to continue.
                    </p>
                    <button 
                        onClick={this.handleReload}
                        style={{
                            marginTop: '30px',
                            padding: '12px 24px',
                            fontSize: '16px',
                            background: '#667eea',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#5568d3'}
                        onMouseLeave={(e) => e.target.style.background = '#667eea'}
                    >
                        Reload App
                    </button>
                    <details style={{ marginTop: '40px', maxWidth: '800px', width: '100%' }}>
                        <summary style={{ 
                            cursor: 'pointer', 
                            color: '#aaa',
                            fontSize: '14px',
                            marginBottom: '10px'
                        }}>
                            Technical Details (for developers)
                        </summary>
                        <pre style={{ 
                            background: '#0a0a0a', 
                            padding: '20px', 
                            borderRadius: '4px',
                            overflow: 'auto',
                            fontSize: '12px',
                            marginTop: '10px',
                            textAlign: 'left',
                            maxHeight: '300px'
                        }}>
                            {this.state.error?.toString()}
                            {'\n\n'}
                            {this.state.errorInfo?.componentStack}
                        </pre>
                    </details>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
