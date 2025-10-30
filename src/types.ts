export interface NonNegotiable {
  id: string;
  label: string;
  amount?: number;
}

export interface Priority {
  id: string;
  name: string;
  percentage: number;
  color: string;
}

export interface Transaction {
  date: string;
  description: string;
  amount: number;
  category?: string;
  vendor?: string;
  isNonNegotiable?: boolean;
}

export interface CategoryTotal {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface AlignmentData {
  score: number;
  ideal: CategoryTotal[];
  actual: CategoryTotal[];
  misalignments: {
    category: string;
    difference: number;
  }[];
}

export type Step = 1 | 2 | 3 | 4 | 5 | 6;
