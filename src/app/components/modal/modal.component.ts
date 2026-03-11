import { Component, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden transform animate-in slide-in-from-bottom-4 duration-300">
          <!-- Modal Header -->
          <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-800">{{ title() }}</h3>
            <button (click)="close()" class="text-gray-400 hover:text-gray-600 transition-colors">
              <span class="text-2xl">&times;</span>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">{{ label() }}</label>
            <input 
              [(ngModel)]="inputValue" 
              [placeholder]="placeholder()"
              (keyup.enter)="submit()"
              class="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-gray-800"
              #modalInput
            />
          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-4 bg-gray-50 flex justify-end gap-3">
            <button 
              (click)="close()" 
              class="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              (click)="submit()"
              [disabled]="!inputValue()"
              class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    }
  `,
    styles: [`
    :host { display: contents; }
  `]
})
export class ModalComponent {
    isOpen = input<boolean>(false);
    title = input<string>('New Item');
    label = input<string>('Name');
    placeholder = input<string>('Enter name...');
    initialValue = input<string>('');

    confirmed = output<string>();
    closed = output<void>();

    inputValue = signal<string>('');

    constructor() {
        effect(() => {
            if (this.isOpen()) {
                this.inputValue.set(this.initialValue() || '');
            }
        });
    }

    close() {
        this.inputValue.set('');
        this.closed.emit();
    }

    submit() {
        if (this.inputValue().trim()) {
            this.confirmed.emit(this.inputValue().trim());
        }
    }
}
