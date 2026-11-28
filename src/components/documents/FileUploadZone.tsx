import React, { useRef, useState } from 'react';
import { FileText, Trash2, UploadCloud, AlertCircle } from 'lucide-react';
import type { UploadedDocument } from '../../types/engineering';
import { formatFileSize } from '../../utils/formatting';
import { validateEngineeringFile } from '../../utils/validation';
import { EpistemicBadge } from '../common/EpistemicBadge';

interface FileUploadZoneProps {
  documents: UploadedDocument[];
  onAddDocuments: (docs: UploadedDocument[]) => void;
  onRemoveDocument: (docId: string) => void;
}

export function FileUploadZone({
  documents,
  onAddDocuments,
  onRemoveDocument,
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);

    const accepted: UploadedDocument[] = [];
    const errors: string[] = [];

    for (const file of Array.from(fileList)) {
      const check = validateEngineeringFile(file);
      if (!check.valid || !check.fileType) {
        errors.push(check.error || `Invalid file: ${file.name}`);
        continue;
      }

      let excerpt = `Uploaded ${check.fileType} engineering document (${formatFileSize(file.size)}). Pending extraction and parsing.`;
      if (check.fileType === 'TXT') {
        try {
          const text = await file.text();
          if (text.trim()) {
            excerpt = text.trim().slice(0, 320);
          }
        } catch {
          // Keep default pending excerpt
        }
      }

      accepted.push({
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        type: check.fileType,
        sizeBytes: file.size,
        category: 'Engineering Brief',
        epistemicStatus: 'EVIDENCE',
        analysisState: 'Uploaded (Not Analysed)',
        uploadedAt: 'Just now',
        excerpt,
        rawFile: file,
      });
    }

    if (errors.length > 0) {
      setErrorMsg(errors.join(' '));
    }
    if (accepted.length > 0) {
      onAddDocuments(accepted);
    }
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`rounded border border-dashed p-5 text-center transition-colors ${
          dragActive
            ? 'border-[#4B8DCA] bg-[#4B8DCA]/10'
            : 'border-[#2A333D] bg-[#101317] hover:border-[#4B8DCA]/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          multiple
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
          aria-label="Upload PDF or TXT engineering documents"
        />
        <UploadCloud className="w-6 h-6 text-[#4B8DCA] mx-auto mb-2" />
        <p className="text-[13px] font-medium text-[#E6EBF0]">
          Drop technical specifications, BOMs, or test logs (.PDF, .TXT)
        </p>
        <p className="text-[11px] text-[#9BA8B5] mt-0.5 mb-3 font-mono">
          Max 25 MB per file · Uploaded files remain unanalysed until you click Analyse Project
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="h-8 px-3 rounded bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] text-[12px] font-medium text-[#E6EBF0] transition-colors"
        >
          Select PDF / TXT Files
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 flex items-start gap-2 text-[12px] text-[#F87171]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {documents.length > 0 && (
        <div className="bg-[#101317] border border-[#2A333D] rounded divide-y divide-[#2A333D]">
          {documents.map((doc) => (
            <div key={doc.id} className="px-3 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-[#4B8DCA] shrink-0" />
                <div className="min-w-0">
                  <div className="font-mono text-[12px] text-[#E6EBF0] font-medium truncate">
                    {doc.name}
                  </div>
                  <div className="font-mono text-[10px] text-[#9BA8B5] flex items-center gap-2">
                    <span>{doc.type}</span>
                    <span>·</span>
                    <span>{formatFileSize(doc.sizeBytes)}</span>
                    <span>·</span>
                    <span className="text-[#FBBF24]">{doc.analysisState}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <EpistemicBadge status={doc.epistemicStatus} compact />
                <button
                  type="button"
                  onClick={() => onRemoveDocument(doc.id)}
                  aria-label={`Remove ${doc.name}`}
                  className="p-1 rounded text-[#9BA8B5] hover:text-[#F87171] hover:bg-[#1C232B] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
