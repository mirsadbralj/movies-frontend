import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private authState$ = new BehaviorSubject<boolean>(false);
  private token: string | null = null;

  constructor(private http: HttpClient, private apiService: ApiService) {
    // Ako je token već sačuvan, učitaj ga
    const savedToken = sessionStorage.getItem('jwt_token');
    if (savedToken) {
      this.token = savedToken;
      this.authState$.next(true);
    }
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post<{ token: string }>(
      this.apiService.getApiUrl() + this.apiService.getEndpoints().userLogin.signIn,
      { username, password }
    ).pipe(
      tap(response => {
        if (response?.token) {
          this.setToken(response.token);
        }
      })
    );
  }

  private setToken(token: string) {
    this.token = token;
    sessionStorage.setItem('jwt_token', token);
    this.authState$.next(true);
  }

  getToken(): string | null {
    return this.token;
  }

  logout() {
    this.token = null;
    sessionStorage.removeItem('jwt_token');
    this.authState$.next(false);
  }

  isAuthenticated(): Observable<boolean> {
    return this.authState$.asObservable();
  }

  getAuthHeader(): HttpHeaders {
    return new HttpHeaders({
      Authorization: this.token ? `Bearer ${this.token}` : ''
    });
  }
}
