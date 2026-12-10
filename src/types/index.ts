export interface Employee {
  _id: string;
  machineId: string;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}