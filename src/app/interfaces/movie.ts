export interface IMovie {
    id?: number;
    title?: string;
    description?: string;
    releaseDate?: string;
    coverImage?: File;
    category?: string;
    averageRating?: number;
    totalRatings?: number
    totalCount?: number;
    actorNames?: string[];
    actors?:number[];
}

export interface IMovieInsert {
    title: string | null;
    description: string | null;
    releaseDate?: string | null;
    coverImage?: File | null;
    category?: string | null;   
    actors?:number[] | null;
}

export interface IGetMovie {
    id?: number;
    title?: string;
    description?: string;
    releaseDate?: string;
    coverImage?: string;
    category?: string;
    averageRating?: number;
    totalRatings?: number
    search?: string;
    rating?: number;
    minRating?: number;
    afterYear?: number;
    beforeYear?: number;
}

export interface IMovieResponse {
    movies: IMovie[];
    totalCount: number;
    page: number;
    pageSize: number;
}

export interface IRating {
    id?: number;
    MovieId?: number;
    userId?: number;
    deviceId?: string;
    ipAddress?: string;
    Rate?: number;
    CreatedAt?: string;
}

export interface IActor {
    id: number;
    name: string;
}

export interface IGetActor {
    id?: number;
    name?: string;
}

export interface IActorsResponse {
    actors: IActor[];
}