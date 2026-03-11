import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { ModalComponent } from './components/modal/modal.component';
import { ArticleService } from './services/article.service';
import { SearchService } from './services/search.service';
import { BreadcrumbsComponent } from './components/breadcrumbs/breadcrumbs.component';
import { GlobalSearchComponent } from './components/global-search/global-search.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ModalComponent, BreadcrumbsComponent, GlobalSearchComponent],
  template: `
    <div class="h-screen flex flex-col bg-white text-gray-900 font-sans antialiased">
      <header class="flex-none bg-white border-b border-gray-100 flex items-center justify-between px-6 py-4">
        <div 
          routerLink="/explorer" 
          class="flex items-center gap-2 cursor-pointer group"
        >
          <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-sm font-bold shadow-sm group-hover:bg-indigo-700 transition-colors">K</div>
          <span class="font-bold text-gray-800 tracking-tight">Knowledge Base</span>
        </div>

        <div class="flex items-center gap-4">
          <button 
            (click)="triggerSearch()" 
            class="hidden md:flex items-center gap-2 px-4 py-2 text-sm text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all border border-gray-100"
          >
            <span>🔍</span>
            <span>Search anything...</span>
            <span class="text-[10px] bg-white px-1.5 py-0.5 rounded border border-gray-200">Ctrl K</span>
          </button>
          
          <button 
            (click)="handleOpenModal({type:'category', mode:'create', title:'New Category', label:'Category Name', placeholder:'E.g. Engineering, HR...'})" 
            class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition-all"
          >
            + New Category
          </button>
        </div>
      </header>

      <app-breadcrumbs></app-breadcrumbs>
      
      <main class="flex-1 overflow-y-auto">
        <router-outlet></router-outlet>
      </main>

      <app-global-search></app-global-search>
    </div>

    <app-modal 
      [isOpen]="modalState().isOpen"
      [title]="modalState().title"
      [label]="modalState().label"
      [placeholder]="modalState().placeholder"
      [initialValue]="modalState().initialValue || ''"
      (confirmed)="handleModalConfirm($event)"
      (closed)="handleModalClose()"
    ></app-modal>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
    }
  `]
})
export class AppComponent {
  private articleService = inject(ArticleService);
  private searchService = inject(SearchService);

  modalState = signal<{
    isOpen: boolean;
    title: string;
    label: string;
    placeholder: string;
    type: 'category' | 'subcategory' | 'article';
    mode: 'create' | 'edit' | 'delete';
    id?: string;
    parentId?: string;
    initialValue?: string;
  }>({
    isOpen: false,
    title: '',
    label: '',
    placeholder: '',
    type: 'category',
    mode: 'create'
  });

  handleOpenModal(event: any) {
    this.modalState.set({
      isOpen: true,
      title: event.title,
      label: event.label,
      placeholder: event.placeholder,
      type: event.type,
      mode: event.mode,
      id: event.id,
      parentId: event.parentId,
      initialValue: event.initialValue
    });
  }

  handleModalClose() {
    this.modalState.update(s => ({ ...s, isOpen: false }));
  }

  triggerSearch() {
    this.searchService.openSearch();
  }

  handleModalConfirm(value: string) {
    const state = this.modalState();

    if (state.mode === 'create') {
      if (state.type === 'category') {
        this.articleService.createCategory(value).subscribe(() => this.refresh());
      } else if (state.type === 'subcategory' && state.parentId) {
        this.articleService.createSubcategory({ name: value, categoryId: state.parentId }).subscribe(() => this.refresh());
      } else if (state.type === 'article' && state.parentId) {
        this.articleService.createArticle({ title: value, subcategoryId: state.parentId }).subscribe(() => this.refresh());
      }
    } else if (state.mode === 'edit' && state.id) {
      if (state.type === 'category') {
        this.articleService.updateCategory(state.id, value).subscribe(() => this.refresh());
      } else if (state.type === 'subcategory') {
        this.articleService.updateSubcategory(state.id, value).subscribe(() => this.refresh());
      }
    } else if (state.mode === 'delete' && state.id) {
      if (value === 'DELETE') {
        if (state.type === 'category') {
          this.articleService.deleteCategory(state.id).subscribe(() => this.refresh());
        } else if (state.type === 'subcategory') {
          this.articleService.deleteSubcategory(state.id).subscribe(() => this.refresh());
        }
      }
    }

    this.handleModalClose();
  }

  refresh() {
    this.articleService.fetchCategories().subscribe();
  }
}
