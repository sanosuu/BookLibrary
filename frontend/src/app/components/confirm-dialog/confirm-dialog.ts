import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { ConfirmService } from '../../services/ConfirmService';

@Component({
  selector: 'app-confirm-dialog',
  standalone: false,
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css',
})
export class ConfirmDialog implements OnInit {
  constructor(public confirmService: ConfirmService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.confirmService.onUpdate = () => this.cdr.detectChanges();
  }
}