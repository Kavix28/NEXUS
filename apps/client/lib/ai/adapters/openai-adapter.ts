/**
 * OpenAI Model Adapter
 * 
 * Adapter for OpenAI GPT models (GPT-4, GPT-3.5-turbo).
 * Implements IAIModelAdapter interface.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import type {
    AIModel,
    AIProvider,
    AIContext,
    AICodeChange,
    AIResponseNew,
} from '@nexus/types/ai';
import { AICapability } from '@nexus/types/ai';
import type { IAIModelAdapter, AIRequest } from '../ai-service';

/**
 * OpenAI API configuration
 */
interface OpenAIConfig {
    apiKey: string;
    model: 'gpt-4' | 'gpt-3.5-turbo' | 'gpt-4-turbo';
    baseURL?: string;
}

/**
 * OpenAI message
 */
interface OpenAIMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

/**
 * OpenAI API response
 */
interface OpenAIResponse {
    id: string;
    object: string;
    created: number;
    model: string;
    choices: {
        index: number;
        message: OpenAIMessage;
        finish_reason: string;
    }[];
    usage: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
    };
}

/**
 * OpenAI Adapter
 */
export class OpenAIAdapter implements IAIModelAdapter {
    private config: OpenAIConfig;
    private modelId: string;

    constructor(config: OpenAIConfig) {
        this.config = config;
        this.modelId = config.model;
    }

    /**
     * Get model metadata
     */
    getModel(): AIModel {
        const models: Record<string, Partial<AIModel>> = {
            'gpt-4': {
                name: 'GPT-4',
                description: 'Most capable model, best for complex tasks',
                contextWindow: 8192,
            },
            'gpt-3.5-turbo': {
                name: 'GPT-3.5 Turbo',
                description: 'Fast and efficient, good for most tasks',
                contextWindow: 4096,
            },
            'gpt-4-turbo': {
                name: 'GPT-4 Turbo',
                description: 'Latest GPT-4 with larger context window',
                contextWindow: 128000,
            },
        };

        const modelInfo = models[this.config.model] || models['gpt-4'];

        return {
            id: this.modelId,
            provider: 'openai' as AIProvider,
            name: modelInfo.name!,
            description: modelInfo.description!,
            capabilities: Object.values(AICapability) as AICapability[],
            contextWindow: modelInfo.contextWindow!,
            requiresApiKey: true,
            isLocal: false,
            isAvailable: Boolean(this.config.apiKey),
        };
    }

    /**
     * Check if model is available
     */
    async isAvailable(): Promise<boolean> {
        return Boolean(this.config.apiKey);
    }

    /**
     * Validate configuration
     */
    async validateConfig(): Promise<boolean> {
        if (!this.config.apiKey) {
            return false;
        }

        try {
            // Test API call
            const response = await fetch(
                `${this.config.baseURL || 'https://api.openai.com/v1'}/models`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.config.apiKey}`,
                    },
                }
            );

            return response.ok;
        } catch (error) {
            console.error('[OpenAI] Config validation failed:', error);
            return false;
        }
    }

    /**
     * Send request to OpenAI
     */
    async sendRequest(request: AIRequest): Promise<AIResponseNew> {
        const messages = this.buildMessages(request);

        try {
            const response = await fetch(
                `${this.config.baseURL || 'https://api.openai.com/v1'}/chat/completions`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.config.apiKey}`,
                    },
                    body: JSON.stringify({
                        model: this.config.model,
                        messages,
                        temperature: request.temperature ?? 0.7,
                        max_tokens: request.maxTokens ?? 2000,
                    }),
                }
            );

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'OpenAI API request failed');
            }

            const data: OpenAIResponse = await response.json();

            return this.parseResponse(data, request);
        } catch (error) {
            console.error('[OpenAI] Request failed:', error);
            throw error;
        }
    }

    /**
     * Build messages for OpenAI API
     */
    private buildMessages(request: AIRequest): OpenAIMessage[] {
        const { capability, prompt, context } = request;

        const systemPrompt = this.getSystemPrompt(capability);
        const contextPrompt = this.buildContextPrompt(context);
        const userPrompt = `${contextPrompt}\n\n${prompt}`;

        return [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ];
    }

    /**
     * Get system prompt based on capability
     */
    private getSystemPrompt(capability: AICapability): string {
        const prompts: Record<AICapability, string> = {
            [AICapability.EXPLAIN]: `You are a code explainer. Explain code clearly and concisely.
Focus on what the code does, how it works, and any important patterns or gotchas.
Keep explanations technical but accessible.`,

            [AICapability.GENERATE]: `You are a code generator. Generate clean, working code based on the user's description.
- Follow best practices for the given language
- Include necessary imports/dependencies
- Add brief inline comments for complex logic
- Return ONLY the code in a markdown code block
- Add a brief explanation before the code block`,

            [AICapability.REFACTOR]: `You are a code refactoring expert. Improve code quality while preserving functionality.
- Make code more readable and maintainable
- Follow language-specific best practices
- Explain each change you make
- Return the refactored code in a markdown code block
- Show what changed and why`,

            [AICapability.FIX]: `You are a debugging expert. Fix bugs and errors in code.
- Identify the root cause of the error
- Provide a corrected version
- Explain what was wrong and how you fixed it
- Return the fixed code in a markdown code block`,

            [AICapability.DOCUMENT]: `You are a code documentation expert. Add clear, helpful documentation.
- Add JSDoc/docstring comments for functions and classes
- Include parameter descriptions and return types
- Add inline comments for complex logic
- Return the documented code in a markdown code block`,

            [AICapability.FREEFORM]: `You are a helpful coding assistant. Answer questions about code, programming concepts, and best practices.
Be concise but thorough. Provide code examples when helpful.`,
        };

        return prompts[capability] || prompts[AICapability.FREEFORM];
    }

    /**
     * Build context prompt
     */
    private buildContextPrompt(context: AIContext): string {
        let prompt = `**Context:**\n`;
        prompt += `- Language: ${context.language}\n`;
        prompt += `- Workspace: ${context.workspaceId}\n`;

        if (context.activeFile) {
            prompt += `- Active File: ${context.activeFile.name}\n`;

            // Include file content if not too large
            if (context.activeFile.content.length < 5000) {
                prompt += `\n**File Content:**\n\`\`\`${context.activeFile.language}\n${context.activeFile.content}\n\`\`\`\n`;
            }
        }

        if (context.selection) {
            prompt += `\n**Selected Code (lines ${context.selection.startLine}-${context.selection.endLine}):**\n`;
            prompt += `\`\`\`${context.language}\n${context.selection.text}\n\`\`\`\n`;
        }

        if (context.fileTree.length > 0) {
            prompt += `\n**File Tree:**\n${context.fileTree.slice(0, 20).join(', ')}${context.fileTree.length > 20 ? '...' : ''}\n`;
        }

        return prompt;
    }

    /**
     * Parse OpenAI response
     */
    private parseResponse(data: OpenAIResponse, request: AIRequest): AIResponseNew {
        const content = data.choices[0].message.content;

        // Extract text and code changes
        const { text, codeChanges } = this.extractContent(content, request);

        return {
            id: data.id,
            modelId: this.modelId,
            capability: request.capability,
            text,
            codeChanges,
            tokensUsed: data.usage.total_tokens,
            success: true,
        };
    }

    /**
     * Extract text and code changes from response
     */
    private extractContent(
        content: string,
        request: AIRequest
    ): { text: string; codeChanges: AICodeChange[] } {
        // Extract code blocks
        const codeBlockRegex = /```(\w+)?\n([\s\S]+?)```/g;
        const matches = Array.from(content.matchAll(codeBlockRegex));

        // Get text without code blocks
        let text = content;
        for (const match of matches) {
            text = text.replace(match[0], '');
        }
        text = text.trim();

        // Convert code blocks to changes
        const codeChanges: AICodeChange[] = matches.map((match, index) => {
            const language = match[1] || request.context.language;
            const code = match[2].trim();

            return {
                language,
                modified: code,
                original: request.context.selection?.text,
                startLine: request.context.selection?.startLine,
                endLine: request.context.selection?.endLine,
                explanation: `AI ${request.capability} suggestion`,
                confidence: 0.85, // Default confidence
            };
        });

        return { text, codeChanges };
    }
}

/**
 * Create OpenAI adapter from environment
 */
export function createOpenAIAdapter(modelName: 'gpt-4' | 'gpt-3.5-turbo' | 'gpt-4-turbo' = 'gpt-4'): OpenAIAdapter | null {
    const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;

    if (!apiKey) {
        console.warn('[OpenAI] No API key found. OpenAI models will be unavailable.');
        console.warn('[OpenAI] Set OPENAI_API_KEY or NEXT_PUBLIC_OPENAI_API_KEY environment variable.');
        return null;
    }

    return new OpenAIAdapter({
        apiKey,
        model: modelName,
    });
}

