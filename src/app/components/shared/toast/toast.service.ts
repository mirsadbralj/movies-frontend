import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  text: string;
  type?: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private messageSource = new BehaviorSubject<ToastMessage | null>(null);
  message$ = this.messageSource.asObservable();

  show(text: string, type: 'success' | 'error' | 'info' = 'info') {
    this.messageSource.next({ text, type });
    setTimeout(() => this.clear(), 3000); // auto-hide nakon 3s
  }

  clear() {
    this.messageSource.next(null);
  }
}