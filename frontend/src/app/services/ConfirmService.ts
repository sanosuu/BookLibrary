import { Service } from '@angular/core';

@Service()
export class ConfirmService {
  message = '';
  visible = false;
  onUpdate: (() => void) | null = null;
  private resolver: ((result: boolean) => void) | null = null;

  ask(message: string): Promise<boolean> {
    this.message = message;
    this.visible = true;
    this.onUpdate?.();

    return new Promise<boolean>((resolve) => {
      this.resolver = resolve;
    });
  }

  confirm(): void {
    this.visible = false;
    this.onUpdate?.();
    this.resolver?.(true);
    this.resolver = null;
  }

  cancel(): void {
    this.visible = false;
    this.onUpdate?.();
    this.resolver?.(false);
    this.resolver = null;
  }
}