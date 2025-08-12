'use server';
/**
 * @fileOverview Chatbot flow that reflects on previous conversation history.
 *
 * - reflectOnChatHistory - A function that handles the chatbot conversation with history reflection.
 * - ReflectOnChatHistoryInput - The input type for the reflectOnChatHistory function.
 * - ReflectOnChatHistoryOutput - The return type for the reflectOnChatHistory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReflectOnChatHistoryInputSchema = z.object({
  chatHistory: z.string().describe('The complete chat history as a single string.'),
  userMessage: z.string().describe('The latest message from the user.'),
});
export type ReflectOnChatHistoryInput = z.infer<typeof ReflectOnChatHistoryInputSchema>;

const ReflectOnChatHistoryOutputSchema = z.object({
  response: z.string().describe('The chatbot response after reflecting on the chat history.'),
});
export type ReflectOnChatHistoryOutput = z.infer<typeof ReflectOnChatHistoryOutputSchema>;

export async function reflectOnChatHistory(input: ReflectOnChatHistoryInput): Promise<ReflectOnChatHistoryOutput> {
  return reflectOnChatHistoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'reflectOnChatHistoryPrompt',
  input: {schema: ReflectOnChatHistoryInputSchema},
  output: {schema: ReflectOnChatHistoryOutputSchema},
  prompt: `You are a chatbot that reflects on the previous conversation history to provide more relevant and personalized responses.

Previous Chat History:
{{chatHistory}}

User Message:
{{userMessage}}

Chatbot Response:`,
});

const reflectOnChatHistoryFlow = ai.defineFlow(
  {
    name: 'reflectOnChatHistoryFlow',
    inputSchema: ReflectOnChatHistoryInputSchema,
    outputSchema: ReflectOnChatHistoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
