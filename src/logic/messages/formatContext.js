const BASE_URL = import.meta.env.REACT_APP_API_BASE_URL || "http://localhost:8000";

/**
 * createIaMessage - Crea un mensaje para enviar a la IA con texto e imagen
 * @param {string} text - Texto del mensaje
 * @param {string|null} imageUrl - URL completa de la imagen (puede ser signedUrl o URL pública)
 * @returns {Object} Mensaje formateado para OpenAI
 */
const createIaMessage = (text, imageUrl = null, actualUI = null) => {
    const content = [
        {
            type: "input_text",
            text: text
        }
    ];

    if (imageUrl) {
        content.push({
            type: "input_image",
            image_url: imageUrl 
        });
    }

    if (actualUI) {
        content.push({
            type: "input_text",
            text:`ui: ${JSON.stringify(actualUI)}`,
        });
    }
    if (!actualUI) {
        console.warn("No se proporcionó actualUI al crear el mensaje IA");
    }

    const message = {
        role: "user",
        content: content,
    };
    return message;
};

/**
 * buildUrlImage - Construye URL para obtener imagen del backend
 * NOTA: Esta función ya no se usa si estás usando signed URLs
 * Se mantiene por compatibilidad
 * @param {string} fileName - Nombre del archivo
 * @returns {string} URL completa
 */
const buildUrlImage = (fileName) => {
    return `${BASE_URL}/files/get-image/${fileName}`;
};

export { createIaMessage, buildUrlImage };