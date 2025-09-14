import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { map, Observable } from 'rxjs';
import { IActor, IActorsResponse, IGetActor, IGetMovie, IMovie, IMovieInsert, IMovieResponse, IRating } from '../interfaces/movie';

@Injectable({
  providedIn: 'root'
})
export class MoviesService {
  constructor(private http: HttpClient,
    private apiService: ApiService) {
  }

  getMovies(filters?: IGetMovie, page: number = 1, pageSize: number = 10): Observable<IMovieResponse> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    if (filters) {
      (Object.keys(filters) as (keyof IGetMovie)[]).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }
    return this.http
      .get<IMovieResponse>(
        this.apiService.getApiUrl() + this.apiService.getEndpoints().movies.getMovies,
        { params }
      ).pipe(map((res) => {
        if (!res || !res) return { movies: [], totalCount: 0, page, pageSize };
        return res;
      }));
  }
  insertMovie(formData: FormData): Observable<IMovie> {
    return this.http.post<IMovie>(
      this.apiService.getApiUrl() + this.apiService.getEndpoints().movies.insertMovie,
      formData
    );
  }
  // insertMovie(filters: IMovieInsert): Observable<IMovie> {
  //   return this.http
  //     .post<IMovie>(
  //       this.apiService.getApiUrl() +
  //       this.apiService.getEndpoints().movies.insertMovie,
  //       filters
  //     ).pipe(map((res) => {
  //       if (!res || !res) throw new Error();
  //       return res;
  //     }));
  // }


  getRatings(filters?: any): Observable<any[]> {
    return this.http
      .get(
        this.apiService.getApiUrl() + this.apiService.getEndpoints().ratings.getRatings,
        filters || {}
      )
      .pipe(map((res: any) => {
        if (!res || !res) return [];
        return res;
      }));
  }

  insertRating(rating: IRating): Observable<IRating> {
    console.log(rating);
    return this.http
      .post<IRating>(
        this.apiService.getApiUrl() +
        this.apiService.getEndpoints().ratings.insertRating,
        rating
      ).pipe(map((res) => {
        if (!res || !res) throw new Error();
        return res;
      }));
  }

  getActors(filters?: IGetActor): Observable<IActor[]> {
    let params = new HttpParams();

    if (filters) {
      (Object.keys(filters) as (keyof IGetActor)[]).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http
      .get<IActorsResponse>(
        this.apiService.getApiUrl() + this.apiService.getEndpoints().actors.getActors,
        { params }
      ).pipe(
        map((res) => {
          if (!res) return [];
          return res.actors;
        })
      );
  }
}
