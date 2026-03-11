import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { ArticleService } from '../../services/article.service';

interface Breadcrumb {
  label: string;
  url: string;
}

@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <nav class="flex items-center justify-between py-3 px-6 text-sm bg-white sticky top-0 z-10 border-b border-gray-50 shadow-sm/30">
      <div class="flex items-center gap-2 overflow-hidden whitespace-nowrap">
        <a routerLink="/explorer" class="text-gray-400 hover:text-indigo-600 transition-colors flex items-center gap-1.5 group">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span class="font-medium group-hover:underline text-[10px] uppercase tracking-wider">Explorer</span>
        </a>
        
        @for (crumb of breadcrumbs(); track crumb.url; let last = $last) {
          <span class="text-gray-200">/</span>
          <a 
            [routerLink]="crumb.url"
            class="hover:text-indigo-600 transition-colors truncate max-w-[200px]"
            [class.text-gray-400]="!last"
            [class.text-gray-800]="last"
            [class.font-semibold]="last"
          >
            {{ crumb.label }}
          </a>
        }
      </div>

      <button 
        (click)="goBack()" 
        class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all group"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 transform group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>Back</span>
      </button>
    </nav>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class BreadcrumbsComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private articleService = inject(ArticleService);
  private location = inject(Location);

  breadcrumbs = signal<Breadcrumb[]>([]);
  private routerSub?: Subscription;

  ngOnInit() {
    this.updateBreadcrumbs();
    this.routerSub = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => this.updateBreadcrumbs());
  }

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
  }

  goBack() {
    this.location.back();
  }


  private updateBreadcrumbs() {
    const url = this.router.url;
    const parts = url.split('/').filter(p => p);
    const crumbs: Breadcrumb[] = [];

    if (parts[0] === 'explorer' && parts[1]) {
      const catId = parts[1];

      if (parts[2] === 'sub' && parts[3]) {
        // Subcategory View: Explorer / Category / Subcategory
        const subId = parts[3];
        this.articleService.getCategoryDetail(catId).subscribe(cat => {
          crumbs.push({ label: cat.name, url: '/explorer/' + catId });
          this.articleService.getSubcategoryDetail(subId).subscribe(sub => {
            crumbs.push({ label: sub.name, url: `/explorer/${catId}/sub/${subId}` });
            this.breadcrumbs.set(crumbs);
          });
        });
      } else {
        // Category View: Explorer / Category
        this.articleService.getCategoryDetail(catId).subscribe({
          next: (cat) => {
            crumbs.push({ label: cat.name, url: '/explorer/' + catId });
            this.breadcrumbs.set(crumbs);
          },
          error: () => this.breadcrumbs.set([])
        });
      }
    } else if (parts[0] === 'article' && parts[1]) {
      // Article View: Explorer / Category / Subcategory / Article
      const artId = parts[1];
      this.articleService.getArticlePath(artId).subscribe({
        next: (path) => {
          crumbs.push({ label: path.category.name, url: '/explorer/' + path.category._id });
          crumbs.push({ label: path.subcategory.name, url: `/explorer/${path.category._id}/sub/${path.subcategory._id}` });
          crumbs.push({ label: path.article.title || 'Untitled', url: '/article/' + artId });
          this.breadcrumbs.set(crumbs);
        },
        error: () => this.breadcrumbs.set([])
      });
    } else {
      this.breadcrumbs.set([]);
    }
  }
}
