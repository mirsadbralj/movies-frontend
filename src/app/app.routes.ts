import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { MoviesComponent } from './components/movies/movies/movies.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    { path: 'movies', component: MoviesComponent },
    { path: '', redirectTo: 'login', pathMatch: 'full' }, // default ruta
    { path: '**', redirectTo: 'movies' } // fallback za sve nepoznate rute
];
