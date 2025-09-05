import { Component } from '@angular/core';
import { TopBarComponent } from './features/top-bar/top-bar.component';
import { TimesheetFormComponent } from './features/timesheet-form/timesheet-form.component';
import { WeeklySummaryComponent } from './features/weekly-summary/weekly-summary.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TopBarComponent, TimesheetFormComponent, WeeklySummaryComponent],
  templateUrl: './app.shell.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'timesheet-app';
}
