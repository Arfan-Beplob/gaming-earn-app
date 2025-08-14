'use server';

/**
 * @fileOverview An AI agent to provide personalized task suggestions based on user interests and earning history.
 *
 * - suggestPersonalizedTasks - A function that suggests personalized tasks.
 * - PersonalizedTaskSuggestionsInput - The input type for the suggestPersonalizedTasks function.
 * - PersonalizedTaskSuggestionsOutput - The return type for the suggestPersonalizedTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedTaskSuggestionsInputSchema = z.object({
  userInterests: z.string().describe('A comma separated list of user interests.'),
  earningHistory: z.string().describe('A comma separated list of tasks the user has completed and the amount earned for each task.'),
  availableTasks: z.string().describe('A comma separated list of available tasks and a brief description of each task.'),
});

export type PersonalizedTaskSuggestionsInput = z.infer<typeof PersonalizedTaskSuggestionsInputSchema>;

const PersonalizedTaskSuggestionsOutputSchema = z.object({
  suggestedTasks: z.string().describe('A comma separated list of task names that are most relevant to the user based on their interests and earning history, sorted by relevance.'),
});

export type PersonalizedTaskSuggestionsOutput = z.infer<typeof PersonalizedTaskSuggestionsOutputSchema>;

export async function suggestPersonalizedTasks(input: PersonalizedTaskSuggestionsInput): Promise<PersonalizedTaskSuggestionsOutput> {
  return personalizedTaskSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedTaskSuggestionsPrompt',
  input: {schema: PersonalizedTaskSuggestionsInputSchema},
  output: {schema: PersonalizedTaskSuggestionsOutputSchema},
  prompt: `You are an expert task suggestion agent.

You will be provided with a user's interests, their earning history, and a list of available tasks.
Your goal is to suggest the most relevant tasks to the user based on their interests and earning history.

User Interests: {{{userInterests}}}
Earning History: {{{earningHistory}}}
Available Tasks: {{{availableTasks}}}

Based on this information, suggest a comma separated list of task names that are most relevant to the user, sorted by relevance.
Tasks:`, 
});

const personalizedTaskSuggestionsFlow = ai.defineFlow(
  {
    name: 'personalizedTaskSuggestionsFlow',
    inputSchema: PersonalizedTaskSuggestionsInputSchema,
    outputSchema: PersonalizedTaskSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
