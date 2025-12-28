import { store } from "../redux/store";
import { addLog, updateLog } from "../redux/NetworkSlicer";

/**
 * Wraps an async request with logging to Redux store
 * @param {string} description - Human-readable description of the request
 * @param {string} type - Request type (e.g., "IArequest", "ModelRequest")
 * @param {string} method - HTTP method (e.g., "POST", "GET")
 * @param {object} payload - Request payload for logging
 * @param {function} requestFn - Async function to execute
 * @returns {Promise} Result of requestFn
 */
export const logRequest = async (description, type, method, payload, requestFn) => {
    const logId = `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date().toISOString();

    store.dispatch(addLog({
        logId,
        method: method || "POST",
        description,
        keyId: null,
        payload: JSON.stringify(payload),
        response: null,
        status: "pending",
        timestamp,
        type
    }));

    try {
        const response = await requestFn();
        store.dispatch(updateLog({
            logId,
            response: JSON.stringify(response),
            status: "completed"
        }));
        return response;
    } catch (error) {
        store.dispatch(updateLog({
            logId,
            response: JSON.stringify({ error: error.message }),
            status: "error"
        }));
        throw error;
    }
};
