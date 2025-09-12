import { Component, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LookupService } from '../../api/services/LookupService';
import { TimesheetService } from '../../api/services/TimesheetService';
import { ChatGPTService } from '../../api/services/ChatGPTService';
import { AppStateService } from '../../core/app-state.service';
import type { CustomerSummary } from '../../api/models/CustomerSummary';
import type { ProjectSummary } from '../../api/models/ProjectSummary';
import type { ActivitySummary } from '../../api/models/ActivitySummary';
import type { TimesheetCreateRequest } from '../../api/models/TimesheetCreateRequest';
import type { TimesheetUpdateRequest } from '../../api/models/TimesheetUpdateRequest';
import type { Timesheet } from '../../api/models/Timesheet';

// Custom date format for Italian locale (DD/MM/YYYY)
export const ITALIAN_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
  selector: 'app-timesheet-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatSelectModule, MatInputModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatCardModule, MatAutocompleteModule, MatSnackBarModule, MatChipsModule, MatProgressSpinnerModule, MatIconModule, MatTooltipModule],
  templateUrl: './timesheet-form.component.html',
  styleUrls: ['./timesheet-form.component.scss'],
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: ITALIAN_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'it-IT' }
  ]
})
export class TimesheetFormComponent {
  customers: CustomerSummary[] = [];
  filteredCustomers: CustomerSummary[] = [];
  projects: ProjectSummary[] = [];
  activities: ActivitySummary[] = [];
  activityTotalHours: number | null = null;
  activityHoursLoading = false;
  editing = false;
  saving = false;
  editingTimesheet: Timesheet | null = null;
  chatGPTLoading = false;

  form!: FormGroup;

  constructor(private fb: FormBuilder, private snackBar: MatSnackBar, private appState: AppStateService, private chatGPTService: ChatGPTService) {
    this.form = this.fb.group({
      cardCode: ['', Validators.required],
      project: ['', Validators.required],
      activityId: ['', Validators.required],
      date: [new Date(), Validators.required],
      timeNrTot: [0, [Validators.required, Validators.min(0)]],
      descExt: [''],
      descInt: [''],
    });

    // Load customers initially for autocomplete
    LookupService.getApiLookupCustomers().then(list => {
      this.customers = list;
      this.filteredCustomers = list;
    }).catch(() => {
      // Handle error silently
    });

    // When customer changes, load projects and reset project/activity
    this.form.get('cardCode')!.valueChanges.subscribe((value: any) => {
      this.projects = [];
      this.activities = [];
      this.form.patchValue({ project: '', activityId: '' }, { emitEvent: false });
      
      // Handle both string (from autocomplete input) and CustomerSummary object (from selection)
      if (typeof value === 'string') {
        // User is typing, filter customers
        this.filterCustomers(value);
        return;
      } else if (value && value.cardCode) {
        // User selected a customer - load projects
        const cardCode = value.cardCode;
        if (cardCode) {
          LookupService.getApiLookupCustomersProjects(cardCode).then(list => {
            this.projects = list;
          });
        }
      }
    });

    // When project changes, load activities
    this.form.get('project')!.valueChanges.subscribe((projectCode: string) => {
      this.activities = [];
      this.form.patchValue({ activityId: '' }, { emitEvent: false });
      this.activityTotalHours = null;
      if (projectCode) {
        LookupService.getApiLookupProjectsActivities(projectCode).then(list => {
          this.activities = list;
        });
      }
    });

    // When activity changes, fetch total hours for the selected project/activity
    this.form.get('activityId')!.valueChanges.subscribe(async () => {
      await this.fetchActivityTotalHoursByForm();
    });

    // Monitor date changes and fix timezone issues
    this.form.get('date')!.valueChanges.subscribe((value: any) => {
      if (value instanceof Date) {
        // Fix the date to avoid timezone issues
        const correctedDate = this.parseDateWithoutTimezone(this.dateToISOString(value));
        this.form.get('date')!.setValue(correctedDate, { emitEvent: false });
        
        console.log('Date changed and corrected:', {
          original: value,
          isoString: value.toISOString(),
          isoDate: value.toISOString().split('T')[0],
          ourMethod: this.dateToISOString(value),
          corrected: correctedDate,
          correctedISO: correctedDate.toISOString().split('T')[0]
        });
      }
    });


    // Listen for timesheet to duplicate
    effect(() => {
      const timesheetToDuplicate = this.appState.timesheetToDuplicate();
      if (timesheetToDuplicate) {
        this.populateFormWithTimesheet(timesheetToDuplicate);
        // Clear the timesheet to duplicate after populating
        this.appState.setTimesheetToDuplicate(null);
      }
    }, { allowSignalWrites: true });

    // Listen for timesheet to edit
    effect(() => {
      const timesheetToEdit = this.appState.timesheetToEdit();
      if (timesheetToEdit) {
        this.populateFormWithTimesheetForEdit(timesheetToEdit);
        // Clear the timesheet to edit after populating
        this.appState.setTimesheetToEdit(null);
      }
    }, { allowSignalWrites: true });
  }

  onSubmit() {
    if (this.form.valid && !this.saving) {
      const selectedResource = this.appState.selectedResource();
      
      if (!selectedResource) {
        this.snackBar.open('Seleziona una risorsa nell\'header prima di salvare', 'Chiudi', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        return;
      }
      
      this.saving = true;
      
      const formValue = this.form.value;
      
      // Format date to ISO string without timezone conversion
      const dateValue = formValue.date instanceof Date 
        ? this.dateToISOString(formValue.date)
        : formValue.date;
      
      // Get selected customer, project, and activity details
      let selectedCustomer: CustomerSummary | undefined;
      let cardCode: string;
      
      if (typeof formValue.cardCode === 'string') {
        cardCode = formValue.cardCode;
        selectedCustomer = this.customers.find(c => c.cardCode === cardCode);
      } else if (formValue.cardCode && formValue.cardCode.cardCode) {
        selectedCustomer = formValue.cardCode;
        cardCode = selectedCustomer?.cardCode || '';
      } else {
        throw new Error('Cliente non valido');
      }
      
      if (!cardCode) {
        throw new Error('Codice cliente non valido');
      }
      
      const selectedProject = this.projects.find(p => p.code === formValue.project);
      const selectedActivity = this.activities.find(a => a.code === formValue.activityId);

      if (this.editing && this.editingTimesheet) {
        // Update existing timesheet
        const timesheetUpdateRequest: TimesheetUpdateRequest = {
          docEntry: this.editingTimesheet.docEntry || 0,
          date: dateValue,
          resId: selectedResource,
          cardCode: cardCode,
          cardName: selectedCustomer?.cardName || null,
          project: formValue.project,
          projectName: selectedProject?.name || null,
          activity: formValue.activityId,
          activityId: this.formatActivityId(formValue.activityId),
          activityName: selectedActivity?.name || null,
          timeStart: 900,
          timeEnd: this.calculateTimeEnd(formValue.timeNrTot),
          timePa: 0,
          timeNrTot: formValue.timeNrTot,
          descExt: formValue.descExt || null,
          descInt: formValue.descInt || null,
        };
        
        TimesheetService.putApiTimesheet(this.editingTimesheet.docEntry || 0, timesheetUpdateRequest)
          .then((updatedTimesheet) => {
            console.log('Timesheet updated successfully:', updatedTimesheet);
            this.snackBar.open('Timesheet aggiornato con successo!', 'Chiudi', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top'
            });
            this.onReset(); // Reset form after successful update
            this.appState.triggerTimesheetRefresh(); // Trigger weekly summary refresh
          })
          .catch((error) => {
            console.error('Error updating timesheet:', error);
            this.snackBar.open('Errore durante l\'aggiornamento del timesheet', 'Chiudi', {
              duration: 5000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            });
          })
          .finally(() => {
            this.saving = false;
          });
      } else {
        // Create new timesheet
        const timesheetRequest: TimesheetCreateRequest = {
          date: dateValue,
          resId: selectedResource,
          cardCode: cardCode,
          cardName: selectedCustomer?.cardName || null,
          project: formValue.project,
          projectName: selectedProject?.name || null,
          activity: formValue.activityId,
          activityId: this.formatActivityId(formValue.activityId),
          activityName: selectedActivity?.name || null,
          timeStart: 900,
          timeEnd: this.calculateTimeEnd(formValue.timeNrTot),
          timePa: 0,
          timeNrTot: formValue.timeNrTot,
          descExt: formValue.descExt || null,
          descInt: formValue.descInt || null,
        };
        
        TimesheetService.postApiTimesheet(timesheetRequest)
          .then((savedTimesheet) => {
            console.log('Timesheet saved successfully:', savedTimesheet);
            this.snackBar.open('Timesheet salvato con successo!', 'Chiudi', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top'
            });
            this.onReset(); // Reset form after successful save
            this.appState.triggerTimesheetRefresh(); // Trigger weekly summary refresh
          })
          .catch((error) => {
            console.error('Error saving timesheet:', error);
            this.snackBar.open('Errore durante il salvataggio del timesheet', 'Chiudi', {
              duration: 5000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            });
          })
          .finally(() => {
            this.saving = false;
          });
      }
    }
  }
  onDuplicate() {}
  onDelete() {}
  onReset() { 
    this.form.reset({ timeNrTot: 0, date: new Date() }); 
    this.editing = false; 
    this.editingTimesheet = null;
  }

  onChatGPTTransform() {
    const currentText = this.form.get('descExt')?.value || '';
    const apiKey = this.appState.chatGPTApiKey();
    const prompt = this.appState.chatGPTPrompt();

    if (!currentText.trim()) {
      this.snackBar.open('Inserisci prima una descrizione da trasformare', 'Chiudi', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    if (!apiKey) {
      this.snackBar.open('Configura prima la chiave API di ChatGPT nelle impostazioni', 'Chiudi', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.chatGPTLoading = true;

    this.chatGPTService.transformText(currentText, prompt, apiKey).subscribe({
      next: (response) => {
        const transformedText = response.choices[0]?.message?.content || currentText;
        this.form.get('descExt')?.setValue(transformedText);
        this.snackBar.open('Descrizione trasformata con successo!', 'Chiudi', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
        this.chatGPTLoading = false;
      },
      error: (error) => {
        console.error('Error transforming text with ChatGPT:', error);
        this.snackBar.open('Errore durante la trasformazione del testo. Verifica la chiave API.', 'Chiudi', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        this.chatGPTLoading = false;
      }
    });
  }

  filterCustomers(query: string) {
    const q = (query || '').toLowerCase();
    this.filteredCustomers = this.customers.filter(c =>
      (c.cardName ?? '').toLowerCase().includes(q) || (c.cardCode ?? '').toLowerCase().includes(q)
    );
  }

  displayCustomerFn(customer: CustomerSummary | null): string {
    if (!customer) return '';
    return `${customer.cardName || 'N/A'} (${customer.cardCode || 'N/A'})`;
  }

  onCustomerSelected(event: any) {
    const customer = event.option.value;
    // The valueChanges subscription will handle loading projects
    // No need to patch the form control here as it's already set by the autocomplete
  }

  // No-op: using reactive control for search

  /**
   * Converts activityId to a 2-character string format (e.g., 1 -> "01")
   */
  private formatActivityId(activityId: string): string {
    const id = parseInt(activityId, 10);
    return id.toString().padStart(2, '0');
  }

  /**
   * Fetch total hours for the currently selected project/activity in the form
   */
  private async fetchActivityTotalHoursByForm(): Promise<void> {
    this.activityTotalHours = null;
    const projectId: string = this.form.get('project')!.value;
    const activityId: string = this.form.get('activityId')!.value;
    if (projectId && activityId) {
      try {
        this.activityHoursLoading = true;
        const normalizedActivityId = this.formatActivityId(activityId);
        const resp = await TimesheetService.getApiTimesheetActivityTimeTot(projectId, normalizedActivityId);
        this.activityTotalHours = resp?.timeTot ?? 0;
      } catch (_error) {
        this.activityTotalHours = null;
      } finally {
        this.activityHoursLoading = false;
      }
    }
  }

  /**
   * Calculates timeEnd based on timeStart (900) + hours * 100
   * Examples: 4h -> 900 + 400 = 1300, 4.5h -> 900 + 450 = 1350
   */
  private calculateTimeEnd(hours: number): number {
    return 900 + (hours * 100);
  }

  /**
   * Populates the form with data from a timesheet to duplicate
   * Loads customers, projects, and activities in cascade
   */
  private async populateFormWithTimesheet(timesheet: Timesheet) {
    try {
      // Ensure customers are loaded before trying to find the selected customer
      if (this.customers.length === 0) {
        await LookupService.getApiLookupCustomers().then(list => {
          this.customers = list;
          this.filteredCustomers = list;
        });
      }
      
      // Set customer in autocomplete field
      const selectedCustomer = this.customers.find(c => c.cardCode === timesheet.cardCode);
      console.log('Populating form with timesheet:', {
        timesheet: timesheet,
        selectedCustomer: selectedCustomer,
        customersCount: this.customers.length
      });
      
      // Always patch with the customer object (or null if not found)
      this.form.patchValue({ cardCode: selectedCustomer || null }, { emitEvent: false });

      // Load projects for the selected customer
      if (timesheet.cardCode) {
        try {
          const projects = await LookupService.getApiLookupCustomersProjects(timesheet.cardCode);
          this.projects = projects;
          
          // Load activities for the selected project
          if (timesheet.project) {
            try {
              const activities = await LookupService.getApiLookupProjectsActivities(timesheet.project);
              console.log('Activities loaded:', activities);
              this.activities = activities;
            } catch (error) {
              console.error('Error loading activities:', error);
              this.activities = [];
            }
          }
        } catch (error) {
          console.error('Error loading projects:', error);
          this.projects = [];
          this.activities = [];
        }
      }

      // Now set all form values after loading the data
      const parsedDate = timesheet.date ? this.parseDateWithoutTimezone(timesheet.date) : new Date();
      
      console.log('Duplicating timesheet date:', {
        original: timesheet.date,
        parsed: parsedDate,
        parsedISO: parsedDate.toISOString(),
        parsedDateOnly: parsedDate.toISOString().split('T')[0],
        ourMethod: this.dateToISOString(parsedDate)
      });

      // Determine activity to select: prefer normalized match, then raw; don't force first
      const normalizedDupActivityId = timesheet.activity ? this.formatActivityId(timesheet.activity) : '';
      let selectedActivity = timesheet.activity || '';
      if (this.activities.length > 0) {
        const hasNormalized = normalizedDupActivityId && this.activities.some(a => a.code === normalizedDupActivityId);
        const hasRaw = timesheet.activity && this.activities.some(a => a.code === timesheet.activity);
        if (hasNormalized) {
          selectedActivity = normalizedDupActivityId;
        } else if (hasRaw) {
          selectedActivity = timesheet.activity as string;
        } else {
          selectedActivity = '';
        }
      }

      const formData: any = {
        cardCode: selectedCustomer, // Use the CustomerSummary object, not the string
        project: timesheet.project,
        activityId: selectedActivity,
        date: parsedDate,
        timeNrTot: timesheet.timeNrTot || 0,
        descExt: timesheet.descExt || '',
        descInt: timesheet.descInt || '',
      };

      // Set form values after all data is loaded
      this.form.patchValue(formData, { emitEvent: false });
      
      // Fetch hours for the selected activity (duplication flow)
      await this.fetchActivityTotalHoursByForm();

      this.snackBar.open('Form popolato con i dati del timesheet selezionato', 'Chiudi', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });

    } catch (error) {
      console.error('Error populating form with timesheet:', error);
      this.snackBar.open('Errore durante il popolamento del form', 'Chiudi', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    }
  }

  /**
   * Populates the form with data from a timesheet to edit
   * Similar to populateFormWithTimesheet but sets editing mode
   */
  private async populateFormWithTimesheetForEdit(timesheet: Timesheet) {
    try {
      // Set editing mode
      this.editing = true;
      this.editingTimesheet = timesheet;

      // Ensure customers are loaded before trying to find the selected customer
      if (this.customers.length === 0) {
        await LookupService.getApiLookupCustomers().then(list => {
          this.customers = list;
          this.filteredCustomers = list;
        });
      }
      
      // Set customer in autocomplete field
      const selectedCustomer = this.customers.find(c => c.cardCode === timesheet.cardCode);
      console.log('Populating form for edit with timesheet:', {
        timesheetCardCode: timesheet.cardCode,
        selectedCustomer: selectedCustomer,
        customersCount: this.customers.length
      });
      
      // Always patch with the customer object (or null if not found)
      this.form.patchValue({ cardCode: selectedCustomer || null }, { emitEvent: false });

      // Load projects for the selected customer
      if (timesheet.cardCode) {
        try {
          const projects = await LookupService.getApiLookupCustomersProjects(timesheet.cardCode);
          this.projects = projects;
          
          // Load activities for the selected project
          if (timesheet.project) {
            try {
              const activities = await LookupService.getApiLookupProjectsActivities(timesheet.project);
              this.activities = activities;
            } catch (error) {
              console.error('Error loading activities:', error);
              this.activities = [];
            }
          }
        } catch (error) {
          console.error('Error loading projects:', error);
          this.projects = [];
          this.activities = [];
        }
      }

      // Now set all form values after loading the data
      const parsedDate = timesheet.date ? this.parseDateWithoutTimezone(timesheet.date) : new Date();
      
      console.log('Editing timesheet date:', {
        original: timesheet.date,
        parsed: parsedDate,
        parsedISO: parsedDate.toISOString(),
        parsedDateOnly: parsedDate.toISOString().split('T')[0],
        ourMethod: this.dateToISOString(parsedDate)
      });

      // Determine activity to select: prefer normalized match, then raw; don't force first
      const normalizedEditActivityId = timesheet.activity ? this.formatActivityId(timesheet.activity) : '';
      let selectedEditActivityId = timesheet.activity || '';
      if (this.activities.length > 0) {
        const hasNormalized = normalizedEditActivityId && this.activities.some(a => a.code === normalizedEditActivityId);
        const hasRaw = timesheet.activity && this.activities.some(a => a.code === timesheet.activity);
        if (hasNormalized) {
          selectedEditActivityId = normalizedEditActivityId;
        } else if (hasRaw) {
          selectedEditActivityId = timesheet.activity as string;
        } else {
          selectedEditActivityId = '';
        }
      }

      const formData: any = {
        cardCode: selectedCustomer, // Use the CustomerSummary object, not the string
        project: timesheet.project,
        activityId: selectedEditActivityId,
        date: parsedDate,
        timeNrTot: timesheet.timeNrTot || 0,
        descExt: timesheet.descExt || '',
        descInt: timesheet.descInt || '',
      };

      // Set form values after all data is loaded
      this.form.patchValue(formData, { emitEvent: false });
      
      // Fetch hours for the selected activity (edit flow)
      await this.fetchActivityTotalHoursByForm();

      this.snackBar.open('Form popolato per la modifica del timesheet', 'Chiudi', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });

    } catch (error) {
      console.error('Error populating form for edit with timesheet:', error);
      this.snackBar.open('Errore durante il popolamento del form per la modifica', 'Chiudi', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    }
  }

  /**
   * Parses a date string without applying timezone conversion
   * This prevents the date from shifting due to timezone differences
   */
  private parseDateWithoutTimezone(dateString: string): Date {
    // Extract just the date part (YYYY-MM-DD) from any ISO format
    let datePart = dateString;
    if (dateString.includes('T')) {
      datePart = dateString.split('T')[0];
    }
    
    // Parse the date components
    const [year, month, day] = datePart.split('-').map(Number);
    
    // Create a date object at noon local time to avoid timezone issues
    // This ensures the date doesn't shift when converted to UTC
    return new Date(year, month - 1, day, 12, 0, 0, 0);
  }

  /**
   * Converts a Date object to ISO date string without timezone conversion
   */
  private dateToISOString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
