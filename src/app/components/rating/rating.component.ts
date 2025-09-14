import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Subscription } from 'rxjs';
import { MoviesService } from '../../services/movies.service';
import { IMovie, IRating } from '../../interfaces/movie';
import { ToastService } from '../shared/toast/toast.service';

@Component({
  selector: 'app-rating',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rating.component.html',
  styleUrl: './rating.component.scss'
})
export class RatingComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = [];
  @Input() isOpen = false;
  @Input() movie?: IMovie;
  @Output() rated = new EventEmitter<number>();
  @Output() close = new EventEmitter<number>();

  stars = [1, 2, 3, 4, 5];
  hoveredStar = 0;
  selectedRating = 0;

  constructor(private movieService: MoviesService,
    private toast: ToastService
  ) {
  }

  ngOnInit(): void {
  }

  hoverStar(star: number) {
    this.hoveredStar = star;
  }

  rateMovie(star: number) {
    this.selectedRating = star;
  }
  // Čitanje cookie-ja
  getCookie(name: string) {
    const matches = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return matches ? decodeURIComponent(matches[1]) : '';
  }

  // Postavljanje cookie-ja
  setCookie(name: string, value: string, days: number) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=/';
  }

  submitRating() {
    const movieId = this.movie?.id;
    const ratedMoviesCookie = this.getCookie('ratedMovies');
    const ratedMovies: number[] = ratedMoviesCookie ? JSON.parse(ratedMoviesCookie) : [];

    if (movieId && ratedMovies.includes(movieId)) {
      this.toast.show('You have already rated this movie!', 'info');
      return;
    }

    let rating: IRating = {
      MovieId: this.movie?.id,
      Rate: this.selectedRating,
      CreatedAt: new Date().toISOString(),
    }

    let sub = this.movieService.insertRating(rating).subscribe({
      next: () => {
        this.rated.emit(this.selectedRating);
        this.toast.show('Rated successfuly!', 'success');
        ratedMovies.push(movieId!);
        this.setCookie('ratedMovies', JSON.stringify(ratedMovies), 365);
      },
      error: () => {
        this.rated.emit(this.selectedRating);
        this.toast.show('Rating failed, This Ip adress is already used!', 'error');
      }
    });
    this.subscriptions.push(sub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => {
      s.unsubscribe();
    });
  }
}