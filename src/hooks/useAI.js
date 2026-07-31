import { useCallback } from 'react';
import openai from '../lib/openai';

const MODEL = 'gpt-4o-mini';
const MAX_TOKENS = 300;

async function callChat(messages, { json = false } = {}) {
  try {
    const client = openai.getClient(); // throws only here, never at import time
    const response = await client.chat.completions.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages,
      ...(json ? { response_format: { type: 'json_object' } } : {}),
    });
    const text = response.choices[0].message.content;
    return { text, error: null };
  } catch (err) {
    console.error('AI call failed:', err);
    const friendly = err?.message?.includes('Missing credentials')
      ? 'AI is not configured — add your OpenAI API key to .env (see README).'
      : err.message || 'AI request failed';
    return { text: null, error: friendly };
  }
}

const PERSONALITY_HINT = {
  friendly: 'warm and friendly',
  professional: 'polished and professional',
  casual: 'relaxed and casual',
  funny: 'light-hearted and a little funny',
};

/**
 * Every OpenAI-backed feature in the app calls through here, so the model,
 * token limit, and error handling only need to be right in one place.
 */
export function useAI() {
  const generatePostContent = useCallback(async (prompt) => {
    const { text, error } = await callChat(
      [
        {
          role: 'system',
          content:
            'You are a social media writing assistant. The user will give you a brief idea for their post. ' +
            'Generate an engaging social media post. Return JSON: { "description": "..." }. ' +
            'Keep under 280 characters. Be natural and warm. No hashtags unless requested.',
        },
        { role: 'user', content: prompt },
      ],
      { json: true }
    );
    if (error) return { description: null, error };
    try {
      const parsed = JSON.parse(text);
      return { description: parsed.description, error: null };
    } catch {
      return { description: text, error: null }; // fall back to raw text
    }
  }, []);

  const suggestComment = useCallback(async (postDescription) => {
    const { text, error } = await callChat([
      {
        role: 'system',
        content:
          `You are helping a user write a comment on a social media post. The post is: ${postDescription}. ` +
          'Write a short genuine comment (1-2 sentences). Be conversational. Do not use hashtags. ' +
          'Do not be generic like "Great post".',
      },
      { role: 'user', content: 'Suggest a comment.' },
    ]);
    return { comment: text, error };
  }, []);

  const optimizeBio = useCallback(async ({ name, bio, location }) => {
    const { text, error } = await callChat([
      {
        role: 'system',
        content:
          `You are a professional profile writer. Current bio: ${bio || '(empty)'}. Name: ${name}. ` +
          `Location: ${location || '(not set)'}. Write an improved bio that is professional, warm and ` +
          'engaging. Keep it under 150 characters. Return only the bio text.',
      },
      { role: 'user', content: 'Optimise this bio.' },
    ]);
    return { bio: text, error };
  }, []);

  const suggestChatReplies = useCallback(async ({ userName, friendName, recentMessages, personality = 'friendly' }) => {
    const { text, error } = await callChat(
      [
        {
          role: 'system',
          content:
            `You are ${userName}'s messaging assistant. You are helping ${userName} reply to ${friendName}. ` +
            `Recent conversation:\n${recentMessages}\n` +
            `Generate 3 short natural reply options in a ${PERSONALITY_HINT[personality] || 'warm'} tone. ` +
            'Return JSON: { "suggestions": ["reply1", "reply2", "reply3"] }. ' +
            'Each suggestion under 100 characters. Match the conversational tone.',
        },
        { role: 'user', content: 'Suggest replies.' },
      ],
      { json: true }
    );
    if (error) return { suggestions: [], error }; // fail silently for Mode 1
    try {
      const parsed = JSON.parse(text);
      return { suggestions: parsed.suggestions || [], error: null };
    } catch {
      return { suggestions: [], error: null };
    }
  }, []);

  const generateAutoReply = useCallback(
    async ({ userName, friendName, recentMessages, personality = 'friendly' }) => {
      const { text, error } = await callChat([
        {
          role: 'system',
          content:
            `You are replying to ${friendName} on behalf of ${userName}. Recent conversation:\n${recentMessages}\n` +
            `Reply naturally as ${userName} would, in a ${PERSONALITY_HINT[personality] || 'warm'} tone. ` +
            'Keep it short (1-3 sentences max). Do not reveal you are an AI unless directly asked.',
        },
        { role: 'user', content: 'Reply now.' },
      ]);
      return { reply: text, error };
    },
    []
  );

  return {
    generatePostContent,
    suggestComment,
    optimizeBio,
    suggestChatReplies,
    generateAutoReply,
  };
}

export default useAI;
