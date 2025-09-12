import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import type { Timesheet } from '../api/models/Timesheet';

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  private readonly SELECTED_RESOURCE_KEY = 'timesheet-selected-resource';
  private readonly CHATGPT_API_KEY_KEY = 'timesheet-chatgpt-api-key';
  private readonly CHATGPT_PROMPT_KEY = 'timesheet-chatgpt-prompt';
  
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

  // Signal for ChatGPT settings
  private _chatGPTApiKey = signal<string | null>(this.loadChatGPTApiKey());
  private _chatGPTPrompt = signal<string>(this.loadChatGPTPrompt());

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

  get chatGPTApiKey() {
    return this._chatGPTApiKey.asReadonly();
  }

  get chatGPTPrompt() {
    return this._chatGPTPrompt.asReadonly();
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

  // Set ChatGPT API key
  setChatGPTApiKey(apiKey: string | null) {
    this._chatGPTApiKey.set(apiKey);
    this.saveChatGPTApiKeyToStorage(apiKey);
  }

  // Set ChatGPT prompt
  setChatGPTPrompt(prompt: string) {
    this._chatGPTPrompt.set(prompt);
    this.saveChatGPTPromptToStorage(prompt);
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

  private loadChatGPTApiKey(): string | null {
    try {
      if (environment?.chatgpt?.apiKey) {
        return environment.chatgpt.apiKey;
      }
      return localStorage.getItem(this.CHATGPT_API_KEY_KEY);
    } catch (error) {
      console.warn('Error loading ChatGPT API key from localStorage:', error);
      return null;
    }
  }

  private saveChatGPTApiKeyToStorage(apiKey: string | null): void {
    try {
      if (apiKey) {
        localStorage.setItem(this.CHATGPT_API_KEY_KEY, apiKey);
      } else {
        localStorage.removeItem(this.CHATGPT_API_KEY_KEY);
      }
    } catch (error) {
      console.warn('Error saving ChatGPT API key to localStorage:', error);
    }
  }

  private loadChatGPTPrompt(): string {
    try {
      if (environment?.chatgpt?.prompt) {
        return environment.chatgpt.prompt;
      }
      const savedPrompt = localStorage.getItem(this.CHATGPT_PROMPT_KEY);
      return savedPrompt || 'Modificami la descrizione dell\'attività in modo tale da dettagliare o enfatizzare il lavoro svolto al fine di incoraggiare il cliente al pagamento della fattura dell\'attività T&M rendicontata';
    } catch (error) {
      console.warn('Error loading ChatGPT prompt from localStorage:', error);
      return 'Modificami la descrizione dell\'attività in modo tale da dettagliare o enfatizzare il lavoro svolto al fine di incoraggiare il cliente al pagamento della fattura dell\'attività T&M rendicontata';
    }
  }

  private saveChatGPTPromptToStorage(prompt: string): void {
    try {
      localStorage.setItem(this.CHATGPT_PROMPT_KEY, prompt);
    } catch (error) {
      console.warn('Error saving ChatGPT prompt to localStorage:', error);
    }
  }
}
