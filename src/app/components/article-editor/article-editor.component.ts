import { Component, inject, input, effect, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ArticleService, Article, ContentBlock } from '../../services/article.service';
import { ContentEditableModelDirective } from '../../directives/content-editable-model.directive';
import { AutoExpandDirective } from '../../directives/auto-expand.directive';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { switchMap, of, tap } from 'rxjs';

@Component({
  selector: 'app-article-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, ContentEditableModelDirective, AutoExpandDirective],
  template: `
    @if (article()) {
      <div class="max-w-4xl mx-auto py-16 px-10 min-h-screen" (paste)="handleGlobalPaste($event)">
        <!-- Quick Actions / Toolbar -->
        <div class="sticky top-0 z-20 bg-white/90 backdrop-blur pb-4 pt-2 border-b mb-12 flex items-center gap-2 overflow-x-auto no-scrollbar">
           <button (click)="addBlock('h1')" class="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm font-bold transition-colors">H1</button>
           <button (click)="addBlock('h2')" class="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm font-bold transition-colors">H2</button>
           <button (click)="addBlock('h3')" class="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm font-bold transition-colors">H3</button>
           <button (click)="addBlock('text')" class="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors">Text</button>
           <button (click)="addBlock('list')" class="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors">List</button>
           <button (click)="addBlock('code')" class="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors">Code</button>
           <div class="h-6 w-px bg-gray-200 mx-2"></div>
           <button (click)="insertTemplate('definition')" class="px-3 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded text-sm font-medium transition-colors">✨ Definition</button>
           <button (click)="insertTemplate('usage')" class="px-3 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded text-sm font-medium transition-colors">✨ Usage</button>
           <button (click)="insertTemplate('example')" class="px-3 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded text-sm font-medium transition-colors">✨ Example</button>
        </div>

        <!-- Article Title -->
        <div class="mb-10 group relative">
          <input
            [(ngModel)]="title"
            (blur)="save()"
            placeholder="Untitled"
            class="w-full text-5xl font-bold border-none outline-none focus:ring-0 placeholder-gray-200 bg-transparent py-2"
          />
        </div>

        <!-- Dynamic Content Blocks -->
        <div class="space-y-6">
          @for (block of blocks(); track block.id) {
            <div class="group relative flex items-start gap-3">
              <!-- Action handle -->
              <div class="opacity-0 group-hover:opacity-100 flex flex-col gap-0.5 pt-1 transition-opacity relative group/menu">
                 <button (click)="removeBlock(block.id)" class="p-1 text-gray-300 hover:text-red-400 rounded hover:bg-red-50 transition-colors" title="Remove block">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                 </button>
                 
                 <!-- Menu Trigger -->
                 <div class="p-1 text-gray-300 hover:text-indigo-400 rounded hover:bg-indigo-50 transition-colors cursor-pointer">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                 </div>
                 
                 <!-- Turn into menu (No gap to avoid hover loss) -->
                 <div class="absolute left-0 top-full pt-1 hidden group-hover/menu:block z-30">
                    <div class="bg-white shadow-2xl border border-gray-100 rounded-lg p-1 min-w-[140px] ring-1 ring-black/5">
                        <div class="text-[10px] text-gray-400 px-2 py-1.5 font-bold uppercase tracking-wider border-b border-gray-50 mb-1">Turn into</div>
                        <button (click)="changeBlockType(block.id, 'text')" class="w-full text-left px-2 py-2 text-xs hover:bg-gray-50 rounded flex items-center gap-2 transition-colors">
                            <span class="w-5 h-5 bg-gray-100 rounded flex items-center justify-center text-[10px] font-medium text-gray-400">T</span>
                            <span class="text-gray-600">Text</span>
                        </button>
                        <button (click)="changeBlockType(block.id, 'h1')" class="w-full text-left px-2 py-2 text-xs hover:bg-gray-50 rounded flex items-center gap-2 transition-colors">
                            <span class="w-5 h-5 bg-gray-100 rounded flex items-center justify-center text-[10px] font-bold text-gray-700">H1</span>
                            <span class="text-gray-600 font-bold">Heading 1</span>
                        </button>
                        <button (click)="changeBlockType(block.id, 'h2')" class="w-full text-left px-2 py-2 text-xs hover:bg-gray-50 rounded flex items-center gap-2 transition-colors">
                            <span class="w-5 h-5 bg-gray-100 rounded flex items-center justify-center text-[10px] font-bold text-gray-700">H2</span>
                            <span class="text-gray-600 font-semibold">Heading 2</span>
                        </button>
                        <button (click)="changeBlockType(block.id, 'h3')" class="w-full text-left px-2 py-2 text-xs hover:bg-gray-50 rounded flex items-center gap-2 transition-colors">
                            <span class="w-5 h-5 bg-gray-100 rounded flex items-center justify-center text-[10px] font-bold text-gray-700">H3</span>
                            <span class="text-gray-600 font-medium">Heading 3</span>
                        </button>
                        <button (click)="changeBlockType(block.id, 'list')" class="w-full text-left px-2 py-2 text-xs hover:bg-gray-50 rounded flex items-center gap-2 transition-colors border-t border-gray-50 mt-1 pt-2">
                            <svg class="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
                            <span class="text-gray-600">Bulleted List</span>
                        </button>
                        <button (click)="changeBlockType(block.id, 'code')" class="w-full text-left px-2 py-2 text-xs hover:bg-gray-50 rounded flex items-center gap-2 transition-colors">
                            <svg class="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg>
                            <span class="text-gray-600">Code Block</span>
                        </button>
                    </div>
                 </div>
              </div>

              <!-- Block Render -->
              <div class="flex-1">
                @switch (block.type) {
                  @case ('h1') {
                    <div 
                      [(appContentEditableModel)]="block.content" 
                      (blur)="save()" 
                      contenteditable="true"
                      class="w-full text-3xl font-semibold outline-none py-1 text-gray-800 empty:before:content-[attr(placeholder)] empty:before:text-gray-200"
                      placeholder="Heading 1"
                    ></div>
                  }
                  @case ('h2') {
                    <div 
                      [(appContentEditableModel)]="block.content" 
                      (blur)="save()" 
                      contenteditable="true"
                      class="w-full text-2xl font-semibold outline-none py-1 text-gray-800 empty:before:content-[attr(placeholder)] empty:before:text-gray-200"
                      placeholder="Heading 2"
                    ></div>
                  }
                  @case ('h3') {
                    <div 
                      [(appContentEditableModel)]="block.content" 
                      (blur)="save()" 
                      contenteditable="true"
                      class="w-full text-xl font-semibold outline-none py-1 text-gray-800 empty:before:content-[attr(placeholder)] empty:before:text-gray-200"
                      placeholder="Heading 3"
                    ></div>
                  }
                  @case ('text') {
                    <div 
                      [(appContentEditableModel)]="block.content" 
                      (blur)="save()" 
                      contenteditable="true"
                      class="w-full text-lg outline-none py-1 text-gray-700 leading-relaxed empty:before:content-[attr(placeholder)] empty:before:text-gray-200"
                      placeholder="Type something..."
                    ></div>
                  }
                  @case ('list') {
                    <div class="w-full">
                      <div 
                        [(appContentEditableModel)]="block.content" 
                        (blur)="save()" 
                        contenteditable="true"
                        class="w-full text-lg outline-none py-1 text-gray-700 leading-relaxed list-content empty:before:content-[attr(placeholder)] empty:before:text-gray-200"
                        placeholder="Bullet list..."
                      ></div>
                    </div>
                  }
                  @case ('code') {
                    <div class="w-full bg-gray-50 rounded-xl border border-gray-100 overflow-hidden my-4 group/code">
                      <div class="flex items-center justify-between px-4 py-2 bg-gray-100/50 border-b border-gray-100">
                        <select [(ngModel)]="block.language" (change)="save()" class="text-xs font-mono uppercase bg-transparent border-none outline-none text-gray-500 cursor-pointer hover:text-gray-700">
                          <option value="typescript">typescript</option>
                          <option value="javascript">javascript</option>
                          <option value="html">html</option>
                          <option value="css">css</option>
                        </select>
                        <div class="flex items-center gap-3">
                          <button (click)="copyCode(block.content)" class="flex items-center gap-1.5 text-xs text-gray-400 hover:text-indigo-600 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                            </svg>
                            Sao chép
                          </button>
                        </div>
                      </div>
                      <textarea 
                        [(ngModel)]="block.content" 
                        (blur)="save()" 
                        placeholder="Paste code here..." 
                        rows="1" 
                        class="w-full p-6 text-sm font-mono border-none outline-none focus:ring-0 bg-transparent text-gray-700 leading-relaxed resize-none"
                        appAutoExpand
                      ></textarea>
                    </div>
                  }
                }
              </div>
            </div>
          }
        </div>
        
        <!-- Add Block Button -->
        <div class="mt-12 flex items-center gap-4 text-gray-300">
            <button (click)="addBlock('text')" class="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 rounded-lg hover:text-gray-600 transition-all border border-transparent hover:border-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>Add a block</span>
            </button>
        </div>
      </div>
    } @else {
      <div class="flex flex-col items-center justify-center h-full text-gray-300 gap-4">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        <span class="italic text-lg">Select an article from the sidebar to begin editing</span>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
    .list-content {
      background-image: radial-gradient(circle, #d1d5db 1.2px, transparent 1.2px);
      background-size: 24px 28px;
      background-position: 0 14px;
      background-repeat: repeat-y;
      padding-left: 24px;
      min-height: 28px;
    }
    [contenteditable=true]:empty:before {
      content: attr(placeholder);
      pointer-events: none;
      display: block; /* For Firefox */
      color: #e5e7eb; /* gray-200 */
    }
  `]
})
export class ArticleEditorComponent {
  private route = inject(ActivatedRoute);
  private articleService = inject(ArticleService);

  params = toSignal(this.route.params);
  article = signal<Article | null>(null);
  title = '';
  blocks = signal<ContentBlock[]>([]);

  constructor() {
    effect(() => {
      const id = this.params()?.['id'];
      if (id) {
        this.articleService.getArticleDetail(id).subscribe(art => {
          this.article.set(art);
          this.title = art.title;
          this.blocks.set(art.blocks && art.blocks.length > 0 ? [...art.blocks] : [{ id: this.uid(), type: 'text', content: '' }]);
        });
      } else {
        this.article.set(null);
      }
    });
  }

  uid() {
    return Math.random().toString(36).substring(2, 11);
  }

  addBlock(type: ContentBlock['type'] = 'text') {
    this.blocks.update(b => [...b, { id: this.uid(), type, content: '' }]);
  }

  removeBlock(id: string) {
    if (this.blocks().length <= 1) return;
    this.blocks.update(b => b.filter(item => item.id !== id));
    this.save();
  }

  changeBlockType(id: string, newType: ContentBlock['type']) {
    this.blocks.update(list => list.map(b => {
      if (b.id !== id) return b;

      let content = b.content;
      // If turning into code, strip HTML
      if (newType === 'code') {
        const temp = document.createElement('div');
        temp.innerHTML = content;
        content = temp.textContent || temp.innerText || '';
      }

      return { ...b, type: newType, content };
    }));
    this.save();
  }

  insertTemplate(type: 'definition' | 'usage' | 'example') {
    const templates = {
      definition: { title: 'Definition', body: 'Add a clear definition here...' },
      usage: { title: 'How to use', body: 'Steps for usage...' },
      example: { title: 'Examples', body: 'Concrete examples...' }
    };
    const template = templates[type];
    this.blocks.update(b => [
      ...b,
      { id: this.uid(), type: 'h2', content: template.title },
      { id: this.uid(), type: 'text', content: template.body }
    ]);
    this.save();
  }



  copyCode(text: string) {
    navigator.clipboard.writeText(text);
    // Toast notification could be added here
  }

  save() {
    const current = this.article();
    if (current) {
      this.articleService.updateArticle(current._id, {
        title: this.title,
        blocks: this.blocks()
      }).subscribe(updated => {
        this.article.set(updated);
        if (current.title !== this.title) {
          this.articleService.fetchCategories().subscribe();
        }
      });
    }
  }

  handleGlobalPaste(event: ClipboardEvent) {
    // Only trigger smart paste if clipboard has structured content and we are not in a specific input that should handle it natively (though we mostly use custom inputs)
    const html = event.clipboardData?.getData('text/html');
    const text = event.clipboardData?.getData('text/plain');

    if (html) {
      event.preventDefault();
      this.parseHtmlToBlocks(html);
    } else if (text && (text.includes('\n') || text.startsWith('#'))) {
      event.preventDefault();
      this.parseTextToBlocks(text);
    }
  }

  private parseHtmlToBlocks(html: string) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Clean up HTML but keep basic styling (colors, fonts, bold, etc.)
    // We'll traverse and create blocks while preserving the innerHTML of elements that should be rich text
    const newBlocks: ContentBlock[] = [];

    doc.body.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent?.trim();
        if (text) newBlocks.push({ id: this.uid(), type: 'text', content: text });
        return;
      }

      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const el = node as HTMLElement;
      const htmlContent = el.innerHTML.trim();
      if (!htmlContent && !el.textContent?.trim()) return;

      const name = el.nodeName;

      if (name === 'H1') newBlocks.push({ id: this.uid(), type: 'h1', content: htmlContent });
      else if (name === 'H2') newBlocks.push({ id: this.uid(), type: 'h2', content: htmlContent });
      else if (name === 'H3') newBlocks.push({ id: this.uid(), type: 'h3', content: htmlContent });
      else if (name === 'UL' || name === 'OL') {
        const items = Array.from(el.querySelectorAll('li')).map(li => li.innerHTML.trim()).filter(Boolean);
        newBlocks.push({ id: this.uid(), type: 'list', content: items.join('<br>') });
      }
      else if (name === 'PRE' || name === 'CODE') {
        newBlocks.push({ id: this.uid(), type: 'code', content: el.textContent || '', language: 'typescript' });
      }
      else {
        newBlocks.push({ id: this.uid(), type: 'text', content: htmlContent });
      }
    });

    if (newBlocks.length > 0) {
      this.blocks.update(b => [...b, ...newBlocks]);
      this.save();
    }
  }

  private parseTextToBlocks(text: string) {
    const lines = text.split('\n');
    const newBlocks: ContentBlock[] = [];
    let currentCodeBlock: string[] | null = null;

    lines.forEach(line => {
      const trimmed = line.trim();

      // Code block logic (triple backticks)
      if (trimmed.startsWith('```')) {
        if (currentCodeBlock) {
          newBlocks.push({ id: this.uid(), type: 'code', content: (currentCodeBlock as string[]).join('\n'), language: 'typescript' });
          currentCodeBlock = null;
        } else {
          currentCodeBlock = [];
        }
        return;
      }

      if (currentCodeBlock) {
        (currentCodeBlock as string[]).push(line);
        return;
      }

      if (!trimmed) return;

      if (trimmed.startsWith('# ')) newBlocks.push({ id: this.uid(), type: 'h1', content: trimmed.substring(2) });
      else if (trimmed.startsWith('## ')) newBlocks.push({ id: this.uid(), type: 'h2', content: trimmed.substring(3) });
      else if (trimmed.startsWith('### ')) newBlocks.push({ id: this.uid(), type: 'h3', content: trimmed.substring(4) });
      else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        // Heuristic: check if last block was a list to append, otherwise new list
        const lastBlock = newBlocks[newBlocks.length - 1];
        if (lastBlock && lastBlock.type === 'list') {
          lastBlock.content += '\n' + trimmed.substring(2);
        } else {
          newBlocks.push({ id: this.uid(), type: 'list', content: trimmed.substring(2) });
        }
      }
      else {
        newBlocks.push({ id: this.uid(), type: 'text', content: trimmed });
      }
    });

    // Close last code block if open
    if (currentCodeBlock && (currentCodeBlock as string[]).length > 0) {
      newBlocks.push({ id: this.uid(), type: 'code', content: (currentCodeBlock as string[]).join('\n'), language: 'typescript' });
    }

    if (newBlocks.length > 0) {
      this.blocks.update(b => [...b, ...newBlocks]);
      this.save();
    }
  }
}
