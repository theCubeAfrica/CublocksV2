import {ipcRenderer} from 'electron';
import bindAll from 'lodash.bindall';
import PropTypes from 'prop-types';
import React from 'react';
import { trackRendererEvent } from './telemetry';

const SELECT_LOCALE = 'scratch-gui/locales/SELECT_LOCALE';

/**
 * Higher-order component to add desktop logic to AppStateHOC.
 * @param {Component} WrappedComponent - an AppStateHOC-like component to wrap.
 * @returns {Component} - a component similar to AppStateHOC with desktop-specific logic added.
 */
const ScratchDesktopAppStateHOC = function (WrappedComponent) {
    class ScratchDesktopAppStateComponent extends React.Component {
        constructor (props) {
            super(props);
            bindAll(this, [
                'handleTelemetryModalOptIn',
                'handleTelemetryModalOptOut',
                'handleLocaleChange'
            ]);
            this.state = {
                // use `sendSync` because this should be set before first render
                telemetryDidOptIn: ipcRenderer.sendSync('getTelemetryDidOptIn')
            };
        }
        componentDidMount() {
            // Listen for locale changes from Settings button
            ipcRenderer.on('locale-changed', this.handleLocaleChange);
            
            // Load saved locale on startup - dispatch directly to store
            const savedLocale = localStorage.getItem('cublocks.locale');
            if (savedLocale && this.context && this.context.store) {
                this.context.store.dispatch({
                    type: SELECT_LOCALE,
                    locale: savedLocale
                });
            }
        }
        componentWillUnmount() {
            ipcRenderer.removeListener('locale-changed', this.handleLocaleChange);
        }
        handleLocaleChange(_event, localeCode) {
            // Dispatch directly to Redux store
            if (this.context && this.context.store) {
                this.context.store.dispatch({
                    type: SELECT_LOCALE,
                    locale: localeCode
                });
                
                // Track locale change for investor metrics (geographic distribution)
                trackRendererEvent('locale_changed', {
                    locale: localeCode
                });
            }
        }
        handleTelemetryModalOptIn () {
            ipcRenderer.send('setTelemetryDidOptIn', true);
            ipcRenderer.invoke('getTelemetryDidOptIn').then(telemetryDidOptIn => {
                this.setState({telemetryDidOptIn});
            });
        }
        handleTelemetryModalOptOut () {
            ipcRenderer.send('setTelemetryDidOptIn', false);
            ipcRenderer.invoke('getTelemetryDidOptIn').then(telemetryDidOptIn => {
                this.setState({telemetryDidOptIn});
            });
        }
        render () {
            const shouldShowTelemetryModal = (typeof ipcRenderer.sendSync('getTelemetryDidOptIn') !== 'boolean');

            return (<WrappedComponent
                isTelemetryEnabled={this.state.telemetryDidOptIn}
                onTelemetryModalOptIn={this.handleTelemetryModalOptIn}
                onTelemetryModalOptOut={this.handleTelemetryModalOptOut}
                showTelemetryModal={shouldShowTelemetryModal}

                // allow passed-in props to override any of the above
                {...this.props}
            />);
        }
    }

    ScratchDesktopAppStateComponent.contextTypes = {
        store: PropTypes.object
    };

    return ScratchDesktopAppStateComponent;
};

export default ScratchDesktopAppStateHOC;
