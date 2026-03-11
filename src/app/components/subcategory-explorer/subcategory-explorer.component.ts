import { Component, inject, signal, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ArticleService, Subcategory, Article } from '../../services/article.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-subcategory-explorer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="max-w-6xl mx-auto py-12 px-6">
      <header class="mb-12 flex items-center justify-between">
        <div>
          <h1 class="text-4xl font-bold text-gray-900">Subcategories</h1>
          <p class="text-gray-500 mt-2">Manage folders for this category</p>
        </div>
        <button 
          (click)="addSubcategory()"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-medium shadow-sm transition-all flex items-center gap-2"
        >
          <span>➕</span>
          <span>Add Subcategory</span>
        </button>
      </header>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        @for (sub of subcategories(); track sub._id) {
          <a 
            [routerLink]="['/explorer', catId(), 'sub', sub._id]"
            class="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all group flex items-center gap-4"
          >
            <div class="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-xl group-hover:bg-indigo-50 transition-colors">
               {{ sub.icon || '📂' }}
            </div>
            <div class="min-w-0 flex-1">
              <h3 class="text-base font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors truncate">{{ sub.name }}</h3>
              <p class="text-xs text-gray-400 mt-0.5 truncate">Click to view articles</p>
            </div>
          </a>
        } @empty {
          <div class="col-span-full py-20 text-center bg-gray-50 rounded-3xl">
            <div class="text-6xl mb-4">📂</div>
            <h3 class="text-xl font-medium text-gray-800">No subcategories yet</h3>
            <p class="text-gray-400 mt-2">Create your first subcategory to start organizing knowledge.</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; background-color: #ffffff; }
  `]
})
export class SubcategoryExplorerComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private articleService = inject(ArticleService);

  catId = signal<string | null>(null);
  subcategories = signal<Subcategory[]>([]);

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = params['catId'];
      if (id) {
        this.catId.set(id);
        this.loadSubcategories(id);
      }
    });
  }

  loadSubcategories(catId: string) {
    this.articleService.fetchSubcategories(catId).subscribe(subs => {
      this.subcategories.set(subs);
    });
  }

  addSubcategory() {
    const name = prompt('Enter subcategory name:');
    if (name && this.catId()) {
      this.articleService.createSubcategory({ name, categoryId: this.catId()! }).subscribe(() => {
        this.loadSubcategories(this.catId()!);
      });
    }
  }
}
