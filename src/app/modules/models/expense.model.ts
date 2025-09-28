export interface Expense {
  id: number;
  userId: number;
  expenseDate: string; // viene como ISO string desde el backend
  amount: number;
  mileage?: number;
  description?: string;
  imageUrl?: string;
  expenseTypeId: number;
  createdAt: string;
  expenseTypeName: string;
}