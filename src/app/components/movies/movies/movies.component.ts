import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MoviesService } from '../../../services/movies.service';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';
import { RatingComponent } from '../../rating/rating.component';
import { IActor, IGetMovie, IMovie, IMovieInsert } from '../../../interfaces/movie';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalComponent } from '../../shared/modal/modal.component';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [CommonModule, RatingComponent, ReactiveFormsModule, ModalComponent],
  templateUrl: './movies.component.html',
  styleUrl: './movies.component.scss'
})

export class MoviesComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = [];
  activeTab: 'movie' | 'tvshow' = 'movie';
  movies: IMovie[] = [];
  tvshows: IMovie[] = [];
  showModalMovieCreate = false;
  showModalAppRating = false;
  selectedRating = 0;
  selectedMovie?: IMovie;
  page = 1;
  pageSize = 10;
  totalCount = 0;
  imageSrc: string | ArrayBuffer | null = null;
  actors: IActor[] = [];
  selectedFile: File | null = null;

  constructor(private moviesService: MoviesService) { }

  public filtersForm = new FormGroup({
    search: new FormControl<string | null>(null)
  });

  public addMovieForm = new FormGroup({
    title: new FormControl<string | null>(null, Validators.required),
    image: new FormControl<File | null>(null, Validators.required),
    category: new FormControl<string | null>(null, Validators.required),
    description: new FormControl<string | null>(null, Validators.required),
    cast: new FormArray<FormControl<number>>([], [Validators.minLength(2)]),
    createdAt: new FormControl<string | null>(null, Validators.required)
  });

  ngOnInit(): void {
    this.getMovies();
    this.initFiltersFormValueListener();
  }

  private initFiltersFormValueListener() {
    const s1 = this.filtersForm.controls.search.valueChanges.pipe(
      debounceTime(700),
      distinctUntilChanged()
    ).subscribe(value => {
      if (value && value.length >= 2) {
        const parsed = this.parseQuery(value);
        this.getMovies(parsed, true);
      } else if (!value || value.length === 0) {
        this.page = 1;
        this.movies = [];
        this.tvshows = [];
        this.getMovies(undefined, true);
      }
    });

    this.subscriptions.push(s1);
  }

  search(query: string): void {
    this.parseQuery(query);
  }

  parseQuery(query: string): any {
    query = query.toLowerCase();

    if (query.match(/at least\s*(\d+)\s*stars?/)) {
      return { minRating: parseInt(RegExp.$1, 10) };
    }

    else if (query.match(/(\d+)\s*stars?/)) {
      return { rating: parseInt(RegExp.$1, 10) };
    }

    if (query.match(/after\s*(\d{4})/)) {
      return { afterYear: parseInt(RegExp.$1, 10) };
    }

    if (query.match(/older than\s*(\d+)\s*years?/)) {
      const yearsAgo = parseInt(RegExp.$1, 10);
      const beforeYear = new Date().getFullYear() - yearsAgo;
      return { beforeYear }; // backend filtrira po ReleaseDate.Year
    }

    return { text: query };
  }

  getMovies(parsedQuery?: any, reset: boolean = false) {
    console.log("PARSANI QUERY - ", parsedQuery);
    const filters: IGetMovie = {
      category: this.activeTab
    };

    if (parsedQuery?.rating) {
      (filters as IGetMovie).rating = parsedQuery.rating;
    }
    if (parsedQuery?.minRating) {
      (filters as IGetMovie).minRating = parsedQuery.minRating;
    }
    if (parsedQuery?.afterYear) {
      (filters as IGetMovie).afterYear = parsedQuery.afterYear;
    }
    if (parsedQuery?.beforeYear) {
      (filters as IGetMovie).beforeYear = parsedQuery.beforeYear;
    }

    else if (parsedQuery?.text && !parsedQuery.beforeYear && !parsedQuery.afterYear && !parsedQuery.minRating) {
      filters.search = parsedQuery.text; // običan tekstualni search
    }

    const sub = this.moviesService.getMovies(filters, this.page, this.pageSize)
      .subscribe(res => {
        if (this.activeTab === 'movie') {
          this.movies = reset ? res.movies : [...this.movies, ...res.movies];
        } else if (this.activeTab === 'tvshow') {
          this.tvshows = reset ? res.movies : [...this.tvshows, ...res.movies];
        }
        this.totalCount = res.totalCount;
      });

    this.subscriptions.push(sub);
  }

  public setTab(tab: 'movie' | 'tvshow') {
    this.movies = [];
    this.tvshows = [];
    this.activeTab = tab;
    this.page = 1;
    this.getMovies(undefined, true);
  }

  openModal(movieTitle: IMovie) {
    this.showModalAppRating = true;
    this.selectedMovie = movieTitle;
  }

  closeModal() {
    this.showModalAppRating = false;
    this.showModalMovieCreate = false;
    this.formClear();
  }

  onRated(rating?: number) {
    if (rating)
      this.selectedRating = rating;
    this.closeModal();
    this.getMovies(undefined, true);
  }

  showCreateMovieModal() {
    this.showModalMovieCreate = true
    let sub = this.moviesService.getActors().subscribe(res => {
      console.log("EVO HIN", res);

      this.actors = res;
    });
    this.subscriptions.push(sub);
  }

  viewMore() {
    this.page++;
    this.getMovies();
  }

  canViewMoreMovies(): boolean {
    return this.movies.length < this.totalCount;
  }

  canViewMoreTvShows(): boolean {
    return this.tvshows.length < this.totalCount;
  }

  get castFormArray() {
    return this.addMovieForm.get('cast') as FormArray;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  onCheckboxChange(event: Event, id: number) {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      this.castFormArray.push(new FormControl(id));
    } else {
      const index = this.castFormArray.controls.findIndex(ctrl => ctrl.value === id);
      if (index >= 0) this.castFormArray.removeAt(index);
    }
  }

  removeActor(actorName: string) {
    const index = this.castFormArray.controls.findIndex(ctrl => ctrl.value === actorName);
    if (index >= 0) this.castFormArray.removeAt(index);
  }

  insertMovie() {
    const castFormArray = this.addMovieForm.get('cast') as FormArray;
    const movie: IMovieInsert = {
      title: this.addMovieForm.controls.title.value,
      description: this.addMovieForm.controls.description.value,
      releaseDate: this.addMovieForm.controls.createdAt.value,
      coverImage: this.selectedFile,
      category: this.addMovieForm.controls.category.value,
      actors: castFormArray.value
    };

    const formData = new FormData();
    formData.append('title', movie.title ?? '');
    formData.append('description', movie.description ?? '');
    formData.append('releaseDate', movie.releaseDate ?? '');
    formData.append('category', movie.category ?? '');

    movie.actors?.forEach(actorId => formData.append('Actors', actorId.toString()));
    if (this.selectedFile) {
      formData.append('coverImage', this.selectedFile, this.selectedFile.name);
    }

    let subMovieInsert = this.moviesService.insertMovie(formData).subscribe({
      next: () => {
        this.getMovies(undefined, true);
        this.showModalMovieCreate = false;
        this.formClear();
      }
    });
    this.subscriptions.push(subMovieInsert);
  }

  formClear() {
    this.castFormArray.clear();
    this.addMovieForm.reset();
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => {
      s.unsubscribe();
    });
  }
}
