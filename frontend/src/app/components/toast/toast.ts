import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { ToastService, ToastMessage } from '../../services/ToastService';

@Component({
  selector: 'app-toast',
  standalone: false,
  templateUrl: './toast.html',
  styleUrl: './toast.css',
})
export class Toast implements OnInit {
  constructor(public toastService: ToastService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.toastService.onUpdate = () => this.cdr.detectChanges();
  }
}