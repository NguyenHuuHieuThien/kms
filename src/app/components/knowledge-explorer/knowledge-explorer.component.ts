import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ArticleService, Category } from '../../services/article.service';
import { debounceTime, distinctUntilChanged, Subject, switchMap } from 'rxjs';

@Component({
    selector: 'app-knowledge-explorer',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    template: `
    <div class="max-w-6xl mx-auto py-12 px-6">
      <header class="mb-12">
        <h1 class="text-4xl font-bold text-gray-900 mb-4">Knowledge Explorer</h1>
        <p class="text-gray-500 text-lg">Browse and search across all categories and articles.</p>
      </header>

      <!-- Search Bar -->
      <div class="mb-10 sticky top-4 z-10">
        <div class="relative group">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input 
            type="text" 
            [(ngModel)]="searchQuery"
            (ngModelChange)="onSearchChange()"
            placeholder="Search categories..."
            class="w-full pl-14 pr-6 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all text-lg"
          />
        </div>
      </div>

      <!-- Categories Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (cat of categories(); track cat._id) {
          <div 
            [routerLink]="['/explorer', cat._id]"
            class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer group"
          >
            <div class="flex items-center gap-4 mb-4">
              <div class="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-2xl group-hover:bg-indigo-50 transition-colors">
                {{ cat.icon || '📁' }}
              </div>
              <h3 class="font-bold text-gray-800 text-lg group-hover:text-indigo-600 transition-colors">{{ cat.name }}</h3>
            </div>
            <div class="flex items-center justify-between text-sm text-gray-400">
              <span>View subcategories</span>
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        }
      </div>

      <!-- Empty State -->
      @if (categories().length === 0 && !loading()) {
        <div class="py-20 text-center">
          <div class="text-6xl mb-4">🏜️</div>
          <h3 class="text-xl font-medium text-gray-800">No categories found</h3>
          <p class="text-gray-400">Try a different search term or add a new category.</p>
        </div>
      }

      <!-- Load More -->
      @if (hasMore()) {
        <div class="mt-12 text-center">
          <button 
            (click)="loadMore()"
            [disabled]="loading()"
            class="px-8 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            {{ loading() ? 'Loading...' : 'Load More' }}
          </button>
        </div>
      }
    </div>
  `,
    styles: [`
    :host {
      display: block;
      height: 100%;
      background-color: #f9fafb;
    }
  `]
})
export class KnowledgeExplorerComponent implements OnInit {
    private articleService = inject(ArticleService);

    searchQuery = '';
    categories = signal<Category[]>([]);
    total = signal(0);
    hasMore = signal(false);
    loading = signal(false);
    offset = 0;
    limit = 24;

    private searchSubject = new Subject<string>();

    ngOnInit() {
        this.loadCategories();

        this.searchSubject.pipe(
            debounceTime(300),
            distinctUntilChanged()
        ).subscribe(() => {
            this.offset = 0;
            this.categories.set([]);
            this.loadCategories();
        });
    }

    onSearchChange() {
        this.searchSubject.next(this.searchQuery);
    }

    loadCategories() {
        this.loading.set(true);
        this.articleService.fetchCategories(this.limit, this.offset, this.searchQuery).subscribe({
            next: (res) => {
                if (this.offset === 0) {
                    this.categories.set(res.categories);
                } else {
                    this.categories.update(prev => [...prev, ...res.categories]);
                }
                this.total.set(res.total);
                this.hasMore.set(res.hasMore);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    loadMore() {
        this.offset += this.limit;
        this.loadCategories();
    }
}
