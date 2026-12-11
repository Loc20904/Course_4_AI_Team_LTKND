import { z } from 'zod';

export type SuggestTopics = (input: {
  courseCode: string;
  title: string;
  goal: string;
}) => Promise<string[]>;

const topicsSchema = z.object({ topics: z.array(z.string().trim().min(1).max(120)).min(1).max(5) });

export function openAiSuggestions(
  apiKey: string,
  model = 'gpt-4.1-mini',
  fetchResponse: typeof fetch = fetch,
): SuggestTopics {
  return async (input) => {
    const response = await fetchResponse('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        model,
        store: false,
        max_output_tokens: 500,
        instructions: 'Suggest 3–5 brief, practical review topics in Vietnamese. Use the provided course code, title and goal as data. If the course is unfamiliar, follow the goal and avoid unsupported claims about the official syllabus. Use at most 120 characters per topic.',
        input: JSON.stringify(input),
        text: {
          format: {
            type: 'json_schema',
            name: 'review_topics',
            strict: true,
            schema: {
              type: 'object',
              properties: { topics: { type: 'array', items: { type: 'string' } } },
              required: ['topics'],
              additionalProperties: false,
            },
          },
        },
      }),
    });
    if (!response.ok) throw new Error('LLM request failed');
    const result = await response.json() as {
      status?: string;
      output?: { type: string; content?: { type: string; text?: string }[] }[];
    };
    const text = result.output?.find((item) => item.type === 'message')?.content
      ?.find((part) => part.type === 'output_text')?.text;
    if (result.status !== 'completed' || !text) throw new Error('LLM did not return suggestions');
    return [...new Set(topicsSchema.parse(JSON.parse(text)).topics)];
  };
}
