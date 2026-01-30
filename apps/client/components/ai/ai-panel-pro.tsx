/**
 * Professional AI Panel Component
 *
 * Clean, minimal, intentional.
 * VS Code–style AI assistant panel.
 *
 * Author: Kavix28
 * GitHub: https://github.com/Kavix28
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { Loader2, Send, RotateCcw } from 'lucide-react';
import {
    getAIService,
    initializeAIService,
    buildAIContext,
    AICapability,
    AIProvider,
} from '@/lib/ai';
import type { AIResponseNew, AIModel } from '@/lib/ai';
import { useWorkspaceStore } from '@/lib/store/workspace-store';
import { Button } from '@/components/ui/button';
import { SimpleDiffViewer } from './code-diff-viewer';

export function AIPanelPro() {
    /* -------------------- State -------------------- */
    const [capability, setCapability] = useState<AICapability>(AICapability.EXPLAIN);
    const [prompt, setPrompt] = useState('');
    const [selectedModel, setSelectedModel] = useState<string | null>(null);
    const [availableModels, setAvailableModels] = useState<AIModel[]>([]);
    const [response, setResponse] = useState<AIResponseNew | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isOllamaRunning, setIsOllamaRunning] = useState(true);

    /* -------------------- Workspace -------------------- */
    const { files, activeFileId } = useWorkspaceStore();
    const aiService = getAIService();

    /* -------------------- Load Models -------------------- */
    useEffect(() => {
        const loadModels = async () => {
            await initializeAIService();

            const models = aiService.getAvailableModels();

            if (models.length === 0) {
                const fallbackModels: AIModel[] = [
                    {
                        id: 'llama3',
                        name: 'LLaMA 3 (Ollama)',
                        provider: AIProvider.LOCAL,
                        description: 'Local LLaMA 3 model',
                        capabilities: Object.values(AICapability),
                        contextWindow: 4096,
                        requiresApiKey: false,
                        isLocal: true,
                        isAvailable: true,
                    },
                    {
                        id: 'phi',
                        name: 'Phi (Ollama)',
                        provider: AIProvider.LOCAL,
                        description: 'Local Phi model',
                        capabilities: Object.values(AICapability),
                        contextWindow: 2048,
                        requiresApiKey: false,
                        isLocal: true,
                        isAvailable: true,
                    },
                ];

                setAvailableModels(fallbackModels);
                setSelectedModel('llama3');
            } else {
                setAvailableModels(models);
                const preferred = models.find((m) =>
                    m.id.toLowerCase().includes('llama3'),
                );
                setSelectedModel(preferred?.id ?? models[0].id);
            }
        };

        loadModels();
    }, [aiService]);

    /* -------------------- Ollama Health -------------------- */
    useEffect(() => {
        if (!selectedModel) return;

        const model = availableModels.find((m) => m.id === selectedModel);
        if (!model || model.provider !== AIProvider.LOCAL) {
            setIsOllamaRunning(true);
            return;
        }

        const checkOllama = async () => {
            try {
                const baseURL =
                    process.env.NEXT_PUBLIC_OLLAMA_URL ?? 'http://localhost:11434';
                const res = await fetch(`${baseURL}/api/tags`);
                setIsOllamaRunning(res.ok);
            } catch {
                setIsOllamaRunning(false);
            }
        };

        checkOllama();
    }, [selectedModel, availableModels]);

    /* -------------------- Send Request -------------------- */
    const handleSend = useCallback(async () => {
        if (!prompt.trim() || !selectedModel || loading || !isOllamaRunning) return;

        setLoading(true);
        setError(null);
        setResponse(null);

        try {
            const context = buildAIContext({
                workspaceId: 'workspace-1',
                files,
                activeFileId,
                editor: null,
            });

            const result = await aiService.sendRequest({
                capability,
                prompt,
                context,
                modelId: selectedModel,
            });

            if (result.success) {
                setResponse(result);
            } else {
                setError(result.error ?? 'Request failed');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, [
        prompt,
        selectedModel,
        loading,
        isOllamaRunning,
        capability,
        files,
        activeFileId,
        aiService,
    ]);

    const handleClear = () => {
        setPrompt('');
        setResponse(null);
        setError(null);
    };

    /* -------------------- UI -------------------- */
    return (
        <div className="flex h-full flex-col bg-[#1e1e1e]">
            {/* Header */}
            <div className="border-b border-[#3e3e3e] px-4 py-2 text-sm font-semibold text-gray-200">
                AI Assistant
            </div>

            {/* Controls */}
            <div className="border-b border-[#2d2d2d] px-4 py-3 space-y-3">
                <select
                    value={capability}
                    onChange={(e) => setCapability(e.target.value as AICapability)}
                    className="w-full bg-[#2d2d2d] text-gray-200 text-sm border border-[#3e3e3e] rounded px-2 py-1"
                >
                    {Object.values(AICapability).map((cap) => (
                        <option key={cap} value={cap}>
                            {cap}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedModel ?? ''}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full bg-[#2d2d2d] text-gray-200 text-sm border border-[#3e3e3e] rounded px-2 py-1"
                >
                    {availableModels.map((m) => (
                        <option key={m.id} value={m.id}>
                            {m.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Prompt */}
            <div className="border-b border-[#2d2d2d] p-4">
                <textarea
                    rows={4}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full bg-[#2d2d2d] text-gray-200 text-sm border border-[#3e3e3e] rounded px-3 py-2"
                />

                <div className="flex justify-end gap-2 mt-2">
                    <Button size="sm" variant="ghost" onClick={handleClear}>
                        <RotateCcw className="h-3 w-3 mr-1" />
                        Clear
                    </Button>

                    <Button size="sm" onClick={handleSend} disabled={loading}>
                        {loading ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                            <Send className="h-3 w-3 mr-1" />
                        )}
                        Send
                    </Button>
                </div>

                {!isOllamaRunning && (
                    <p className="mt-2 text-xs text-blue-300">
                        Ollama is not running. Start it using <code>ollama serve</code>.
                    </p>
                )}
            </div>

            {/* Response */}
            <div className="flex-1 overflow-auto p-4 space-y-4">
                {error && <div className="text-red-400">{error}</div>}

                {response?.text && (
                    <pre className="whitespace-pre-wrap text-gray-200">
                        {response.text}
                    </pre>
                )}

                {response?.codeChanges?.map((change, idx) => (
                    <SimpleDiffViewer key={idx} change={change} />
                ))}
            </div>
        </div>
    );
}
