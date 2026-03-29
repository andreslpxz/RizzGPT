// Mock @env
jest.mock('@env', () => ({
  GROQ_API_KEY: 'test-key'
}));

// Mock fetch for testing
global.fetch = jest.fn();

import { fetchGroqChatResponse } from '../groq';

describe('fetchGroqChatResponse', () => {
  it('calls Groq API with correct parameters', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Hola, soy RizzGPT' } }]
      }),
    });

    const messages = [{ role: 'user', content: 'Hola' }];
    const result = await fetchGroqChatResponse(messages);

    expect(result).toBe('Hola, soy RizzGPT');
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('groq.com'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Authorization': 'Bearer test-key',
          'Content-Type': 'application/json'
        })
      })
    );
  });
});
