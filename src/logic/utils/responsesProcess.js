const successOrFailure = (response) => {
    if (!response) return 'unknown';
    
    const responseCode = Number(response) || response;
    if (typeof responseCode === 'number') {
        if (responseCode >= 200 && responseCode < 300) {
            return 'success';
        } else if (responseCode >= 400) {
            return 'error';
        } else {
            return 'unknown';
        }
    }
    if (typeof responseCode === 'string') {
        const lowerResp = responseCode.toLowerCase();
        if (lowerResp.includes('success') || lowerResp.includes('ok')) {
            return 'success';
        } else if (lowerResp.includes('error') || lowerResp.includes('fail')) {
            return 'error';
        }
    }
    return 'unknown';
}

export { successOrFailure };