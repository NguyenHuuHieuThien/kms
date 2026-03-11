import { Component, inject, OnInit, signal, computed, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ArticleService, Category, Subcategory, Article } from '../../services/article.service';
import { SearchService } from '../../services/search.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="w-64 h-screen bg-gray-50 border-r border-gray-200 flex flex-col overflow-y-auto select-none">
      <!-- Sidebar Header -->
      <div class="p-4 flex items-center gap-2 hover:bg-gray-100 cursor-pointer transition-colors">
        <div class="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white text-xs font-bold">K</div>
        <span class="font-medium text-gray-700">Knowledge Base</span>
      </div>

      <!-- Search / Quick Links -->
      <div class="px-3 py-2 space-y-1">
        <div (click)="triggerSearch()" class="flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:bg-gray-200 rounded-xl cursor-pointer transition-all border border-transparent hover:border-gray-300 shadow-sm bg-white hover:shadow-none">
          <span>🔍</span>
          <span class="flex-1">Search anything...</span>
          <span class="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200 text-gray-400">Ctrl K</span>
        </div>
        
        <a 
          routerLink="/explorer" 
          routerLinkActive="bg-indigo-50 text-indigo-700 shadow-sm border-indigo-100"
          class="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-xl cursor-pointer transition-all border border-transparent"
        >
          <span>🏠</span>
          <span>Explorer</span>
        </a>
      </div>

      <!-- Navigation Tree -->
      <nav class="flex-1 px-2 py-4 space-y-1">
        @for (cat of categories(); track cat._id) {
          <div>
            <div 
              (click)="toggleCategory(cat._id)"
              class="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded cursor-pointer group transition-colors"
            >
              <span class="text-[10px] transform transition-transform" [class.rotate-90]="isExpanded(cat._id)">▶</span>
              <span class="text-lg">{{ cat.icon }}</span>
              <span class="flex-1 truncate">{{ cat.name }}</span>
              <div class="hidden group-hover:flex items-center gap-1">
                <button (click)="$event.stopPropagation(); renameCategory(cat)" class="p-1 hover:bg-gray-300 rounded text-xs">✏️</button>
                <button (click)="$event.stopPropagation(); deleteCategory(cat)" class="p-1 hover:bg-gray-300 rounded text-xs text-red-500">🗑️</button>
              </div>
            </div>

            @if (isExpanded(cat._id)) {
              <div class="ml-4 mt-1 space-y-1 border-l border-gray-200 pl-2">
                @for (sub of getSubcategories(cat._id); track sub._id) {
                  <div 
                    (click)="toggleSubcategory(sub._id)"
                    class="flex items-center gap-2 px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-200 rounded cursor-pointer transition-colors"
                  >
                    <span class="text-[10px] transform transition-transform" [class.rotate-90]="isSubExpanded(sub._id)">▶</span>
                    <span>{{ sub.icon }}</span>
                    <span class="flex-1 truncate">{{ sub.name }}</span>
                    <div class="hidden group-hover:flex items-center gap-1">
                      <button (click)="$event.stopPropagation(); renameSubcategory(sub)" class="p-1 hover:bg-gray-300 rounded text-xs">✏️</button>
                      <button (click)="$event.stopPropagation(); deleteSubcategory(sub)" class="p-1 hover:bg-gray-300 rounded text-xs text-red-500">🗑️</button>
                    </div>
                  </div>

                  @if (isSubExpanded(sub._id)) {
                    <div class="ml-4 mt-1 space-y-1 border-l border-gray-200 pl-2">
                       @for (art of getArticles(sub._id); track art._id) {
                          <a 
                            [routerLink]="['/article', art._id]"
                            routerLinkActive="bg-gray-200 text-indigo-600"
                            class="group block px-2 py-1.5 text-sm text-gray-500 hover:bg-gray-200 rounded cursor-pointer transition-colors truncate relative"
                          >
                             📄 {{ art.title || 'Untitled' }}
                             <button (click)="$event.preventDefault(); $event.stopPropagation(); deleteArticle(art)" class="hidden group-hover:block absolute right-2 top-1.5 p-0.5 hover:bg-gray-300 rounded text-[10px] text-red-500">🗑️</button>
                          </a>
                       }
                       <button (click)="addArticle(sub._id)" class="w-full text-left px-2 py-1 text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded transition-colors italic">
                         + New article
                       </button>
                    </div>
                  }
                }
                
                <button (click)="addSubcategory(cat._id)" class="w-full text-left px-2 py-1 text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded transition-colors">
                  + Add subcategory
                </button>
              </div>
            }
          </div>
        }

        <hr class="my-4 border-gray-200" />
        
        <button (click)="addCategory()" class="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-gray-500 hover:bg-gray-200 rounded transition-colors text-left uppercase text-[10px] font-bold tracking-wider">
          <span>+</span>
          <span>Add Category</span>
        </button>
      </nav>

      <!-- Sidebar Footer -->
      <div class="p-4 border-t border-gray-200">
        <div class="flex items-center gap-2 text-sm text-gray-500 hover:bg-gray-200 p-2 rounded cursor-pointer transition-colors">
          <span>⚙️</span>
          <span>Settings</span>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class SidebarComponent implements OnInit {
  private articleService = inject(ArticleService);
  private searchService = inject(SearchService);

  categories = this.articleService.categories;
  subcategoriesMap = signal<Record<string, Subcategory[]>>({});
  articlesMap = signal<Record<string, Article[]>>({});

  expandedCategoryIds = signal<Set<string>>(new Set());
  expandedSubcategoryIds = signal<Set<string>>(new Set());

  openModal = output<{
    type: 'category' | 'subcategory' | 'article';
    mode: 'create' | 'edit' | 'delete';
    id?: string;
    parentId?: string;
    title: string;
    label: string;
    placeholder: string;
    initialValue?: string;
  }>();

  ngOnInit() {
    this.articleService.fetchCategories(20).subscribe();
  }

  triggerSearch() {
    this.searchService.openSearch();
  }

  toggleCategory(id: string) {
    const current = new Set(this.expandedCategoryIds());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
      // Fetch subcategories if not already fetched
      if (!this.subcategoriesMap()[id]) {
        this.articleService.fetchSubcategories(id).subscribe(subs => {
          this.subcategoriesMap.update(map => ({ ...map, [id]: subs }));
        });
      }
    }
    this.expandedCategoryIds.set(current);
  }

  toggleSubcategory(id: string) {
    const current = new Set(this.expandedSubcategoryIds());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
      if (!this.articlesMap()[id]) {
        this.articleService.fetchArticles(id).subscribe(arts => {
          this.articlesMap.update(map => ({ ...map, [id]: arts }));
        });
      }
    }
    this.expandedSubcategoryIds.set(current);
  }

  isExpanded(id: string): boolean {
    return this.expandedCategoryIds().has(id);
  }

  isSubExpanded(id: string): boolean {
    return this.expandedSubcategoryIds().has(id);
  }

  getSubcategories(categoryId: string): Subcategory[] {
    return this.subcategoriesMap()[categoryId] || [];
  }

  getArticles(subcategoryId: string): Article[] {
    return this.articlesMap()[subcategoryId] || [];
  }

  addCategory() {
    this.openModal.emit({
      type: 'category',
      mode: 'create',
      title: 'New Category',
      label: 'Category Name',
      placeholder: 'E.g. Programming, Work...'
    });
  }

  renameCategory(cat: Category) {
    this.openModal.emit({
      type: 'category',
      mode: 'edit',
      id: cat._id,
      title: 'Rename Category',
      label: 'Category Name',
      placeholder: 'E.g. Programming, Work...',
      initialValue: cat.name
    });
  }

  deleteCategory(cat: Category) {
    this.openModal.emit({
      type: 'category',
      mode: 'delete',
      id: cat._id,
      title: 'Delete Category',
      label: `Are you sure you want to delete "${cat.name}" and all its contents? Type "DELETE" to confirm.`,
      placeholder: 'Type DELETE...'
    });
  }

  addSubcategory(categoryId: string) {
    this.openModal.emit({
      type: 'subcategory',
      mode: 'create',
      parentId: categoryId,
      title: 'New Subcategory',
      label: 'Subcategory Name',
      placeholder: 'E.g. Angular, Node.js...'
    });
  }

  renameSubcategory(sub: Subcategory) {
    this.openModal.emit({
      type: 'subcategory',
      mode: 'edit',
      id: sub._id,
      parentId: sub.categoryId,
      title: 'Rename Subcategory',
      label: 'Subcategory Name',
      placeholder: 'E.g. Angular, Node.js...',
      initialValue: sub.name
    });
  }

  deleteSubcategory(sub: Subcategory) {
    this.openModal.emit({
      type: 'subcategory',
      mode: 'delete',
      id: sub._id,
      title: 'Delete Subcategory',
      label: `Are you sure you want to delete "${sub.name}" and its articles? Type "DELETE" to confirm.`,
      placeholder: 'Type DELETE...'
    });
  }

  addArticle(subcategoryId: string) {
    this.openModal.emit({
      type: 'article',
      mode: 'create',
      parentId: subcategoryId,
      title: 'New Article',
      label: 'Article Title',
      placeholder: 'E.g. Getting Started...'
    });
  }

  deleteArticle(art: Article) {
    this.openModal.emit({
      type: 'article',
      mode: 'delete',
      id: art._id,
      parentId: art.subcategoryId,
      title: 'Delete Article',
      label: `Are you sure you want to delete "${art.title}"? Type "DELETE" to confirm.`,
      placeholder: 'Type DELETE...'
    });
  }
}
