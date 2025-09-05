import { Component, Input, Output, EventEmitter, OnInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-week-navigation',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  templateUrl: './week-navigation.component.html',
  styleUrls: ['./week-navigation.component.scss']
})
export class WeekNavigationComponent implements OnInit, OnChanges {
  @Input() selectedDate: Date = new Date();
  @Output() dateChange = new EventEmitter<Date>();

  currentWeekStart: Date = new Date();
  currentWeekEnd: Date = new Date();
  displayDate: string = '';

  ngOnInit() {
    this.updateWeekInfo();
  }

  ngOnChanges() {
    this.updateWeekInfo();
  }

  private updateWeekInfo() {
    this.currentWeekStart = this.getWeekStart(this.selectedDate);
    this.currentWeekEnd = this.getWeekEnd(this.selectedDate);
    this.displayDate = this.formatDate(this.currentWeekStart);
  }

  goToPreviousWeek() {
    const newDate = new Date(this.selectedDate);
    newDate.setDate(newDate.getDate() - 7);
    this.selectedDate = newDate;
    this.updateWeekInfo();
    this.dateChange.emit(newDate);
  }

  goToNextWeek() {
    const newDate = new Date(this.selectedDate);
    newDate.setDate(newDate.getDate() + 7);
    this.selectedDate = newDate;
    this.updateWeekInfo();
    this.dateChange.emit(newDate);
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

  private formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}.${month}.${year}`;
  }
}
