/**
 * AI Service Initialization
 * 
 * Initialize AI service with available model adapters.
 * Automatically registers models based on environment configuration.
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

import { getAIService } from './ai-service';
import { createOpenAIAdapter } from './adapters/openai-adapter';
import { createAnthropicAdapter } from './adapters/anthropic-adapter';
import { createOllamaAdapter, getAvailableOllamaModels } from './adapters/ollama-adapter';

/**
 * Initialize AI service
 * 
 * Registers all available AI model adapters based on environment configuration.
 * Call this once on application startup.
 */
export async function initializeAIService(): Promise<void> {
    const aiService = getAIService();

    console.log('[AI] Initializing AI service...');

    // OpenAI models
    initializeOpenAI(aiService);

    // Anthropic models
    initializeAnthropic(aiService);

    // Ollama models (local)
    await initializeOllama(aiService);

    const models = aiService.getAvailableModels();
    console.log(`[AI] Initialized with ${models.length} available model(s)`);

    if (models.length === 0) {
        console.warn('[AI] No AI models available. Set API keys in environment variables:');
        console.warn('[AI]   - NEXT_PUBLIC_OPENAI_API_KEY=sk-...');
        console.warn('[AI]   - NEXT_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...');
        console.warn('[AI] Or run Ollama locally at http://localhost:11434');
    } else {
        console.log('[AI] Available models:');
        models.forEach(m => {
            console.log(`[AI]   - ${m.name} (${m.provider}${m.isLocal ? ', local' : ''})`);
        });
    }
}

/**
 * Initialize OpenAI models
 */
function initializeOpenAI(aiService: ReturnType<typeof getAIService>): void {
    try {
        // Primary: GPT-4
        const gpt4 = createOpenAIAdapter('gpt-4');
        if (gpt4) {
            aiService.registerAdapter(gpt4);
        }

        // Alternative: GPT-3.5 Turbo
        const gpt35 = createOpenAIAdapter('gpt-3.5-turbo');
        if (gpt35) {
            aiService.registerAdapter(gpt35);
        }

        // Latest: GPT-4 Turbo
        const gpt4turbo = createOpenAIAdapter('gpt-4-turbo');
        if (gpt4turbo) {
            aiService.registerAdapter(gpt4turbo);
        }
    } catch (error) {
        console.error('[AI] Failed to initialize OpenAI:', error);
    }
}

/**
 * Initialize Anthropic models
 */
function initializeAnthropic(aiService: ReturnType<typeof getAIService>): void {
    try {
        // Primary: Claude 3 Sonnet (balanced)
        const sonnet = createAnthropicAdapter('claude-3-sonnet');
        if (sonnet) {
            aiService.registerAdapter(sonnet);
        }

        // Most powerful: Claude 3 Opus
        const opus = createAnthropicAdapter('claude-3-opus');
        if (opus) {
            aiService.registerAdapter(opus);
        }

        // Fastest: Claude 3 Haiku
        const haiku = createAnthropicAdapter('claude-3-haiku');
        if (haiku) {
            aiService.registerAdapter(haiku);
        }
    } catch (error) {
        console.error('[AI] Failed to initialize Anthropic:', error);
    }
}

/**
 * Initialize Ollama (local models)
 */
async function initializeOllama(aiService: ReturnType<typeof getAIService>): Promise<void> {
    try {
        const baseURL = process.env.NEXT_PUBLIC_OLLAMA_URL || 'http://localhost:11434';

        console.log(`[AI] Checking Ollama at ${baseURL}...`);

        // Get available models from Ollama
        const availableModels = await getAvailableOllamaModels(baseURL);

        if (availableModels.length === 0) {
            console.log('[AI] Ollama not available or no models installed');
            return;
        }

        console.log(`[AI] Ollama found ${availableModels.length} model(s)`);

        // Register models - prioritize llama3 and phi as requested
        const preferredModels = ['llama3', 'phi', 'codellama', 'mistral', 'llama2', 'mixtral'];

        // Also add any otros models found that aren't in preferred
        const allToRegister = [...new Set([...preferredModels, ...availableModels])];

        for (const modelName of allToRegister) {
            // Check if model or any variant is available in Ollama
            const isActuallyAvailable = availableModels.some(m =>
                m.toLowerCase().startsWith(modelName.toLowerCase())
            );

            if (isActuallyAvailable) {
                const adapter = createOllamaAdapter(modelName);
                if (adapter) {
                    aiService.registerAdapter(adapter);
                }
            }
        }

        // Set llama3 as default if available
        const models = aiService.getAvailableModels();
        const llama3 = models.find(m => m.id.toLowerCase().startsWith('llama3'));
        if (llama3) {
            aiService.setDefaultModel(llama3.id);
            console.log(`[AI] Set default model to: ${llama3.name}`);
        }
    } catch (error) {
        console.error('[AI] Failed to initialize Ollama:', error);
    }
}

/**
 * Get AI service status
 */
export function getAIServiceStatus(): {
    initialized: boolean;
    modelCount: number;
    defaultModel: string | null;
    availableModels: string[];
    providers: string[];
} {
    const aiService = getAIService();
    const models = aiService.getAllModels();
    const defaultModel = aiService.getDefaultModel();

    const providers = Array.from(new Set(models.map(m => m.provider)));

    return {
        initialized: models.length > 0,
        modelCount: models.length,
        defaultModel: defaultModel?.name || null,
        availableModels: models.map(m => m.name),
        providers,
    };
}
