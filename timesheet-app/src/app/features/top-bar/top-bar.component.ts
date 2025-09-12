import { Component, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { LookupService } from '../../api/services/LookupService';
import { AppStateService } from '../../core/app-state.service';
import { WeekNavigationComponent } from '../../shared/week-navigation/week-navigation.component';
import { SettingsComponent } from '../settings/settings.component';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatFormFieldModule, MatSelectModule, WeekNavigationComponent, MatButtonModule, MatIconModule, MatTooltipModule, MatDialogModule],
  templateUrl: './top-bar.component.html',
  styleUrls: ['./top-bar.component.scss']
})
export class TopBarComponent {
  resources = signal<{ code: string; name: string }[]>([]);
  selectedResource: string | null = null;
  selectedDate: Date | null = new Date(); // Default to current date

  constructor(private appState: AppStateService, private dialog: MatDialog) {
    // Initialize selected resource from app state (which loads from localStorage)
    this.selectedResource = this.appState.selectedResource();
    
    // Initialize selected date from app state
    this.selectedDate = this.appState.selectedDate();
    
    // Load resources from API
    LookupService.getApiLookupResources()
      .then(list => {
        // Assuming API returns {code,name}
        this.resources.set(list.map(r => ({ code: (r as any).code, name: (r as any).name })));
      })
      .catch(() => {
        this.resources.set([]);
      });
  }

  onDateChange(date: Date | null) {
    this.selectedDate = date;
    this.appState.setSelectedDate(date);
    console.log('Selected date:', date);
    
    if (date) {
      // Calculate week start (Monday) and end (Sunday)
      const weekStart = this.getWeekStart(date);
      const weekEnd = this.getWeekEnd(date);
      
      console.log('Week range:', {
        start: weekStart.toLocaleDateString('it-IT'),
        end: weekEnd.toLocaleDateString('it-IT')
      });
      
      // TODO: Emit event or update service with week range
      // This could be used to filter timesheet data by week
    }
  }

  onResourceChange(resourceId: string | null) {
    this.selectedResource = resourceId;
    this.appState.setSelectedResource(resourceId);
    console.log('Selected resource:', resourceId);
  }

  private getWeekStart(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(d.setDate(diff));
  }

  private getWeekEnd(date: Date): Date {
    const weekStart = this.getWeekStart(date);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    return weekEnd;
  }

  openSettings() {
    this.dialog.open(SettingsComponent, {
      width: '600px',
      disableClose: false
    });
  }
}
