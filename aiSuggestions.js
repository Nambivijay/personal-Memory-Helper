export const getSmartSuggestions = (title, description) => {
    const text = (title + ' ' + description).toLowerCase();
    const suggestions = [];

    if (text.includes('doctor') || text.includes('appointment') || text.includes('health') || text.includes('checkup')) {
        suggestions.push({
            type: 'Category',
            value: 'Health',
            reason: 'Mention of health-related terms'
        });
    }

    if (text.includes('study') || text.includes('exam') || text.includes('learn') || text.includes('course') || text.includes('read')) {
        suggestions.push({
            type: 'Category',
            value: 'Study',
            reason: 'Mention of learning-related terms'
        });
    }

    if (text.includes('urgent') || text.includes('asap') || text.includes('deadline') || text.includes('important')) {
        suggestions.push({
            type: 'Priority',
            value: 'High',
            reason: 'Urgency detected in text'
        });
        suggestions.push({
            type: 'Emotion',
            value: 'Urgent 🔥',
            reason: 'Urgent tone detected'
        });
    }

    if (text.includes('happy') || text.includes('party') || text.includes('celebration') || text.includes('gift')) {
        suggestions.push({
            type: 'Emotion',
            value: 'Happy 😄',
            reason: 'Positive sentiment detected'
        });
    }

    // Time extraction (e.g., "at 23:00" or "at 11:00pm")
    const timeMatch = text.match(/at\s(\d{1,2})[:.](\d{2})\s?(am|pm)?/i);
    if (timeMatch) {
        let hours = parseInt(timeMatch[1]);
        const minutes = timeMatch[2];
        const ampm = timeMatch[3];

        if (ampm && ampm.toLowerCase() === 'pm' && hours < 12) hours += 12;
        if (ampm && ampm.toLowerCase() === 'am' && hours === 12) hours = 0;

        const timeStr = `${hours.toString().padStart(2, '0')}:${minutes}`;
        suggestions.push({
            type: 'Time',
            value: timeStr,
            reason: `Time detected: ${timeMatch[0]}`
        });
    }

    return suggestions;
};
