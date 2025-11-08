export enum UserRole {
  COORDINATOR = 'Coordinador General',
  COORDINATOR_ASSISTANT = 'Coordinador',
  REPLACEMENT_ASSISTANT = 'Coordinador de reemplazos',
  MAINTENANCE_ASSISTANT = 'Auxiliar de mantenimiento',
  PARTICIPANT = 'Participante',
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface Cart {
  id: string;
  name: string;
  location: string;
}

export enum ShiftStatus {
  ASSIGNED = 'ASSIGNED',
  EMPTY = 'EMPTY',
  NEEDS_REPLACEMENT = 'NEEDS_REPLACEMENT',
  REPLACEMENT_CONFIRMED = 'REPLACEMENT_CONFIRMED',
}

export interface Shift {
  id: string;
  day: string;
  time: string;
  cartId: string;
  userId: string | null;
  originalUserId?: string | null;
  status: ShiftStatus;
}

export interface Availability {
  userId: string;
  day: string;
  time: string;
}

export interface MaintenanceChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface PublicationStock {
  id: string;
  name: string;
  count: number;
}