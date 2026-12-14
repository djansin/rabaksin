/**
 * Normalize a phone number to E.164 format (e.g. +989123456789).
 *
 * Accepts:
 *   - Local Iranian format: 09123456789
 *   - Persian/Arabic digits: ۰۹۱۲۳۴۵۶۷۸۹ / ٠٩١٢٣٤٥٦٧٨٩
 *   - International format: +989123456789
 *   - With spaces, dashes, or parentheses: +98 912-345-6789
 *
 * Returns the E.164 string, or `null` if the input cannot be normalized.
 */
export const normalizePhone = (input: string): string | null => {
    if (!input) return null

    // 1. Convert Persian (۰-۹) and Arabic-Indic (٠-٩) digits to ASCII
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹'
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩'
    let value = input
        .replace(/[۰-۹]/g, d => String(persianDigits.indexOf(d)))
        .replace(/[٠-٩]/g, d => String(arabicDigits.indexOf(d)))

    // 2. Strip spaces, dashes, parentheses
    value = value.replace(/[\s\-()]/g, '')

    // 3. Handle local Iranian format: 09xxxxxxxxx → +989xxxxxxxxx
    if (/^09\d{9}$/.test(value)) {
        return `+98${value.slice(1)}`
    }

    // 4. Handle 9xxxxxxxxx (without leading 0) → +989xxxxxxxxx
    if (/^9\d{9}$/.test(value)) {
        return `+98${value}`
    }

    // 5. Handle 00989... → +989...
    if (/^00989\d{9}$/.test(value)) {
        return `+98${value.slice(4)}`
    }

    // 6. Already international: +989xxxxxxxxx
    if (/^\+989\d{9}$/.test(value)) {
        return value
    }

    // 7. Any other +<country><number> — accept as-is if plausible
    if (/^\+\d{10,15}$/.test(value)) {
        return value
    }

    return null
}

/**
 * Whether the input looks like a valid phone number after normalization.
 */
export const isValidPhone = (input: string): boolean => {
    return normalizePhone(input) !== null
}