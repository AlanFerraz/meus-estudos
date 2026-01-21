import * as chrono from 'chrono-node';

/**
 * Extracts the first date found in the text using Portuguese locale.
 * Returns null if no date is found.
 */
export const extractDate = (text: string): Date | null => {
    try {
        const results = chrono.pt.parse(text);

        if (results.length > 0) {
            // Get the start date of the first result
            const date = results[0].start.date();
            return date;
        }

        return null;
    } catch (error) {
        console.error('Error extracting date:', error);
        return null;
    }
};
