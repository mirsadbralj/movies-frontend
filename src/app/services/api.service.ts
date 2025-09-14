import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = "https://localhost:7234/";

  private endpoints = {
    userLogin: {
      signIn: 'api/Users/SignIn'
    },
    movies: {
      getMovies: 'api/movies',
      insertMovie: 'api/movies',
    },
    ratings: {
      getRatings: 'api/ratings',
      insertRating: 'api/ratings'
    },
    actors: {
      getActors: 'api/actors'
    },
  }

  getApiUrl() {
    return this.apiUrl;
  }

  getEndpoints() {
    return this.endpoints;
  }

  constructor() { }
}
