import { TestBed } from '@angular/core/testing';

import { TimesheetStoreService } from './timesheet-store.service';

describe('TimesheetStoreService', () => {
  let service: TimesheetStoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TimesheetStoreService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
