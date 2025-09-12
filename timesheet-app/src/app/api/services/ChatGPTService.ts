import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatGPTRequest {
  model: string;
  messages: Array<{
    role: string;
    content: string;
  }>;
  max_tokens?: number;
  temperature?: number;
}

export interface ChatGPTResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class ChatGPTService {
  private readonly API_URL = 'https://api.openai.com/v1/chat/completions';
  
  constructor(private http: HttpClient) {}

  /**
   * Transforms text using ChatGPT with a custom prompt
   * @param text The text to transform
   * @param prompt The transformation prompt
   * @param apiKey The OpenAI API key
   * @returns Observable with the transformed text
   */
  transformText(text: string, prompt: string, apiKey: string): Observable<ChatGPTResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    });

    const request: ChatGPTRequest = {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: prompt
        },
        {
          role: 'user',
          content: text
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    };

    return this.http.post<ChatGPTResponse>(this.API_URL, request, { headers });
  }
}
