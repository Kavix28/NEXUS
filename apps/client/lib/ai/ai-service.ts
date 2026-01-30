/**
 * AI Service
 * 
 * Central AI service that manages model adapters and routes requests.
 * Model-agnostic, extensible, and type-safe.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import type {
    AIModel,
    AIProvider,
    AICapability,
    AIContext,
    AICodeChange,
    AIResponseNew,
} from '@nexus/types/ai';

/**
 * AI Request interface
 */
export interface AIRequest {
    capability: AICapability;
    prompt: string;
    context: AIContext;
    modelId: string;
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
}

/**
 * AI Model Adapter Interface
 */
export interface IAIModelAdapter {
    getModel(): AIModel;
    isAvailable(): Promise<boolean>;
    sendRequest(request: AIRequest): Promise<AIResponseNew>;
    validateConfig(): Promise<boolean>;
}

/**
 * AI Service Class
 */
export class AIService {
    private models = new Map<string, AIModel>();
    private adapters = new Map<string, IAIModelAdapter>();
    private defaultModelId: string | null = null;

    /**
     * Register a model adapter
     */
    registerAdapter(adapter: IAIModelAdapter): void {
        const model = adapter.getModel();
        this.models.set(model.id, model);
        this.adapters.set(model.id, adapter);

        console.log(`[AI Service] Registered model: ${model.name} (${model.provider})`);

        // Set as default if first model
        if (!this.defaultModelId) {
            this.defaultModelId = model.id;
        }
    }

    /**
     * Unregister a model adapter
     */
    unregisterAdapter(modelId: string): void {
        this.models.delete(modelId);
        this.adapters.delete(modelId);

        if (this.defaultModelId === modelId) {
            this.defaultModelId = this.models.keys().next().value || null;
        }
    }

    /**
     * Get all available models
     */
    getAvailableModels(): AIModel[] {
        return Array.from(this.models.values())
            .filter(model => model.isAvailable);
    }

    /**
     * Get all models (including unavailable)
     */
    getAllModels(): AIModel[] {
        return Array.from(this.models.values());
    }

    /**
     * Get specific model
     */
    getModel(modelId: string): AIModel | null {
        return this.models.get(modelId) || null;
    }

    /**
     * Get default model
     */
    getDefaultModel(): AIModel | null {
        return this.defaultModelId ? this.getModel(this.defaultModelId) : null;
    }

    /**
     * Set default model
     */
    setDefaultModel(modelId: string): void {
        if (this.models.has(modelId)) {
            this.defaultModelId = modelId;
        } else {
            throw new Error(`Model not found: ${modelId}`);
        }
    }

    /**
     * Send AI request
     */
    async sendRequest(request: AIRequest): Promise<AIResponseNew> {
        const startTime = Date.now();

        // Get adapter
        const adapter = this.adapters.get(request.modelId);
        if (!adapter) {
            return {
                id: this.generateId(),
                modelId: request.modelId,
                capability: request.capability,
                text: '',
                codeChanges: [],
                success: false,
                error: `Model not found: ${request.modelId}`,
            };
        }

        // Check availability
        const available = await adapter.isAvailable();
        if (!available) {
            return {
                id: this.generateId(),
                modelId: request.modelId,
                capability: request.capability,
                text: '',
                codeChanges: [],
                success: false,
                error: `Model unavailable: ${request.modelId}. Please check API key configuration.`,
            };
        }

        try {
            // Send request
            const response = await adapter.sendRequest(request);

            // Add response time
            response.responseTime = Date.now() - startTime;

            console.log(`[AI Service] Request completed in ${response.responseTime}ms`);

            return response;
        } catch (error) {
            console.error('[AI Service] Request failed:', error);

            return {
                id: this.generateId(),
                modelId: request.modelId,
                capability: request.capability,
                text: '',
                codeChanges: [],
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                responseTime: Date.now() - startTime,
            };
        }
    }

    /**
     * Explain code
     */
    async explainCode(
        code: string,
        context: AIContext,
        modelId?: string
    ): Promise<AIResponseNew> {
        const model = modelId || this.defaultModelId;
        if (!model) {
            throw new Error('No model available');
        }

        return this.sendRequest({
            capability: 'explain' as AICapability,
            prompt: `Explain this code:\n\n\`\`\`${context.language}\n${code}\n\`\`\``,
            context,
            modelId: model,
        });
    }

    /**
     * Generate code
     */
    async generateCode(
        description: string,
        context: AIContext,
        modelId?: string
    ): Promise<AIResponseNew> {
        const model = modelId || this.defaultModelId;
        if (!model) {
            throw new Error('No model available');
        }

        return this.sendRequest({
            capability: 'generate' as AICapability,
            prompt: description,
            context,
            modelId: model,
        });
    }

    /**
     * Refactor code
     */
    async refactorCode(
        code: string,
        instructions: string,
        context: AIContext,
        modelId?: string
    ): Promise<AIResponseNew> {
        const model = modelId || this.defaultModelId;
        if (!model) {
            throw new Error('No model available');
        }

        return this.sendRequest({
            capability: 'refactor' as AICapability,
            prompt: `${instructions}\n\nCode to refactor:\n\`\`\`${context.language}\n${code}\n\`\`\``,
            context,
            modelId: model,
        });
    }

    /**
     * Fix code
     */
    async fixCode(
        code: string,
        errorMessage: string,
        context: AIContext,
        modelId?: string
    ): Promise<AIResponseNew> {
        const model = modelId || this.defaultModelId;
        if (!model) {
            throw new Error('No model available');
        }

        return this.sendRequest({
            capability: 'fix' as AICapability,
            prompt: `Fix this code that produces the error: "${errorMessage}"\n\n\`\`\`${context.language}\n${code}\n\`\`\``,
            context,
            modelId: model,
        });
    }

    /**
     * Document code
     */
    async documentCode(
        code: string,
        context: AIContext,
        modelId?: string
    ): Promise<AIResponseNew> {
        const model = modelId || this.defaultModelId;
        if (!model) {
            throw new Error('No model available');
        }

        return this.sendRequest({
            capability: 'document' as AICapability,
            prompt: `Add JSDoc/comments to this code:\n\n\`\`\`${context.language}\n${code}\n\`\`\``,
            context,
            modelId: model,
        });
    }

    /**
     * Check health of all adapters
     */
    async healthCheck(): Promise<Record<string, boolean>> {
        const health: Record<string, boolean> = {};

        for (const [id, adapter] of this.adapters.entries()) {
            try {
                health[id] = await adapter.isAvailable();
            } catch (error) {
                health[id] = false;
            }
        }

        return health;
    }

    /**
     * Generate unique ID
     */
    private generateId(): string {
        return `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}

/**
 * Singleton instance
 */
let instance: AIService | null = null;

/**
 * Get AI service instance
 */
export function getAIService(): AIService {
    if (!instance) {
        instance = new AIService();
    }
    return instance;
}

/**
 * Reset AI service (for testing)
 */
export function resetAIService(): void {
    instance = null;
}
