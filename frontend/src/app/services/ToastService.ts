import { Service } from '@angular/core';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
  actionLabel?: string;
  actionCallback?: () => void;
  duration: number;
}

@Service()
export class ToastService {
  toasts: ToastMessage[] = [];
  onUpdate: (() => void) | null = null;
  private nextId = 1;

  show(
    message: string,
    type: 'success' | 'error' | 'info' = 'info',
    actionLabel?: string,
    actionCallback?: () => void,
    duration = 4000
  ): void {
    const id = this.nextId++;
    const toast: ToastMessage = { id, message, type, actionLabel, actionCallback, duration };
    this.toasts.push(toast);
    this.onUpdate?.();

    setTimeout(() => {
      this.dismiss(id);
    }, duration);
  }

  dismiss(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.onUpdate?.();
  }

  runAction(toast: ToastMessage): void {
    toast.actionCallback?.();
    this.dismiss(toast.id);
  }
}