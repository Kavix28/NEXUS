'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AIMessage, AIDiff } from '@nexus/types/ai';
import { DiffViewer } from './diff-viewer';
import { Bot, User, Send, Sparkles, History, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AIPanelProps {
    onApplyDiff: (code: string) => void;
    activeCode: string;
}

/**
 * Nexus AI Assistant Panel
 * 
 * A professional, docked assistant that handles code-aware conversations 
 * and safe, diff-based code modifications.
 */
export function AIPanel({ onApplyDiff, activeCode }: AIPanelProps) {
    const [messages, setMessages] = useState<AIMessage[]>([
        {
            role: 'assistant',
            content: 'I am Nexus AI. How can I assist with your engineering task today?',
            timestamp: Date.now(),
        },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: AIMessage = {
            role: 'user',
            content: input,
            timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        // TODO: Connect to actual backend/AI service
        // For now, we simulate a response with a "Mock Diff" for demonstration
        setTimeout(() => {
            const response: AIMessage = {
                role: 'assistant',
                content: 'I have analyzed your code. Would you like to apply these optimizations?',
                timestamp: Date.now(),
                // Example: If user asks for "refactor", we provide a mock diff
                diff: input.toLowerCase().includes('refactor') ? {
                    fileId: 'active-file',
                    before: activeCode,
                    after: activeCode + '\n// Optimizations added by Nexus AI\n// Professional, documented code below\n',
                    summary: 'Apply documentation and structural refactoring',
                    riskLevel: 'low'
                } : undefined
            };
            setMessages((prev) => [...prev, response]);
            setIsLoading(false);
        }, 1000);
    };

    return (
        <div className="flex flex-col h-full bg-card">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-border bg-muted/20">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-primary/10">
                        <Sparkles className="size-4 text-primary" />
                    </div>
                    <span className="font-semibold text-sm">Nexus AI</span>
                </div>
                <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="size-8">
                        <History className="size-4 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8" onClick={() => setMessages(messages.slice(0, 1))}>
                        <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                </div>
            </div>

            {/* Messages */}
            <div
                className="flex-1 p-4 overflow-y-auto"
                ref={scrollRef}
            >
                <div className="flex flex-col gap-6">
                    {messages.map((msg, i) => (
                        <div key={i} className={cn("flex flex-col gap-2", msg.role === 'user' ? "items-end" : "items-start")}>
                            <div className="flex items-center gap-2 mb-1">
                                {msg.role === 'assistant' ? (
                                    <>
                                        <Bot className="size-3 text-primary" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">System Engine</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Lead Engineer</span>
                                        <User className="size-3 text-muted-foreground" />
                                    </>
                                )}
                            </div>

                            <div className={cn(
                                "p-3 rounded-lg text-sm max-w-[90%] leading-relaxed",
                                msg.role === 'user'
                                    ? "bg-primary text-primary-foreground rounded-tr-none"
                                    : "bg-muted/50 border border-border rounded-tl-none text-foreground"
                            )}>
                                {msg.content}
                            </div>

                            {msg.diff && (
                                <div className="w-full mt-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <DiffViewer
                                        diff={msg.diff}
                                        onAccept={() => {
                                            onApplyDiff(msg.diff!.after);
                                            setMessages(prev => [...prev, {
                                                role: 'assistant',
                                                content: 'Change successfully applied to the editor.',
                                                timestamp: Date.now()
                                            }]);
                                        }}
                                        onReject={() => {
                                            setMessages(prev => [...prev, {
                                                role: 'assistant',
                                                content: 'Modification proposal rejected by user.',
                                                timestamp: Date.now()
                                            }]);
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-center gap-2 text-muted-foreground text-xs italic">
                            <Sparkles className="size-3 animate-pulse" />
                            Nexus AI is analyzing project context...
                        </div>
                    )}
                </div>
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border bg-muted/10">
                <form
                    className="relative"
                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                >
                    <Input
                        placeholder="Ask AI to refactor, explain, or fix..."
                        className="pr-12 bg-background border-border h-11 focus-visible:ring-primary/30"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                    <Button
                        type="submit"
                        size="icon"
                        className="absolute right-1.5 top-1.5 size-8"
                        disabled={!input.trim() || isLoading}
                    >
                        <Send className="size-4" />
                    </Button>
                </form>
                <div className="mt-2 flex justify-center">
                    <span className="text-[10px] text-muted-foreground">Press Enter to message Nexus AI • Professional IDE Assistant</span>
                </div>
            </div>
        </div>
    );
}
