import React, {
    createContext,
    useContext,
    useState,
    useRef,
    useEffect,
} from "react";
import { getLogger } from "../../common/logger.js";

const queueLog = getLogger('renderer:serial-queue');

// Context to expose queue
const SerialQueueContext = createContext();

export const useSerialQueue = () => useContext(SerialQueueContext);

export const SerialQueueProvider = ({ children }) => {
    const queueRef = useRef([]); // job queue
    const isBusyRef = useRef(false); // port busy flag
    const [, update] = useState(0); // for re-rendering on state change

    // Process the queue
    const processQueue = async () => {
        if (isBusyRef.current) return; // already processing
        if (!queueRef.current.length) return;

        const job = queueRef.current.shift();
        isBusyRef.current = true;
        update((n) => n + 1);

        try {
            await job();
        } catch (e) {
            queueLog.error("Serial job failed:", e);
        } finally {
            isBusyRef.current = false;
            update((n) => n + 1);
            processQueue(); // recursively process next job
        }
    };

    const enqueue = (jobFunc) => {
        queueRef.current.push(jobFunc);
        processQueue(); // start processing if idle
    };

    const isBusy = () => isBusyRef.current;

    return (
        <SerialQueueContext.Provider value={{ enqueue, isBusy }}>
            {children}
        </SerialQueueContext.Provider>
    );
};
