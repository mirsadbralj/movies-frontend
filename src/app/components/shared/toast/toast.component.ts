import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastMessage, ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.scss']
})
export class ToastComponent {
  message: ToastMessage | null = null;

  constructor(private toastService: ToastService) {
    this.toastService.message$.subscribe((msg: any) => {
      this.message = msg;
    });
  }
}