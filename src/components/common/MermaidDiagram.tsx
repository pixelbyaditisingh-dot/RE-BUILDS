import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';

interface MermaidDiagramProps {
  definition: string;
  caption?: string;
}

let mermaidInitialized = false;

export function MermaidDiagram({ definition, caption }: MermaidDiagramProps) {
  const reactId = useId().replace(/:/g, '');
  const [svgHtml, setSvgHtml] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!mermaidInitialized) {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'dark',
        securityLevel: 'loose',
        themeVariables: {
          background: '#101317',
          primaryColor: '#1C232B',
          primaryTextColor: '#E6EBF0',
          primaryBorderColor: '#4B8DCA',
          lineColor: '#52B8C5',
          secondaryColor: '#161B21',
          tertiaryColor: '#2A333D',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '12px',
        },
      });
      mermaidInitialized = true;
    }

    async function render() {
      try {
        const { svg } = await mermaid.render(`mermaid_${reactId}_${Date.now()}`, definition);
        if (!cancelled) {
          setSvgHtml(svg);
          setRenderError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setRenderError(err instanceof Error ? err.message : 'Unable to render schematic diagram');
        }
      }
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [definition, reactId]);

  return (
    <div className="bg-[#101317] border border-[#2A333D] rounded p-3 flex flex-col gap-2">
      {renderError ? (
        <pre className="text-[11px] font-mono text-[#9BA8B5] overflow-x-auto p-2">{definition}</pre>
      ) : (
        <div
          className="w-full overflow-x-auto flex items-center justify-center min-h-[130px]"
          dangerouslySetInnerHTML={{ __html: svgHtml }}
        />
      )}
      <div className="flex items-center justify-between border-t border-[#2A333D] pt-1.5 text-[10px] font-mono text-[#687786]">
        <span>{caption || 'Logical Block Schematic — Preliminary Topology (Not a Validated CAD Model)'}</span>
        <span className="text-[#9BA8B5]">MERMAID FLOW SCHEMATIC</span>
      </div>
    </div>
  );
}
