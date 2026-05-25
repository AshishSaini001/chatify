const { OpenAI } = require('openai');
const { prisma } = require('../config/database');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const suggestReply = async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const prompt = `
You are an AI assistant helping users craft replies in a chat application. 
Given the following message and context, suggest 3 short, natural, and appropriate replies.

Message: "${message}"
${context ? `Context: ${context}` : ''}

Provide 3 suggestions that are:
- Concise (under 100 characters each)
- Natural and conversational
- Appropriate for the context
- Varied in tone (casual, formal, friendly, etc.)

Format your response as a JSON array of strings, like:
["Reply 1", "Reply 2", "Reply 3"]
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that suggests chat replies. Always respond with a valid JSON array of strings."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 200,
      temperature: 0.7,
    });

    const suggestionsText = completion.choices[0].message.content.trim();
    
    let suggestions;
    try {
      suggestions = JSON.parse(suggestionsText);
    } catch (parseError) {
      // Fallback: extract suggestions from text
      suggestions = suggestionsText
        .split('\n')
        .filter(line => line.trim().startsWith('"') || line.trim().startsWith('•'))
        .map(line => line.replace(/^["•]\s*/, '').replace(/"$/, '').trim())
        .slice(0, 3);
    }

    res.json({
      suggestions: Array.isArray(suggestions) ? suggestions : [
        "That sounds interesting!",
        "Tell me more about that.",
        "Thanks for sharing!"
      ]
    });
  } catch (error) {
    console.error('AI suggest reply error:', error);
    
    // Fallback suggestions if AI fails
    res.json({
      suggestions: [
        "That's interesting!",
        "I see what you mean.",
        "Thanks for letting me know."
      ]
    });
  }
};

const summarizeConversation = async (req, res) => {
  try {
    const { messages, maxLength = 200 } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const messageText = messages
      .map(msg => `${msg.sender}: ${msg.content}`)
      .join('\n');

    const prompt = `
Summarize the following conversation in a concise way (maximum ${maxLength} characters). 
Focus on the main topics, decisions, and key points.

Conversation:
${messageText}

Provide a clear, informative summary that captures the essence of the conversation.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that summarizes conversations. Be concise and informative."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 300,
      temperature: 0.3,
    });

    const summary = completion.choices[0].message.content.trim();

    res.json({
      summary: summary || "Unable to generate summary for this conversation."
    });
  } catch (error) {
    console.error('AI summarize error:', error);
    res.status(500).json({ error: 'Server error while generating summary' });
  }
};

const detectSpam = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const prompt = `
Analyze the following message for spam characteristics. Consider:
- Unsolicited commercial content
- Suspicious links
- Repetitive or generic content
- Requests for personal information
- Poor grammar or unusual formatting

Message: "${message}"

Respond with a JSON object:
{
  "isSpam": boolean,
  "confidence": number (0-1),
  "reason": "brief explanation"
}

Be conservative in flagging messages as spam. Only flag clear cases.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a spam detection assistant. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 150,
      temperature: 0.1,
    });

    const resultText = completion.choices[0].message.content.trim();
    
    let result;
    try {
      result = JSON.parse(resultText);
    } catch (parseError) {
      result = { isSpam: false, confidence: 0.1, reason: "Unable to analyze" };
    }

    res.json({
      isSpam: result.isSpam || false,
      confidence: result.confidence || 0.1,
      reason: result.reason || "Analysis completed"
    });
  } catch (error) {
    console.error('AI spam detection error:', error);
    res.json({
      isSpam: false,
      confidence: 0.1,
      reason: "Analysis failed - assuming not spam"
    });
  }
};

const aiChatbot = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const messages = [
      {
        role: "system",
        content: "You are a helpful AI assistant in a chat application. Be friendly, concise, and helpful. Keep responses under 200 characters unless detailed explanation is needed."
      },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      {
        role: "user",
        content: message
      }
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: messages,
      max_tokens: 250,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content.trim();

    res.json({
      response: aiResponse,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI chatbot error:', error);
    res.status(500).json({ error: 'Server error while processing AI request' });
  }
};

const smartReply = async (req, res) => {
  try {
    const { conversation, lastMessage } = req.body;

    if (!lastMessage || lastMessage.trim() === '') {
      return res.status(400).json({ error: 'Last message is required' });
    }

    const context = conversation && conversation.length > 0 
      ? conversation.slice(-5).map(msg => `${msg.sender}: ${msg.content}`).join('\n')
      : '';

    const prompt = `
Based on the conversation context and the last message, suggest the most appropriate reply.

${context ? `Recent conversation:\n${context}\n` : ''}
Last message: "${lastMessage}"

Suggest ONE perfect reply that:
- Matches the conversation tone
- Is natural and conversational
- Is concise (under 100 characters)
- Directly responds to the last message

Reply with just the suggested text, no quotes or formatting.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a smart reply assistant. Always respond with just the suggested reply text, no quotes or additional text."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 100,
      temperature: 0.6,
    });

    const smartReply = completion.choices[0].message.content.trim();

    res.json({
      reply: smartReply || "Thanks for sharing!"
    });
  } catch (error) {
    console.error('Smart reply error:', error);
    res.json({
      reply: "That's interesting! Tell me more."
    });
  }
};

const generateEmojiSuggestions = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const prompt = `
Analyze the sentiment and content of this message and suggest 5 relevant emojis: "${message}"

Consider emotions, actions, objects, and themes in the message.
Respond with just 5 emojis separated by spaces, like: 😊 👍 🎉 💯 🚀
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an emoji suggestion assistant. Always respond with exactly 5 emojis separated by spaces."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 50,
      temperature: 0.8,
    });

    const emojis = completion.choices[0].message.content.trim();

    res.json({
      emojis: emojis.split(' ').filter(e => e.length > 0).slice(0, 5)
    });
  } catch (error) {
    console.error('Emoji suggestions error:', error);
    res.json({
      emojis: ['😊', '👍', '👋', '😄', '🎉']
    });
  }
};

module.exports = {
  suggestReply,
  summarizeConversation,
  detectSpam,
  aiChatbot,
  smartReply,
  generateEmojiSuggestions
};
