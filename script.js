// script.js - Gemini AI Integration

const GEMINI_API_KEY = 'AIzaSyD1WXNBdEipzc8jxAWRQWsrVvYv43gEKVM';

async function generateKyleResponse(userMessage) {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'AIzaSyD1WXNBdEipzc8jxAWRQWsrVvYv43gEKVM') {
        return "hey! looks like the API key isn't set up yet 💗";
    }

    const systemPrompt = twoOptionsMode 
        ? KYLE_SYSTEM_PROMPT + TWO_OPTIONS_ADDITION 
        : KYLE_SYSTEM_PROMPT;

    // Build conversation context for Gemini
    let fullPrompt = systemPrompt + '\n\n';
    
    // Add conversation history
    conversationHistory.forEach(msg => {
        if (msg.role === 'user') {
            fullPrompt += `User: ${msg.content}\n`;
        } else {
            fullPrompt += `Kyle: ${msg.content}\n`;
        }
    });
    
    fullPrompt += `User: ${userMessage}\nKyle:`;

    try {
        // Correct Gemini API endpoint
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: fullPrompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.9,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 800,
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Gemini API Error:', errorData);
            
            if (response.status === 429) {
                return "whoa we're getting a lot of traffic rn! give it like 30 seconds and try again 😅";
            } else if (response.status === 400) {
                return "hmm something went wrong with that message. try rephrasing it?";
            } else {
                return "ugh my connection is acting up. can you try again in a sec?";
            }
        }

        const data = await response.json();
        const kyleResponse = data.candidates[0].content.parts[0].text;

        // Process response for two options mode formatting
        if (twoOptionsMode && kyleResponse.includes('Option A') && kyleResponse.includes('Option B')) {
            return formatTwoOptionsResponse(kyleResponse);
        }

        return kyleResponse;

    } catch (error) {
        console.error('Fetch Error:', error);
        return "ugh my connection is acting up. can you try that again?";
    }
}