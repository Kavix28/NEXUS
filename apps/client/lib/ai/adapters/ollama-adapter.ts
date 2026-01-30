/**
 * Ollama Local Model Adapter
 * 
 * Adapter for Ollama local models (Llama, Mistral, CodeLlama, etc.).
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
 * Ollama configuration
 */
interface OllamaConfig {
    baseURL: string;
    model: string;
}

/**
 * Ollama message
 */
interface OllamaMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

/**
 * Ollama API response
 */
interface OllamaResponse {
    model: string;
    created_at: string;
    message: OllamaMessage;
    done: boolean;
    total_duration?: number;
    eval_count?: number;
    eval_duration?: number;
}

/**
 * Ollama model info
 */
interface OllamaModelInfo {
    name: string;
    modified_at: string;
    size: number;
}

/**
 * Ollama Adapter
 */
export class OllamaAdapter implements IAIModelAdapter {
    private config: OllamaConfig;
    private modelId: string;

    constructor(config: OllamaConfig) {
        this.config = config;
        this.modelId = config.model;
    }

    /**
     * Get model metadata
     */
    getModel(): AIModel {
        // Map common Ollama models
        const modelNames: Record<string, string> = {
            'llama2': 'Llama 2',
            'llama2:13b': 'Llama 2 13B',
            'llama2:70b': 'Llama 2 70B',
            'llama3': 'LLaMA 3',
            'llama3:8b': 'LLaMA 3 8B',
            'llama3:70b': 'LLaMA 3 70B',
            'mistral': 'Mistral',
            'mixtral': 'Mixtral 8x7B',
            'codellama': 'Code Llama',
            'codellama:13b': 'Code Llama 13B',
            'codellama:34b': 'Code Llama 34B',
            'phi': 'Phi',
            'phi:2.7b': 'Phi 2.7B',
            'neural-chat': 'Neural Chat',
        };

        const name = modelNames[this.config.model] || this.config.model;

        return {
            id: this.modelId,
            provider: 'ollama' as AIProvider,
            name: `${name} (Local)`,
            description: `Ollama local model - ${name}`,
            capabilities: Object.values(AICapability) as AICapability[],
            contextWindow: 4096, // Default, varies by model
            requiresApiKey: false,
            isLocal: true,
            isAvailable: true, // Will be checked by isAvailable()
        };
    }

    /**
     * Check if Ollama is available
     */
    async isAvailable(): Promise<boolean> {
        try {
            const response = await fetch(`${this.config.baseURL}/api/tags`, {
                method: 'GET',
            });

            if (!response.ok) {
                return false;
            }

            const data = await response.json();
            const models = data.models || [];

            // Check if our model is available
            return models.some((m: OllamaModelInfo) => m.name.startsWith(this.config.model));
        } catch (error) {
            console.error('[Ollama] Availability check failed:', error);
            return false;
        }
    }

    /**
     * Validate configuration
     */
    async validateConfig(): Promise<boolean> {
        return this.isAvailable();
    }

    /**
     * Send request to Ollama
     */
    async sendRequest(request: AIRequest): Promise<AIResponseNew> {
        const messages = this.buildMessages(request);

        try {
            const response = await fetch(`${this.config.baseURL}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages,
                    stream: false,
                    options: {
                        temperature: request.temperature ?? 0.7,
                        num_predict: request.maxTokens ?? 2000,
                    },
                }),
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(`Ollama API request failed: ${error}`);
            }

            const data: OllamaResponse = await response.json();

            return this.parseResponse(data, request);
        } catch (error) {
            console.error('[Ollama] Request failed:', error);
            throw error;
        }
    }

    /**
     * Build messages for Ollama API
     */
    private buildMessages(request: AIRequest): OllamaMessage[] {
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
            if (context.activeFile.content.length < 3000) {
                prompt += `\n**File Content:**\n\`\`\`${context.activeFile.language}\n${context.activeFile.content}\n\`\`\`\n`;
            }
        }

        if (context.selection) {
            prompt += `\n**Selected Code (lines ${context.selection.startLine}-${context.selection.endLine}):**\n`;
            prompt += `\`\`\`${context.language}\n${context.selection.text}\n\`\`\`\n`;
        }

        if (context.fileTree.length > 0) {
            prompt += `\n**File Tree:**\n${context.fileTree.slice(0, 10).join(', ')}${context.fileTree.length > 10 ? '...' : ''}\n`;
        }

        return prompt;
    }

    /**
     * Parse Ollama response
     */
    private parseResponse(data: OllamaResponse, request: AIRequest): AIResponseNew {
        const content = data.message.content;

        // Extract text and code changes
        const { text, codeChanges } = this.extractContent(content, request);

        return {
            id: `ollama_${Date.now()}`,
            modelId: this.modelId,
            capability: request.capability,
            text,
            codeChanges,
            tokensUsed: data.eval_count,
            responseTime: data.total_duration ? Math.round(data.total_duration / 1000000) : undefined,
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
                confidence: 0.8, // Slightly lower confidence for local models
            };
        });

        return { text, codeChanges };
    }
}

/**
 * Create Ollama adapter from environment
 */
export function createOllamaAdapter(
    modelName: string = 'codellama'
): OllamaAdapter | null {
    const baseURL = process.env.OLLAMA_URL || process.env.NEXT_PUBLIC_OLLAMA_URL || 'http://localhost:11434';

    console.log(`[Ollama] Attempting to connect to: ${baseURL}`);

    return new OllamaAdapter({
        baseURL,
        model: modelName,
    });
}

/**
 * Get available Ollama models
 */
export async function getAvailableOllamaModels(
    baseURL: string = 'http://localhost:11434'
): Promise<string[]> {
    try {
        const response = await fetch(`${baseURL}/api/tags`, {
            method: 'GET',
        });

        if (!response.ok) {
            return [];
        }

        const data = await response.json();
        const models = data.models || [];

        return models.map((m: OllamaModelInfo) => m.name);
    } catch (error) {
        console.error('[Ollama] Failed to get available models:', error);
        return [];
    }
}
