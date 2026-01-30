/**
 * Anthropic Claude Model Adapter
 * 
 * Adapter for Anthropic Claude models (Claude 3, Claude 2).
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
 * Anthropic API configuration
 */
interface AnthropicConfig {
    apiKey: string;
    model: 'claude-3-opus' | 'claude-3-sonnet' | 'claude-3-haiku' | 'claude-2';
    baseURL?: string;
}

/**
 * Anthropic message
 */
interface AnthropicMessage {
    role: 'user' | 'assistant';
    content: string;
}

/**
 * Anthropic API response
 */
interface AnthropicResponse {
    id: string;
    type: string;
    role: string;
    content: Array<{
        type: string;
        text: string;
    }>;
    model: string;
    stop_reason: string;
    usage: {
        input_tokens: number;
        output_tokens: number;
    };
}

/**
 * Anthropic Adapter
 */
export class AnthropicAdapter implements IAIModelAdapter {
    private config: AnthropicConfig;
    private modelId: string;

    constructor(config: AnthropicConfig) {
        this.config = config;
        this.modelId = config.model;
    }

    /**
     * Get model metadata
     */
    getModel(): AIModel {
        const models: Record<string, Partial<AIModel>> = {
            'claude-3-opus': {
                name: 'Claude 3 Opus',
                description: 'Most powerful Claude model for complex tasks',
                contextWindow: 200000,
            },
            'claude-3-sonnet': {
                name: 'Claude 3 Sonnet',
                description: 'Balanced performance and speed',
                contextWindow: 200000,
            },
            'claude-3-haiku': {
                name: 'Claude 3 Haiku',
                description: 'Fastest Claude model for simple tasks',
                contextWindow: 200000,
            },
            'claude-2': {
                name: 'Claude 2',
                description: 'Previous generation Claude model',
                contextWindow: 100000,
            },
        };

        const modelInfo = models[this.config.model] || models['claude-3-sonnet'];

        return {
            id: this.modelId,
            provider: 'anthropic' as AIProvider,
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
            // Test API call (list models endpoint doesn't exist, so we'll skip for now)
            return true;
        } catch (error) {
            console.error('[Anthropic] Config validation failed:', error);
            return false;
        }
    }

    /**
     * Send request to Anthropic
     */
    async sendRequest(request: AIRequest): Promise<AIResponseNew> {
        const messages = this.buildMessages(request);

        try {
            const response = await fetch(
                `${this.config.baseURL || 'https://api.anthropic.com/v1'}/messages`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-api-key': this.config.apiKey,
                        'anthropic-version': '2023-06-01',
                    },
                    body: JSON.stringify({
                        model: this.config.model,
                        messages,
                        max_tokens: request.maxTokens ?? 2000,
                        temperature: request.temperature ?? 0.7,
                    }),
                }
            );

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'Anthropic API request failed');
            }

            const data: AnthropicResponse = await response.json();

            return this.parseResponse(data, request);
        } catch (error) {
            console.error('[Anthropic] Request failed:', error);
            throw error;
        }
    }

    /**
     * Build messages for Anthropic API
     */
    private buildMessages(request: AIRequest): AnthropicMessage[] {
        const { capability, prompt, context } = request;

        const systemPrompt = this.getSystemPrompt(capability);
        const contextPrompt = this.buildContextPrompt(context);
        const userPrompt = `${systemPrompt}\n\n${contextPrompt}\n\n${prompt}`;

        return [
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
     * Parse Anthropic response
     */
    private parseResponse(data: AnthropicResponse, request: AIRequest): AIResponseNew {
        const content = data.content[0]?.text || '';

        // Extract text and code changes
        const { text, codeChanges } = this.extractContent(content, request);

        return {
            id: data.id,
            modelId: this.modelId,
            capability: request.capability,
            text,
            codeChanges,
            tokensUsed: data.usage.input_tokens + data.usage.output_tokens,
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
        const codeChanges: AICodeChange[] = matches.map((match) => {
            const language = match[1] || request.context.language;
            const code = match[2].trim();

            return {
                language,
                modified: code,
                original: request.context.selection?.text,
                startLine: request.context.selection?.startLine,
                endLine: request.context.selection?.endLine,
                explanation: `AI ${request.capability} suggestion`,
                confidence: 0.85,
            };
        });

        return { text, codeChanges };
    }
}

/**
 * Create Anthropic adapter from environment
 */
export function createAnthropicAdapter(
    modelName: 'claude-3-opus' | 'claude-3-sonnet' | 'claude-3-haiku' | 'claude-2' = 'claude-3-sonnet'
): AnthropicAdapter | null {
    const apiKey = process.env.ANTHROPIC_API_KEY || process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY;

    if (!apiKey) {
        console.warn('[Anthropic] No API key found. Claude models will be unavailable.');
        console.warn('[Anthropic] Set ANTHROPIC_API_KEY or NEXT_PUBLIC_ANTHROPIC_API_KEY environment variable.');
        return null;
    }

    return new AnthropicAdapter({
        apiKey,
        model: modelName,
    });
}
