/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Timesheet } from '../models/Timesheet';
import type { TimesheetCreateRequest } from '../models/TimesheetCreateRequest';
import type { TimesheetUpdateRequest } from '../models/TimesheetUpdateRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class TimesheetService {
    /**
     * @returns Timesheet OK
     * @throws ApiError
     */
    public static getApiTimesheet(): CancelablePromise<Array<Timesheet>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Timesheet',
        });
    }
    /**
     * @param requestBody
     * @returns Timesheet OK
     * @throws ApiError
     */
    public static postApiTimesheet(
        requestBody?: TimesheetCreateRequest,
    ): CancelablePromise<Timesheet> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/Timesheet',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param docEntry
     * @returns Timesheet OK
     * @throws ApiError
     */
    public static getApiTimesheet1(
        docEntry: number,
    ): CancelablePromise<Timesheet> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Timesheet/{docEntry}',
            path: {
                'docEntry': docEntry,
            },
        });
    }
    /**
     * @param docEntry
     * @param requestBody
     * @returns Timesheet OK
     * @throws ApiError
     */
    public static putApiTimesheet(
        docEntry: number,
        requestBody?: TimesheetUpdateRequest,
    ): CancelablePromise<Timesheet> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/Timesheet/{docEntry}',
            path: {
                'docEntry': docEntry,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param employeeId
     * @returns Timesheet OK
     * @throws ApiError
     */
    public static getApiTimesheetEmployee(
        employeeId: string,
    ): CancelablePromise<Array<Timesheet>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Timesheet/employee/{employeeId}',
            path: {
                'employeeId': employeeId,
            },
        });
    }
    /**
     * @param employeeId
     * @param startDate
     * @param endDate
     * @returns Timesheet OK
     * @throws ApiError
     */
    public static getApiTimesheetEmployeeDaterange(
        employeeId: string,
        startDate?: string,
        endDate?: string,
    ): CancelablePromise<Array<Timesheet>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Timesheet/employee/{employeeId}/daterange',
            path: {
                'employeeId': employeeId,
            },
            query: {
                'startDate': startDate,
                'endDate': endDate,
            },
        });
    }
    /**
     * @param projectId
     * @returns Timesheet OK
     * @throws ApiError
     */
    public static getApiTimesheetProject(
        projectId: string,
    ): CancelablePromise<Array<Timesheet>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Timesheet/project/{projectId}',
            path: {
                'projectId': projectId,
            },
        });
    }
    /**
     * @param startDate
     * @param endDate
     * @returns Timesheet OK
     * @throws ApiError
     */
    public static getApiTimesheetDaterange(
        startDate?: string,
        endDate?: string,
    ): CancelablePromise<Array<Timesheet>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Timesheet/daterange',
            query: {
                'startDate': startDate,
                'endDate': endDate,
            },
        });
    }
    /**
     * @param code
     * @returns any OK
     * @throws ApiError
     */
    public static deleteApiTimesheet(
        code: string,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/Timesheet/{code}',
            path: {
                'code': code,
            },
        });
    }

    /**
     * Get total reported hours for a given project/activity
     * @param projectId Project identifier
     * @param activityId Activity identifier (e.g. "03")
     * @returns { project: string; activityId: string; timeTot: number }
     * @throws ApiError
     */
    public static getApiTimesheetActivityTimeTot(
        projectId: string,
        activityId: string,
    ): CancelablePromise<{ project: string; activityId: string; timeTot: number }> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Timesheet/activity-time-tot',
            query: {
                'projectId': projectId,
                'activityId': activityId,
            },
            headers: {
                'accept': 'text/plain',
            },
        });
    }
}
