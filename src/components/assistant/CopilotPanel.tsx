import React, { useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { useEngineeringStore } from '../../hooks/useEngineeringStore';
import { EpistemicBadge } from '../common/EpistemicBadge';

interface CopilotPanelProps {
  sectionTitle: string;
}

const SUGGESTED_PROMPTS = [
  'Analyze thermal throttling risks at 100% duty',
  'Summarize BOM cost drivers vs target ceiling',
  'Highlight unresolved technical gaps & RFIs',
];

export function CopilotPanel({ sectionTitle }: CopilotPanelProps) {
  const {
    activeProject,
    copilotOpen,
    setCopilotOpen,
    copilotMessages,
    sendCopilotPrompt,
    copilotLoading,
  } = useEngineeringStore();

  const [input, setInput] = useState('');

  if (!copilotOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || copilotLoading) return;
    sendCopilotPrompt(input, sectionTitle);
    setInput('');
  };

  return (
    <aside
      aria-label="Contextual Engineering Copilot"
      className="fixed right-0 top-[52px] bottom-0 w-80 sm:w-96 bg-[#161B21] border-l border-[#2A333D] z-30 flex flex-col no-print"
    >
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-[#2A333D] flex items-center justify-between bg-[#101317]">
        <div className="flex items-center gap-2 min-w-0">
          <Bot className="w-4 h-4 text-[#72d5e2] shrink-0" />
          <div className="min-w-0">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E6EBF0] truncate">
              Contextual Engineering Copilot
            </h2>
            <p className="font-mono text-[10px] text-[#687786] truncate">
              Advisory Assistant · Pre-Decisional
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCopilotOpen(false)}
          aria-label="Close Copilot"
          className="p-1 rounded text-[#9BA8B5] hover:text-[#E6EBF0] hover:bg-[#1C232B]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Active Context Banner */}
      <div className="p-3 border-b border-[#2A333D] bg-[#101317]/60 space-y-1.5">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <span className="text-[#687786] uppercase">Project Context</span>
          <span className="text-[#9acbff] font-semibold">{activeProject.code}</span>
        </div>
        <div className="text-[12px] font-medium text-[#E6EBF0] truncate">{activeProject.name}</div>
        <div className="flex items-center justify-between font-mono text-[10px]">
          <span className="text-[#687786] uppercase">Active Section</span>
          <span className="text-[#72d5e2]">{sectionTitle}</span>
        </div>
      </div>

      {/* Suggested Actions */}
      <div className="px-3 py-2 border-b border-[#2A333D] space-y-1.5">
        <div className="font-mono text-[10px] uppercase tracking-wider text-[#687786]">
          Suggested Context Queries
        </div>
        <div className="flex flex-col gap-1">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendCopilotPrompt(prompt, sectionTitle)}
              className="text-left px-2 py-1.5 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] text-[11px] text-[#E6EBF0] flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3 h-3 text-[#72d5e2] shrink-0" />
              <span className="truncate">{prompt}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Conversation History */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {copilotMessages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2.5 rounded-[4px] border text-[12px] space-y-1.5 ${
              msg.role === 'assistant'
                ? 'bg-[#101317] border-[#2A333D]'
                : 'bg-[#1C232B] border-[#4B8DCA]/40 ml-4'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
              <span className={msg.role === 'assistant' ? 'text-[#72d5e2] font-semibold' : 'text-[#9acbff] font-semibold'}>
                {msg.role === 'assistant' ? 'RE:BUILD ADVISORY' : 'ENGINEER'}
              </span>
              <div className="flex items-center gap-1.5">
                {msg.epistemicStatus && <EpistemicBadge status={msg.epistemicStatus} compact />}
                <span className="text-[#687786]">{msg.timestamp}</span>
              </div>
            </div>
            <p className="text-[#E6EBF0] leading-relaxed">{msg.content}</p>
            {msg.suggestedAction && (
              <div className="p-2 rounded bg-[#161B21] border border-[#2A333D] text-[11px] text-[#34D399]">
                <span className="font-mono text-[10px] uppercase block text-[#687786] mb-0.5">
                  Next Verification Step
                </span>
                {msg.suggestedAction}
              </div>
            )}
          </div>
        ))}

        {copilotLoading && (
          <div className="p-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] font-mono text-[11px] text-[#72d5e2]">
            Synthesizing engineering context for {sectionTitle}...
          </div>
        )}
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-[#2A333D] bg-[#101317] space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${activeProject.code} (${sectionTitle})...`}
            aria-label="Ask engineering copilot"
            className="flex-1 h-8 px-2.5 rounded-[4px] bg-[#161B21] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0] placeholder:text-[#687786]"
          />
          <button
            type="submit"
            disabled={!input.trim() || copilotLoading}
            aria-label="Send copilot message"
            className="h-8 px-2.5 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] disabled:opacity-40 text-[#101317] font-semibold flex items-center justify-center transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="font-mono text-[9px] text-[#687786]">
          AI suggestions are pre-decisional and do not constitute certified PE validation.
        </p>
      </form>
    </aside>
  );
}
