import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of, map, switchMap } from 'rxjs';

export interface ApiResponse<T> {
    status: 'success' | 'error';
    message: string;
    data: T;
}

export interface Category {
    _id: string;
    name: string;
    icon: string;
    order: number;
}

export interface Subcategory {
    _id: string;
    name: string;
    categoryId: string;
    icon: string;
    order: number;
}

export interface ContentBlock {
    id: string;
    type: 'h1' | 'h2' | 'h3' | 'text' | 'code' | 'list';
    content: string;
    language?: string; // For code blocks
    meta?: any;       // For future use
}

export interface Article {
    _id: string;
    title: string;
    content: string;
    blocks: ContentBlock[];
    subcategoryId: string;
    status: 'draft' | 'published';
    tags: string[];
    order: number;
    createdAt: string;
    updatedAt: string;
}

export interface SearchResult {
    _id: string;
    name: string;
    type: 'category' | 'subcategory' | 'article';
    icon: string;
    parentName?: string;
}

export interface PaginatedCategories {
    categories: Category[];
    total: number;
    hasMore: boolean;
}

export interface ArticlePath {
    category: Category;
    subcategory: Subcategory;
    article: Article;
}

@Injectable({
    providedIn: 'root'
})
export class ArticleService {
    private http = inject(HttpClient);
    private apiBase = '/api';

    categories = signal<Category[]>([]);

    fetchCategories(limit = 100, offset = 0, q = ''): Observable<PaginatedCategories> {
        return this.http.get<ApiResponse<PaginatedCategories>>(`${this.apiBase}/categories`, {
            params: { limit, offset, q }
        }).pipe(
            map(res => res.data),
            tap(data => {
                // For the legacy sidebar support, we update the signal with the first page
                if (offset === 0 && !q) {
                    this.categories.set(data.categories);
                }
            }),
            catchError(err => {
                console.error('API Error:', err);
                return of({ categories: [], total: 0, hasMore: false });
            })
        );
    }

    globalSearch(query: string): Observable<SearchResult[]> {
        return this.http.get<ApiResponse<SearchResult[]>>(`${this.apiBase}/search`, {
            params: { q: query }
        }).pipe(
            map(res => res.data),
            catchError(() => of([]))
        );
    }

    fetchSubcategories(categoryId: string): Observable<Subcategory[]> {
        return this.http.get<ApiResponse<Subcategory[]>>(`${this.apiBase}/categories/${categoryId}/subcategories`).pipe(
            map(res => res.data)
        );
    }

    fetchArticles(subcategoryId: string): Observable<Article[]> {
        return this.http.get<ApiResponse<Article[]>>(`${this.apiBase}/subcategories/${subcategoryId}/articles`).pipe(
            map(res => res.data)
        );
    }

    getArticleDetail(id: string): Observable<Article> {
        return this.http.get<ApiResponse<Article>>(`${this.apiBase}/articles/${id}`).pipe(
            map(res => res.data)
        );
    }

    createArticle(article: Partial<Article>): Observable<Article> {
        return this.http.post<ApiResponse<Article>>(`${this.apiBase}/articles`, article).pipe(
            map(res => res.data)
        );
    }

    updateArticle(id: string, article: Partial<Article>): Observable<Article> {
        return this.http.put<ApiResponse<Article>>(`${this.apiBase}/articles/${id}`, article).pipe(
            map(res => res.data)
        );
    }

    createCategory(name: string): Observable<Category> {
        return this.http.post<ApiResponse<Category>>(`${this.apiBase}/categories`, { name }).pipe(
            map(res => res.data)
        );
    }

    createSubcategory(data: Partial<Subcategory>): Observable<Subcategory> {
        return this.http.post<ApiResponse<Subcategory>>(`${this.apiBase}/subcategories`, data).pipe(
            map(res => res.data)
        );
    }

    updateCategory(id: string, name: string): Observable<Category> {
        return this.http.put<ApiResponse<Category>>(`${this.apiBase}/categories/${id}`, { name }).pipe(
            map(res => res.data)
        );
    }

    deleteCategory(id: string): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiBase}/categories/${id}`).pipe(
            map(res => res.data)
        );
    }

    updateSubcategory(id: string, name: string): Observable<Subcategory> {
        return this.http.put<ApiResponse<Subcategory>>(`${this.apiBase}/subcategories/${id}`, { name }).pipe(
            map(res => res.data)
        );
    }

    deleteSubcategory(id: string): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiBase}/subcategories/${id}`).pipe(
            map(res => res.data)
        );
    }

    deleteArticle(id: string): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiBase}/articles/${id}`).pipe(
            map(res => res.data)
        );
    }

    getCategoryDetail(id: string): Observable<Category> {
        return this.http.get<ApiResponse<Category>>(`${this.apiBase}/categories/${id}`).pipe(
            map(res => res.data)
        );
    }

    getSubcategoryDetail(id: string): Observable<Subcategory> {
        return this.http.get<ApiResponse<Subcategory>>(`${this.apiBase}/subcategories/${id}`).pipe(
            map(res => res.data)
        );
    }

    getArticlePath(articleId: string): Observable<ArticlePath> {
        return this.getArticleDetail(articleId).pipe(
            switchMap((art: Article) => {
                return this.getSubcategoryDetail(art.subcategoryId).pipe(
                    switchMap((sub: Subcategory) => {
                        return this.getCategoryDetail(sub.categoryId).pipe(
                            map((cat: Category) => ({ category: cat, subcategory: sub, article: art }))
                        );
                    })
                );
            })
        );
    }
}
