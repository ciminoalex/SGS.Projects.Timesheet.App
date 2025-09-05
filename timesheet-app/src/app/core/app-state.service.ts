import { Injectable, signal } from '@angular/core';
import type { Timesheet } from '../api/models/Timesheet';

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  private readonly SELECTED_RESOURCE_KEY = 'timesheet-selected-resource';
  
  // Signal for selected resource
  private _selectedResource = signal<string | null>(this.loadSelectedResourceFromStorage());
  
  // Signal for selected date
  private _selectedDate = signal<Date | null>(new Date());

  // Signal for timesheet refresh trigger
  private _timesheetRefreshTrigger = signal<number>(0);

  // Signal for timesheet to duplicate
  private _timesheetToDuplicate = signal<Timesheet | null>(null);

  // Signal for timesheet to edit
  private _timesheetToEdit = signal<Timesheet | null>(null);

  // Getters
  get selectedResource() {
    return this._selectedResource.asReadonly();
  }

  get selectedDate() {
    return this._selectedDate.asReadonly();
  }

  get timesheetRefreshTrigger() {
    return this._timesheetRefreshTrigger.asReadonly();
  }

  get timesheetToDuplicate() {
    return this._timesheetToDuplicate.asReadonly();
  }

  get timesheetToEdit() {
    return this._timesheetToEdit.asReadonly();
  }

  // Setters
  setSelectedResource(resourceId: string | null) {
    this._selectedResource.set(resourceId);
    this.saveSelectedResourceToStorage(resourceId);
  }

  setSelectedDate(date: Date | null) {
    this._selectedDate.set(date);
  }

  // Trigger timesheet refresh
  triggerTimesheetRefresh() {
    this._timesheetRefreshTrigger.update(value => value + 1);
  }

  // Set timesheet to duplicate
  setTimesheetToDuplicate(timesheet: Timesheet | null) {
    this._timesheetToDuplicate.set(timesheet);
  }

  // Set timesheet to edit
  setTimesheetToEdit(timesheet: Timesheet | null) {
    this._timesheetToEdit.set(timesheet);
  }

  // Private methods for localStorage persistence
  private loadSelectedResourceFromStorage(): string | null {
    try {
      const savedResource = localStorage.getItem(this.SELECTED_RESOURCE_KEY);
      return savedResource;
    } catch (error) {
      console.warn('Error loading selected resource from localStorage:', error);
      return null;
    }
  }

  private saveSelectedResourceToStorage(resourceId: string | null): void {
    try {
      if (resourceId) {
        localStorage.setItem(this.SELECTED_RESOURCE_KEY, resourceId);
      } else {
        localStorage.removeItem(this.SELECTED_RESOURCE_KEY);
      }
    } catch (error) {
      console.warn('Error saving selected resource to localStorage:', error);
    }
  }
}
