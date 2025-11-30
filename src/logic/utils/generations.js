import CryptoJS from 'crypto-js';
import { ID_PREFIX, HASH_LENGTH } from './constants';

const idGeneration = ( type, content = '' ) => {
    switch (type) {
        case 'date':
            return `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        case 'random':
            return `${ID_PREFIX}${Math.random().toString(36).substring(2, 15)}-${Math.random().toString(36).substring(2, 15)}`;
        case 'deterministic':
            return deterministicGeneration(content);
        default:
            return `${ID_PREFIX}${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }
};

const deterministicGeneration = ( content ) => {
    if (!content) {
        console.warn('No content provided for deterministic generation, falling back to random');
        return idGeneration('random');
    }
    // Generates a SHA256 hash of the content and takes the first HASH_LENGTH characters
    const hash = CryptoJS.SHA256(content).toString(CryptoJS.enc.Hex);
    return `${ID_PREFIX}${hash.substring(0, HASH_LENGTH)}`;
}

export { idGeneration };