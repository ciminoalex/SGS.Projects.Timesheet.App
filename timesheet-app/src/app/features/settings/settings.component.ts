import { Component } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AppStateService } from '../../core/app-state.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule, MatSnackBarModule],
  template: `
    <mat-card class="settings-card">
      <mat-card-header>
        <mat-card-title>Impostazioni ChatGPT</mat-card-title>
      </mat-card-header>
      
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="settings-form">
          <mat-form-field appearance="outline">
            <mat-label>Chiave API OpenAI</mat-label>
            <input matInput 
                   type="password" 
                   formControlName="apiKey" 
                   placeholder="sk-...">
            <mat-hint>Inserisci la tua chiave API OpenAI per utilizzare ChatGPT</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Prompt personalizzato</mat-label>
            <textarea matInput 
                      rows="3" 
                      formControlName="prompt" 
                      placeholder="Modificami la descrizione dell'attività...">
            </textarea>
            <mat-hint>Prompt utilizzato per trasformare le descrizioni delle attività</mat-hint>
          </mat-form-field>
        </form>
      </mat-card-content>
      
      <mat-card-actions class="actions">
        <button mat-flat-button color="primary" type="submit" (click)="onSubmit()">
          Salva Impostazioni
        </button>
        <button mat-button type="button" (click)="onReset()">
          Reset
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .settings-card {
      max-width: 600px;
      margin: 20px auto;
    }
    
    .settings-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    
    .actions {
      justify-content: flex-end;
      gap: 8px;
    }
  `]
})
export class SettingsComponent {
  form!: FormGroup;

  constructor(
    private fb: FormBuilder, 
    private snackBar: MatSnackBar, 
    private appState: AppStateService
  ) {
    this.form = this.fb.group({
      apiKey: [environment.chatgpt.apiKey || this.appState.chatGPTApiKey() || '', Validators.required],
      prompt: [environment.chatgpt.prompt || this.appState.chatGPTPrompt(), Validators.required]
    });
  }

  onSubmit() {
    if (this.form.valid) {
      if (environment.chatgpt.apiKey) {
        this.snackBar.open('La chiave API è fissata da configurazione e non è modificabile.', 'Chiudi', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
      }
      if (environment.chatgpt.prompt) {
        this.snackBar.open('Il prompt è fissato da configurazione e non è modificabile.', 'Chiudi', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
      }

      // Save only when not fixed by env
      const { apiKey, prompt } = this.form.value;
      if (!environment.chatgpt.apiKey) {
        this.appState.setChatGPTApiKey(apiKey);
      }
      if (!environment.chatgpt.prompt) {
        this.appState.setChatGPTPrompt(prompt);
      }
      
      this.snackBar.open('Impostazioni salvate con successo!', 'Chiudi', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
    }
  }

  onReset() {
    this.form.patchValue({
      apiKey: '',
      prompt: 'Modificami la descrizione dell\'attività in modo tale da dettagliare o enfatizzare il lavoro svolto al fine di incoraggiare il cliente al pagamento della fattura dell\'attività T&M rendicontata'
    });
  }
}
