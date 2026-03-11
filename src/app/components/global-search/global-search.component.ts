import { Component, inject, signal, HostListener, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SearchService } from '../../services/search.service';
import { ArticleService, SearchResult } from '../../services/article.service';
import { debounceTime, distinctUntilChanged, Subject, switchMap, of } from 'rxjs';

@Component({
    selector: 'app-global-search',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    @if (isOpen()) {
      <div 
        class="fixed inset-0 z-[100] bg-gray-900/40 backdrop-blur-sm flex items-start justify-center pt-[15vh] px-4"
        (click)="close()"
      >
        <div 
          class="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col"
          (click)="$event.stopPropagation()"
        >
          <!-- Search Header -->
          <div class="flex items-center gap-4 px-6 py-4 border-b border-gray-50 bg-gray-50/50">
            <span class="text-gray-400">🔍</span>
            <input 
              #searchInput
              type="text" 
              [(ngModel)]="query"
              (ngModelChange)="onQueryChange()"
              placeholder="Search articles, categories... (Esc to close)"
              class="flex-1 bg-transparent border-none outline-none text-lg text-gray-800 placeholder-gray-300"
              (keydown.escape)="close()"
              (keydown.arrowdown)="moveSelection(1)"
              (keydown.arrowup)="moveSelection(-1)"
              (keydown.enter)="selectCurrent()"
            />
            <span class="text-[10px] text-gray-400 font-bold bg-white px-2 py-1 rounded border shadow-sm">ESC</span>
          </div>

          <!-- Results -->
          <div class="max-h-[60vh] overflow-y-auto p-2">
            @if (loading()) {
              <div class="py-12 flex flex-col items-center justify-center gap-3 text-gray-400">
                <div class="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <span class="text-xs italic">Searching...</span>
              </div>
            } @else if (results().length > 0) {
              <div class="grid grid-cols-1 gap-1">
                @for (res of results(); track res._id; let i = $index) {
                  <div 
                    (mouseenter)="selectedIndex.set(i)"
                    (click)="navigateTo(res)"
                    class="flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all"
                    [class.bg-indigo-50]="selectedIndex() === i"
                    [class.border-l-4]="selectedIndex() === i"
                    [class.border-indigo-500]="selectedIndex() === i"
                  >
                    <div class="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xl shadow-sm">
                      {{ res.icon || (res.type === 'article' ? '📄' : '📁') }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between">
                        <h4 class="font-semibold text-gray-800 truncate" [class.text-indigo-700]="selectedIndex() === i">
                          {{ res.name }}
                        </h4>
                        <span class="text-[10px] uppercase tracking-wider font-bold text-gray-400 px-2 py-0.5 rounded bg-gray-100 border">
                          {{ res.type }}
                        </span>
                      </div>
                      @if (res.parentName) {
                        <p class="text-xs text-gray-400 truncate mt-0.5">In {{ res.parentName }}</p>
                      }
                    </div>
                  </div>
                }
              </div>
            } @else if (query().length >= 2) {
              <div class="py-12 text-center text-gray-400">
                <div class="text-4xl mb-2">🏖️</div>
                <p>No results found for "{{ query() }}"</p>
              </div>
            } @else {
              <div class="py-12 text-center text-gray-300">
                <p class="text-sm">Type at least 2 characters to search...</p>
                <div class="mt-4 flex flex-wrap justify-center gap-2">
                   <span class="px-2 py-1 rounded bg-gray-50 text-[10px]"># category</span>
                   <span class="px-2 py-1 rounded bg-gray-50 text-[10px]">@ article</span>
                </div>
              </div>
            }
          </div>

          <!-- Footer -->
          <div class="p-3 border-t border-gray-50 bg-gray-50/30 flex items-center justify-between text-[10px] text-gray-400">
            <div class="flex items-center gap-4">
              <span class="flex items-center gap-1"><span class="bg-white border rounded px-1 min-w-[1.2rem] text-center shadow-sm">↑↓</span> to navigate</span>
              <span class="flex items-center gap-1"><span class="bg-white border rounded px-1 min-w-[1.2rem] text-center shadow-sm">↵</span> to open</span>
            </div>
            <div class="flex items-center gap-1">
              <span>Powered by</span>
              <span class="font-bold text-indigo-500">Antigravity Search</span>
            </div>
          </div>
        </div>
      </div>
    }
  `,
    styles: [`
    :host {
      display: block;
    }
  `]
})
export class GlobalSearchComponent implements OnInit {
    private searchService = inject(SearchService);
    private articleService = inject(ArticleService);
    private router = inject(Router);

    @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;

    isOpen = this.searchService.isSearchOpen;
    query = signal('');
    results = signal<SearchResult[]>([]);
    loading = signal(false);
    selectedIndex = signal(0);

    private querySubject = new Subject<string>();

    ngOnInit() {
        this.querySubject.pipe(
            debounceTime(200),
            distinctUntilChanged(),
            switchMap(q => {
                if (q.length < 2) return of([]);
                this.loading.set(true);
                return this.articleService.globalSearch(q);
            })
        ).subscribe(res => {
            this.results.set(res);
            this.loading.set(false);
            this.selectedIndex.set(0);
        });
    }

    @HostListener('window:keydown', ['$event'])
    handleKeyboard(event: KeyboardEvent) {
        if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
            event.preventDefault();
            this.searchService.openSearch();
            setTimeout(() => this.searchInput?.nativeElement.focus(), 100);
        }
        if (event.key === 'Escape' && this.isOpen()) {
            this.close();
        }
    }

    onQueryChange() {
        this.querySubject.next(this.query());
    }

    close() {
        this.searchService.closeSearch();
        this.query.set('');
        this.results.set([]);
    }

    moveSelection(dir: number) {
        const next = this.selectedIndex() + dir;
        if (next >= 0 && next < this.results().length) {
            this.selectedIndex.set(next);
        }
    }

    selectCurrent() {
        const selected = this.results()[this.selectedIndex()];
        if (selected) {
            this.navigateTo(selected);
        }
    }

    navigateTo(res: SearchResult) {
        this.close();
        if (res.type === 'category') {
            this.router.navigate(['/explorer', res._id]);
        } else if (res.type === 'subcategory') {
            this.router.navigate(['/explorer', res.parentName ? res._id : res._id]); // Ideally we need categoryId for subcategory
            // For now if we only have explorer/:id for category, we might need to adjust
            // But subcategory in search can just go to its category or a detailed view
            this.router.navigate(['/explorer', res._id]);
        } else {
            this.router.navigate(['/article', res._id]);
        }
    }
}
