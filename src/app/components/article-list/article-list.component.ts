import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ArticleService, Article } from '../../services/article.service';

@Component({
    selector: 'app-article-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="max-w-6xl mx-auto py-12 px-6">
      <header class="mb-12 flex items-center justify-between">
        <div>
          <h1 class="text-4xl font-bold text-gray-900">Articles</h1>
          <p class="text-gray-500 mt-2">Documents in this folder</p>
        </div>
        <button 
          (click)="addArticle()"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-medium shadow-sm transition-all flex items-center gap-2"
        >
          <span>📄</span>
          <span>New Article</span>
        </button>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (art of articles(); track art._id) {
          <a 
            [routerLink]="['/article', art._id]"
            class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-indigo-100 transition-all flex items-center gap-4 group"
          >
            <div class="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors text-2xl">
              📄
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="font-bold text-gray-800 truncate group-hover:text-indigo-600 transition-colors">{{ art.title || 'Untitled' }}</h4>
              <p class="text-xs text-gray-400 mt-0.5">Updated recently</p>
            </div>
          </a>
        } @empty {
          <div class="col-span-full py-20 text-center bg-gray-50 rounded-3xl">
            <div class="text-6xl mb-4">📄</div>
            <h3 class="text-xl font-medium text-gray-800">No articles yet</h3>
            <p class="text-gray-400 mt-2">Start your first article in this folder.</p>
          </div>
        }
      </div>
    </div>
  `,
    styles: [`
    :host { display: block; height: 100%; background-color: #ffffff; }
  `]
})
export class ArticleListComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private articleService = inject(ArticleService);

    subId = signal<string | null>(null);
    articles = signal<Article[]>([]);

    ngOnInit() {
        this.route.params.subscribe(params => {
            const id = params['subId'];
            if (id) {
                this.subId.set(id);
                this.loadArticles(id);
            }
        });
    }

    loadArticles(subId: string) {
        this.articleService.fetchArticles(subId).subscribe(arts => {
            this.articles.set(arts);
        });
    }

    addArticle() {
        const title = prompt('Enter article title:');
        if (title && this.subId()) {
            this.articleService.createArticle({ title, subcategoryId: this.subId()! }).subscribe(() => {
                this.loadArticles(this.subId()!);
            });
        }
    }
}
