/**
 * AI Module Entry Point
 * 
 * Exports all AI-related functionality.
 * 
 * Usage:
 *   import { getAIService, initializeAIService, buildAIContext } from '@/lib/ai';
 * 
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

// Core service
export { getAIService, resetAIService, AIService } from './ai-service';
export type { IAIModelAdapter, AIRequest } from './ai-service';

// Adapters
export { OpenAIAdapter, createOpenAIAdapter } from './adapters/openai-adapter';
export { AnthropicAdapter, createAnthropicAdapter } from './adapters/anthropic-adapter';
export { OllamaAdapter, createOllamaAdapter, getAvailableOllamaModels } from './adapters/ollama-adapter';

// Utilities
export {
    buildAIContext,
    detectPrimaryLanguage,
    getEditorSelection,
    truncateContent,
    buildMinimalContext,
} from './context-builder';

// Initialization
export {
    initializeAIService,
    getAIServiceStatus,
} from './initialize';

// Re-export types from @nexus/types/ai
export type {
    AIModel,
    AIContext,
    AICodeChange,
    AIResponseNew,
} from '@nexus/types/ai';

export { AICapability, AIProvider } from '@nexus/types/ai';

