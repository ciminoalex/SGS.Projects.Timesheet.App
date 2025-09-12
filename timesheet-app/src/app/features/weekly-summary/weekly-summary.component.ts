import { Component, signal, OnInit, OnDestroy, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { TimesheetService } from '../../api/services/TimesheetService';
import { AppStateService } from '../../core/app-state.service';
import type { Timesheet } from '../../api/models/Timesheet';
import type { TimesheetCreateRequest } from '../../api/models/TimesheetCreateRequest';

interface DaySummary {
  label: string;
  date: string;
  total: number;
  items: Timesheet[];
}

@Component({
  selector: 'app-weekly-summary',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatListModule, MatProgressSpinnerModule, MatButtonModule, MatIconModule, MatTooltipModule, MatDialogModule, MatSnackBarModule, MatExpansionModule],
  templateUrl: './weekly-summary.component.html',
  styleUrls: ['./weekly-summary.component.scss']
})
export class WeeklySummaryComponent implements OnInit, OnDestroy {
  private timesheetService = TimesheetService;
  private appState = inject(AppStateService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  
  weekDays = signal<DaySummary[]>([]);
  
  loading = signal(false);
  error = signal<string | null>(null);
  private loadDataTimeout: any = null;

  constructor() {
    // Single effect that listens to all dependencies to prevent multiple API calls
    effect(() => {
      // Read all signals to establish dependencies
      const selectedResource = this.appState.selectedResource();
      const selectedDate = this.appState.selectedDate();
      const refreshTrigger = this.appState.timesheetRefreshTrigger();
      
      console.log('WeeklySummary effect triggered:', {
        selectedResource,
        selectedDate: selectedDate?.toISOString(),
        refreshTrigger
      });
      
      // Only load data if we have a selected resource
      if (selectedResource) {
        // Clear any pending timeout to debounce rapid changes
        if (this.loadDataTimeout) {
          clearTimeout(this.loadDataTimeout);
        }
        
        // Debounce the API call by 100ms to prevent rapid successive calls
        this.loadDataTimeout = setTimeout(() => {
          this.loadWeeklyData();
        }, 100);
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit() {
    this.loadWeeklyData();
  }

  ngOnDestroy() {
    // Clean up any pending timeout
    if (this.loadDataTimeout) {
      clearTimeout(this.loadDataTimeout);
    }
  }

  private async loadWeeklyData() {
    const selectedResource = this.appState.selectedResource();
    
    if (!selectedResource) {
      this.error.set('Seleziona una risorsa per visualizzare il riepilogo settimanale');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      // Get current week's start and end dates
      const { startDate, endDate, weekDays } = this.getCurrentWeekDates();
      
      console.log('Making API call to fetch timesheets:', {
        selectedResource,
        startDate,
        endDate,
        timestamp: new Date().toISOString()
      });
      
      // Initialize week days
      this.weekDays.set(weekDays);
      
      // Fetch timesheets for the current week
      const timesheets = await this.timesheetService.getApiTimesheetEmployeeDaterange(
        selectedResource,
        startDate,
        endDate
      );

      // Group timesheets by day of week
      this.groupTimesheetsByDay(timesheets);
      
    } catch (error) {
      console.error('Error loading weekly data:', error);
      this.error.set('Errore nel caricamento dei dati settimanali');
    } finally {
      this.loading.set(false);
    }
  }

  private getCurrentWeekDates(): { startDate: string; endDate: string; weekDays: DaySummary[] } {
    const selectedDate = this.appState.selectedDate();
    const referenceDate = selectedDate || new Date();
    const dayOfWeek = referenceDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Calculate Monday of the selected week (assuming Monday is start of week)
    const monday = new Date(referenceDate);
    monday.setDate(referenceDate.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    
    // Calculate Sunday of the selected week
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    // Create week days with dates
    const dayLabels = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
    const weekDays: DaySummary[] = [];
    
    for (let i = 0; i < 7; i++) {
      const currentDay = new Date(monday);
      currentDay.setDate(monday.getDate() + i);
      
      weekDays.push({
        label: dayLabels[i],
        date: currentDay.toLocaleDateString('it-IT', { 
          day: '2-digit', 
          month: '2-digit' 
        }),
        total: 0,
        items: []
      });
    }
    
    return {
      startDate: monday.toISOString().split('T')[0],
      endDate: sunday.toISOString().split('T')[0],
      weekDays: weekDays
    };
  }

  private groupTimesheetsByDay(timesheets: Timesheet[]) {
    const dayMap = new Map<number, Timesheet[]>();
    
    // Initialize map with empty arrays for each day
    for (let i = 1; i <= 7; i++) {
      dayMap.set(i, []);
    }
    
    // Group timesheets by day of week (1 = Monday, 7 = Sunday)
    timesheets.forEach(timesheet => {
      if (timesheet.date) {
        const date = new Date(timesheet.date);
        const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, etc.
        
        // Convert to our format (1 = Monday, 7 = Sunday)
        const ourDayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
        dayMap.get(ourDayOfWeek)?.push(timesheet);
      }
    });
    
    // Update the signal with grouped data
    const updatedDays = this.weekDays().map((day, index) => {
      const dayNumber = index + 1; // 1 = Monday, 7 = Sunday
      const dayTimesheets = dayMap.get(dayNumber) || [];
      const total = dayTimesheets.reduce((sum, ts) => sum + (ts.timeNrTot || 0), 0);
      
      return {
        label: day.label,
        date: day.date,
        total: total,
        items: dayTimesheets
      };
    });
    
    this.weekDays.set(updatedDays);
  }

  refresh() {
    this.loadWeeklyData();
  }

  getHoursTagClass(hours: number): string {
    if (hours == 0) {
      return 'hours-tag-none';
    } else if (hours > 0 && hours < 4) {
      return 'hours-tag-gray';
    } else if (hours >= 4 && hours < 8) {
      return 'hours-tag-orange';
    } else {
      return 'hours-tag-green';
    }
  }

  async deleteTimesheet(timesheet: Timesheet) {
    if (!timesheet.code) {
      this.snackBar.open('Errore: Codice timesheet non trovato', 'Chiudi', { duration: 3000 });
      return;
    }

    const confirmed = confirm(`Sei sicuro di voler eliminare questo timesheet?\n\nProgetto: ${timesheet.projectName || timesheet.project}\nAttività: ${timesheet.activityName || timesheet.activityId}\nOre: ${timesheet.timeNrTot}h`);
    
    if (!confirmed) {
      return;
    }

    try {
      await this.timesheetService.deleteApiTimesheet(timesheet.code);
      this.snackBar.open('Timesheet eliminato con successo', 'Chiudi', { duration: 3000 });
      this.loadWeeklyData(); // Refresh the data
    } catch (error) {
      console.error('Error deleting timesheet:', error);
      this.snackBar.open('Errore durante l\'eliminazione del timesheet', 'Chiudi', { duration: 3000 });
    }
  }

  duplicateTimesheet(timesheet: Timesheet) {
    // Set the timesheet to duplicate in the app state
    this.appState.setTimesheetToDuplicate(timesheet);
    this.snackBar.open('Timesheet selezionato per la duplicazione', 'Chiudi', { duration: 2000 });
  }

  editTimesheet(timesheet: Timesheet) {
    // Set the timesheet to edit in the app state
    this.appState.setTimesheetToEdit(timesheet);
    this.snackBar.open('Timesheet selezionato per la modifica', 'Chiudi', { duration: 2000 });
  }
}
