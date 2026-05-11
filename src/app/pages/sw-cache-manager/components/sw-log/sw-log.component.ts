import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SwLogService } from '../../../../services/sw-log.service';

@Component({
  selector: 'app-sw-log',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sw-log.component.html',
  styleUrls: ['./sw-log.component.css'],
})
export class SwLogComponent {
  private readonly swLogService = inject(SwLogService);
  readonly logs = this.swLogService.logs;

  clearLogs(): void {
    this.swLogService.clearLogs();
  }
}
