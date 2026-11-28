import type { CurrencyCode, EngineeringDiscipline } from '../types/engineering';

export interface ProjectInitFormValues {
  projectName: string;
  discipline: EngineeringDiscipline;
  engineeringBrief: string;
  objective: string;
  existingSystemDescription: string;
  budget: string;
  currency: CurrencyCode;
  operatingEnvironment: string;
  performanceConstraints: string;
  materialConstraints: string;
}

export interface ProjectValidationErrors {
  projectName?: string;
  engineeringBrief?: string;
  objective?: string;
  budget?: string;
  operatingEnvironment?: string;
}

export interface FileValidationResult {
  valid: boolean;
  fileType?: 'PDF' | 'TXT';
  error?: string;
}

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export function validateEngineeringFile(file: { name: string; size: number; type?: string }): FileValidationResult {
  const lowerName = file.name.toLowerCase();
  const isPdf = lowerName.endsWith('.pdf') || file.type === 'application/pdf';
  const isTxt = lowerName.endsWith('.txt') || file.type === 'text/plain';

  if (!isPdf && !isTxt) {
    return {
      valid: false,
      error: `Unsupported format "${file.name}". Only PDF and TXT engineering documents are accepted.`,
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: `File "${file.name}" is empty (0 bytes).`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the 25 MB upload limit.`,
    };
  }

  return {
    valid: true,
    fileType: isPdf ? 'PDF' : 'TXT',
  };
}

export function validateProjectInitForm(values: ProjectInitFormValues): ProjectValidationErrors {
  const errors: ProjectValidationErrors = {};

  if (!values.projectName.trim() || values.projectName.trim().length < 3) {
    errors.projectName = 'Project name must be at least 3 characters.';
  }

  if (!values.engineeringBrief.trim() || values.engineeringBrief.trim().length < 20) {
    errors.engineeringBrief = 'Engineering brief must contain at least 20 characters describing system scope.';
  }

  if (!values.objective.trim() || values.objective.trim().length < 10) {
    errors.objective = 'Project objective must be specified (min 10 characters).';
  }

  const parsedBudget = Number(values.budget);
  if (!values.budget.trim() || Number.isNaN(parsedBudget) || parsedBudget <= 0) {
    errors.budget = 'Budget must be a positive numeric value.';
  }

  if (!values.operatingEnvironment.trim()) {
    errors.operatingEnvironment = 'Operating environment is required (e.g., Industrial, Aerospace, Marine).';
  }

  return errors;
}
