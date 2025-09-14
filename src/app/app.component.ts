import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MoviesComponent } from './components/movies/movies/movies.component';
import { LoginComponent } from './components/login/login.component';
import { AuthService } from './services/auth.service';
import { CommonModule } from '@angular/common';
import { ToastComponent } from './components/shared/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MoviesComponent, LoginComponent, CommonModule, ToastComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'movies';
  isAuthenticated = false;
  
  constructor(private authService: AuthService) {
    this.authService.isAuthenticated().subscribe(auth => {
      this.isAuthenticated = auth;
    });
  }
}
