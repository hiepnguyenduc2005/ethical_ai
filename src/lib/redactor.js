export const redactText = (text, filters) => {
    let redacted = text;

    if (filters.pii) {
        // Redact Emails
        redacted = redacted.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED EMAIL]');

        // Redact Phone Numbers (Improved regex to catch more formats)
        redacted = redacted.replace(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[REDACTED PHONE]');

        // Redact Links (LinkedIn, GitHub, Portfolios)
        // Matches linkedin.com/in/..., github.com/..., and generic http/www links
        redacted = redacted.replace(/(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?/gi, '[REDACTED LINKEDIN]');
        redacted = redacted.replace(/(https?:\/\/)?(www\.)?github\.com\/[a-zA-Z0-9_-]+\/?/gi, '[REDACTED GITHUB]');
        // Generic websites (catch-all for portfolios)
        redacted = redacted.replace(/(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.(com|org|net|io|me|dev)\/?[a-zA-Z0-9\-\._~:\/?#\[\]@!$&'()*+,;=]*/gi, (match) => {
            if (match.includes('linkedin') || match.includes('github')) return match; // Already handled
            return '[REDACTED URL]';
        });
    }

    if (filters.location) {
        // Redact Zip Codes (5 digits)
        // Avoid redacting years (1990-2030)
        // Simple heuristic: 5 digits surrounded by space, not starting with 19 or 20 if it looks like a year? 
        // Or just look for "Zip", "CA", "NY" etc.
        // This is tricky with Regex.
        // Let's just do generic 5 digit extraction if it's not a likely year.
        redacted = redacted.replace(/\b\d{5}(?:-\d{4})?\b/g, (match) => {
            const num = parseInt(match);
            if (num > 1950 && num < 2030) return match; // Likely a year
            return '[ZIP CODE]';
        });

        // States/Cities - would need a big list.
    }

    if (filters.school) {
        // Redact "University of ..." and other common school patterns
        redacted = redacted.replace(/\b(University|College|Institute|Academy|School) of [A-Z][a-z]+/g, '[reDACTED INSTITUTION]');
        redacted = redacted.replace(/[A-Z][a-z]+ (University|College|Institute|Academy|School)/g, '[REDACTED INSTITUTION]');
        // Common HBCU/Ivy names relative to "State" might be missed, but this covers generic "Name University" pattern.
    }

    if (filters.orgs) {
        // Redact specific affinity organizations
        const orgs = [
            'SHPE', 'Society of Hispanic Professional Engineers',
            'NSBE', 'National Society of Black Engineers',
            'ColorStack',
            'Code2040',
            'SWE', 'Society of Women Engineers',
            'Out in Tech',
            'Technolochicas',
            'Black Girls Code',
            'Lesbians Who Tech',
            'AfroTech'
        ];

        // Ensure regex safe
        const pattern = new RegExp(`\\b(${orgs.map(o => o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');
        redacted = redacted.replace(pattern, '[AFFINITY ORG]');
    }

    return redacted;
};
