/**
 * Updates or adds an item in a Redux state array by keyId
 * @param {Array} stateArray - The array to update
 * @param {string} keyId - Key identifier
 * @param {object} stepData - Step data to set
 * @returns {void} Modifies stateArray in place (Immer compatible)
 */
export const updateOrAddByKeyId = (stateArray, keyId, stepData) => {
    const existingIndex = stateArray.findIndex(item => item.keyId === keyId);

    if (existingIndex !== -1) {
        stateArray[existingIndex].step = stepData;
    } else {
        stateArray.push({ keyId, step: stepData });
    }
};

/**
 * Creates a step object with common properties
 * @param {string} stepName - Name of the step
 * @param {object} additionalData - Additional step-specific data
 * @param {boolean} visible - Whether step is visible
 * @returns {object} Step object
 */
export const createStep = (stepName, additionalData, visible = true) => {
    return {
        ...additionalData,
        step: stepName,
        visible
    };
};
