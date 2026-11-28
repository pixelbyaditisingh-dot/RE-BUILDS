import React, { useState } from 'react';
import { Server, Save, CheckCircle2 } from 'lucide-react';
import { getApiConfig, updateApiConfig } from '../services/apiClient';

export function SettingsPage() {
  const initial = getApiConfig();
  const [baseUrl, setBaseUrl] = useState(initial.baseUrl);
  const [useMockData, setUseMockData] = useState(initial.useMockData);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateApiConfig({ baseUrl: baseUrl.trim() || 'http://localhost:8000', useMockData });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="p-4 max-w-3xl w-full mx-auto space-y-4">
      <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-1">
        <div className="font-mono text-[10px] text-[#9acbff] uppercase tracking-wider font-semibold">
          SYSTEM CONFIGURATION
        </div>
        <h1 className="text-[18px] font-semibold text-[#E6EBF0]">
          Workspace &amp; Backend Adapter Settings
        </h1>
        <p className="text-[12px] text-[#9BA8B5]">
          Switch between deterministic mock engineering datasets and the FastAPI backend service.
        </p>
      </section>

      <form
        onSubmit={handleSave}
        className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-4"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-[#2A333D]">
          <Server className="w-4 h-4 text-[#72d5e2]" />
          <h2 className="text-[14px] font-semibold text-[#E6EBF0]">
            FastAPI Integration Contract
          </h2>
        </div>

        <div>
          <label htmlFor="api-base-url" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
            API Base URL (`VITE_API_BASE_URL`)
          </label>
          <input
            id="api-base-url"
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="w-full h-9 px-3 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none font-mono text-[12px] text-[#E6EBF0]"
          />
          <p className="font-mono text-[10px] text-[#687786] mt-1">
            Provisional endpoint: POST {baseUrl}/api/v1/projects/analyze
          </p>
        </div>

        <label className="flex items-start gap-3 p-3 rounded-[4px] bg-[#101317] border border-[#2A333D] cursor-pointer">
          <input
            type="checkbox"
            checked={useMockData}
            onChange={(e) => setUseMockData(e.target.checked)}
            className="mt-0.5 accent-[#4B8DCA]"
          />
          <div>
            <div className="text-[13px] font-medium text-[#E6EBF0]">
              Use Local Mock Engineering Dataset (`VITE_USE_MOCK_DATA`)
            </div>
            <div className="text-[11px] text-[#9BA8B5]">
              When enabled, project analysis and dataset queries run deterministically in-browser without requiring a live Python/FastAPI server.
            </div>
          </div>
        </label>

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="font-mono text-[11px] text-[#34D399] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Adapter configuration updated for current session.</span>
            </span>
          ) : (
            <span className="font-mono text-[11px] text-[#687786]">
              Mode: {useMockData ? 'Mock Adapter Active' : 'Live FastAPI REST'}
            </span>
          )}

          <button
            type="submit"
            className="h-9 px-4 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] text-[#101317] font-semibold text-[12px] flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
