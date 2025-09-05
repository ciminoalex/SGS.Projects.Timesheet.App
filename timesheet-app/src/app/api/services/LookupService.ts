/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ActivitySummary } from '../models/ActivitySummary';
import type { ContactSummary } from '../models/ContactSummary';
import type { CustomerSummary } from '../models/CustomerSummary';
import type { ProjectSummary } from '../models/ProjectSummary';
import type { ResourceSummary } from '../models/ResourceSummary';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class LookupService {
    /**
     * @returns CustomerSummary OK
     * @throws ApiError
     */
    public static getApiLookupCustomers(): CancelablePromise<Array<CustomerSummary>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Lookup/customers',
        });
    }
    /**
     * @param cardCode
     * @returns ContactSummary OK
     * @throws ApiError
     */
    public static getApiLookupCustomersContacts(
        cardCode: string,
    ): CancelablePromise<Array<ContactSummary>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Lookup/customers/{cardCode}/contacts',
            path: {
                'cardCode': cardCode,
            },
        });
    }
    /**
     * @returns ProjectSummary OK
     * @throws ApiError
     */
    public static getApiLookupProjects(): CancelablePromise<Array<ProjectSummary>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Lookup/projects',
        });
    }
    /**
     * @param projectCode
     * @returns ActivitySummary OK
     * @throws ApiError
     */
    public static getApiLookupProjectsActivities(
        projectCode: string,
    ): CancelablePromise<Array<ActivitySummary>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Lookup/projects/{projectCode}/activities',
            path: {
                'projectCode': projectCode,
            },
        });
    }
    /**
     * @param cardCode
     * @returns ProjectSummary OK
     * @throws ApiError
     */
    public static getApiLookupCustomersProjects(
        cardCode: string,
    ): CancelablePromise<Array<ProjectSummary>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Lookup/customers/{cardCode}/projects',
            path: {
                'cardCode': cardCode,
            },
        });
    }
    /**
     * @returns ResourceSummary OK
     * @throws ApiError
     */
    public static getApiLookupResources(): CancelablePromise<Array<ResourceSummary>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/Lookup/resources',
        });
    }
}
