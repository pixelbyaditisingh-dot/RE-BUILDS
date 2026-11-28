import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu, AlertCircle, Loader2 } from 'lucide-react';
import { FileUploadZone } from '../components/documents/FileUploadZone';
import { useEngineeringStore } from '../hooks/useEngineeringStore';
import { apiClient, normalizeAnalyzeResponse } from '../services/apiClient';
import { validateProjectInitForm, type ProjectValidationErrors } from '../utils/validation';
import type {
  AnalyzeProjectRequest,
  CurrencyCode,
  EngineeringDiscipline,
  UploadedDocument,
} from '../types/engineering';

const DISCIPLINES: EngineeringDiscipline[] = [
  'Mechanical Engineering',
  'Electrical Engineering',
  'Electronics',
  'Civil Engineering',
  'Aerospace',
  'Energy',
  'Manufacturing',
];

const CURRENCIES: CurrencyCode[] = ['USD', 'INR', 'EUR', 'GBP'];

export function ProjectInitializationPage() {
  const navigate = useNavigate();
  const { addProject } = useEngineeringStore();

  const [projectName, setProjectName] = useState('');
  const [discipline, setDiscipline] = useState<EngineeringDiscipline>('Mechanical Engineering');
  const [engineeringBrief, setEngineeringBrief] = useState('');
  const [objective, setObjective] = useState('');
  const [existingSystemDescription, setExistingSystemDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [operatingEnvironment, setOperatingEnvironment] = useState('');
  const [performanceConstraints, setPerformanceConstraints] = useState('');
  const [materialConstraints, setMaterialConstraints] = useState('');
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);

  const [errors, setErrors] = useState<ProjectValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const validationErrors = validateProjectInitForm({
      projectName,
      discipline,
      engineeringBrief,
      objective,
      existingSystemDescription,
      budget,
      currency,
      operatingEnvironment,
      performanceConstraints,
      materialConstraints,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const requestPayload: AnalyzeProjectRequest = {
        project_name: projectName.trim(),
        engineering_brief: engineeringBrief.trim(),
        domain: discipline,
        objective: objective.trim(),
        existing_system_description: existingSystemDescription.trim(),
        constraints: {
          budget: Number(budget),
          currency,
          operating_environment: operatingEnvironment.trim(),
          performance_constraints: performanceConstraints.trim(),
          material_constraints: materialConstraints.trim(),
        },
        documents: documents.map((d) => ({
          name: d.name,
          type: d.type,
          size_bytes: d.sizeBytes,
          content_preview: d.excerpt,
        })),
      };

      const response = await apiClient.analyzeProject(requestPayload, documents);
      const normalized = normalizeAnalyzeResponse(requestPayload, response, documents);

      addProject(normalized);
      navigate(`/analysis/${normalized.id}`);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to run project analysis.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadPumpPreset = () => {
    setProjectName('Industrial Pump Redesign');
    setDiscipline('Mechanical Engineering');
    setEngineeringBrief(
      'Develop an improved industrial centrifugal slurry pump rated at 45 m3/hr and 28 m head with improved cavitation margin and reduced mechanical seal wear.'
    );
    setObjective('Increase hydraulic efficiency by 12% while keeping unit BOM cost below 50,000 INR.');
    setExistingSystemDescription(
      'Single-stage grey cast iron centrifugal pump experiencing volute erosion after 1,800 hours.'
    );
    setBudget('50000');
    setCurrency('INR');
    setOperatingEnvironment('Industrial Mineral Processing Plant');
    setPerformanceConstraints('45 m3/hr nominal flow, 1450 RPM, NPSHa >= 3.2m');
    setMaterialConstraints('High-chrome white iron (ASTM A532) or Duplex 2205');
    setErrors({});
  };

  return (
    <div className="p-4 max-w-5xl w-full mx-auto space-y-4">
      <div className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="font-mono text-[11px] text-[#9BA8B5] hover:text-[#E6EBF0] flex items-center gap-1 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Project Registry</span>
          </button>
          <h1 className="text-[18px] font-semibold text-[#E6EBF0]">
            Project Initialization &amp; Brief Ingestion
          </h1>
          <p className="text-[12px] text-[#9BA8B5]">
            Define engineering constraints and attach supporting specifications (.PDF / .TXT) before triggering analysis.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadPumpPreset}
          className="h-8 px-3 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] font-mono text-[11px] text-[#72d5e2] shrink-0"
        >
          Fill Example Brief (Industrial Pump)
        </button>
      </div>

      {apiError && (
        <div
          role="alert"
          className="rounded-[4px] border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 flex items-start gap-2 text-[12px] text-[#F87171]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Core Definition */}
        <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9acbff] border-b border-[#2A333D] pb-2">
            1. Program Identity &amp; Engineering Brief
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="project-name" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Project Name <span className="text-[#F87171]">*</span>
              </label>
              <input
                id="project-name"
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g., Industrial Pump Redesign"
                className="w-full h-8 px-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0]"
              />
              {errors.projectName && (
                <p className="text-[11px] text-[#F87171] mt-1">{errors.projectName}</p>
              )}
            </div>

            <div>
              <label htmlFor="discipline" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Engineering Discipline <span className="text-[#F87171]">*</span>
              </label>
              <select
                id="discipline"
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value as EngineeringDiscipline)}
                className="w-full h-8 px-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0]"
              >
                {DISCIPLINES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="engineering-brief" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
              Engineering Brief <span className="text-[#F87171]">*</span>
            </label>
            <textarea
              id="engineering-brief"
              rows={3}
              value={engineeringBrief}
              onChange={(e) => setEngineeringBrief(e.target.value)}
              placeholder="Describe the engineering system, target duty cycle, and primary problem statement..."
              className="w-full p-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0]"
            />
            {errors.engineeringBrief && (
              <p className="text-[11px] text-[#F87171] mt-1">{errors.engineeringBrief}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="project-objective" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Project Objective <span className="text-[#F87171]">*</span>
              </label>
              <textarea
                id="project-objective"
                rows={2}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Primary measurable engineering outcome..."
                className="w-full p-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0]"
              />
              {errors.objective && (
                <p className="text-[11px] text-[#F87171] mt-1">{errors.objective}</p>
              )}
            </div>

            <div>
              <label htmlFor="existing-system" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Existing System Description
              </label>
              <textarea
                id="existing-system"
                rows={2}
                value={existingSystemDescription}
                onChange={(e) => setExistingSystemDescription(e.target.value)}
                placeholder="Describe baseline hardware, failure modes, or legacy architecture..."
                className="w-full p-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0]"
              />
            </div>
          </div>
        </section>

        {/* Constraints */}
        <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#72d5e2] border-b border-[#2A333D] pb-2">
            2. Cost, Environment &amp; Technical Constraints
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label htmlFor="budget" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Target Unit Budget <span className="text-[#F87171]">*</span>
              </label>
              <input
                id="budget"
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g., 50000"
                className="w-full h-8 px-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none font-mono text-[12px] text-[#E6EBF0]"
              />
              {errors.budget && <p className="text-[11px] text-[#F87171] mt-1">{errors.budget}</p>}
            </div>

            <div>
              <label htmlFor="currency" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Currency
              </label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full h-8 px-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none font-mono text-[12px] text-[#E6EBF0]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="operating-env" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Operating Environment <span className="text-[#F87171]">*</span>
              </label>
              <input
                id="operating-env"
                type="text"
                value={operatingEnvironment}
                onChange={(e) => setOperatingEnvironment(e.target.value)}
                placeholder="e.g., Industrial / Aerospace -40°C to +85°C"
                className="w-full h-8 px-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0]"
              />
              {errors.operatingEnvironment && (
                <p className="text-[11px] text-[#F87171] mt-1">{errors.operatingEnvironment}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="perf-constraints" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Performance Constraints
              </label>
              <input
                id="perf-constraints"
                type="text"
                value={performanceConstraints}
                onChange={(e) => setPerformanceConstraints(e.target.value)}
                placeholder="e.g., 120 Nm cont, <= 1.8 arcmin backlash"
                className="w-full h-8 px-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0]"
              />
            </div>

            <div>
              <label htmlFor="mat-constraints" className="block text-[12px] font-medium text-[#E6EBF0] mb-1">
                Material Constraints
              </label>
              <input
                id="mat-constraints"
                type="text"
                value={materialConstraints}
                onChange={(e) => setMaterialConstraints(e.target.value)}
                placeholder="e.g., Al 7075-T651, ASTM A532 White Iron"
                className="w-full h-8 px-2.5 rounded-[4px] bg-[#101317] border border-[#2A333D] focus:border-[#4B8DCA] focus:outline-none text-[12px] text-[#E6EBF0]"
              />
            </div>
          </div>
        </section>

        {/* Supporting Documents */}
        <section className="bg-[#161B21] border border-[#2A333D] rounded-[4px] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#2A333D] pb-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#34D399]">
              3. Supporting Technical Documents (.PDF / .TXT)
            </h2>
            <span className="font-mono text-[10px] text-[#9BA8B5]">
              {documents.length} file(s) staged
            </span>
          </div>

          <FileUploadZone
            documents={documents}
            onAddDocuments={(newDocs) => setDocuments((prev) => [...prev, ...newDocs])}
            onRemoveDocument={(docId) =>
              setDocuments((prev) => prev.filter((d) => d.id !== docId))
            }
          />
        </section>

        {/* Submit Footer */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="font-mono text-[11px] text-[#9BA8B5]">
            Analysis synthesizes preliminary architecture &amp; BOM estimates marked for engineering validation.
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="h-9 px-4 rounded-[4px] bg-[#1C232B] hover:bg-[#272a2e] border border-[#2A333D] text-[12px] text-[#E6EBF0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-9 px-5 rounded-[4px] bg-[#4B8DCA] hover:bg-[#5CA0DE] disabled:opacity-60 text-[#101317] font-semibold text-[12px] flex items-center gap-2 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analysing Project...</span>
                </>
              ) : (
                <>
                  <Cpu className="w-4 h-4" />
                  <span>Analyse Project</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
