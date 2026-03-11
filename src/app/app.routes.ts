import { Routes } from '@angular/router';
import { ArticleEditorComponent } from './components/article-editor/article-editor.component';
import { KnowledgeExplorerComponent } from './components/knowledge-explorer/knowledge-explorer.component';
import { SubcategoryExplorerComponent } from './components/subcategory-explorer/subcategory-explorer.component';

export const routes: Routes = [
    { path: 'explorer', component: KnowledgeExplorerComponent },
    { path: 'explorer/:catId', component: SubcategoryExplorerComponent },
    { path: 'explorer/:catId/sub/:subId', loadComponent: () => import('./components/article-list/article-list.component').then(m => m.ArticleListComponent) },
    { path: 'article/:id', component: ArticleEditorComponent },
    { path: '', redirectTo: '/explorer', pathMatch: 'full' }
];
