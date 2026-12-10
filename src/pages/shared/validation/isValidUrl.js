export const isValidUrl = (value) => {
    if (typeof value !== 'string') return false;

    try {
        const url = new URL(value.trim());

        return ['http:', 'https:'].includes(url.protocol);
    } catch {
        return false;
    }
};