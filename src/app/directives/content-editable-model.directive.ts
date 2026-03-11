import { Directive, ElementRef, EventEmitter, HostListener, Input, Output, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
    selector: '[appContentEditableModel]',
    standalone: true
})
export class ContentEditableModelDirective implements OnChanges {
    @Input('appContentEditableModel') model: string = '';
    @Output('appContentEditableModelChange') modelChange = new EventEmitter<string>();

    private lastViewModel: string = '';

    constructor(private elRef: ElementRef) { }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['model'] && this.model !== this.lastViewModel) {
            this.lastViewModel = this.model;
            this.refreshView();
        }
    }

    @HostListener('blur')
    @HostListener('keyup')
    onInput() {
        const value = this.elRef.nativeElement.innerHTML;
        this.lastViewModel = value;
        this.modelChange.emit(value);
    }

    private refreshView() {
        this.elRef.nativeElement.innerHTML = this.model || '';
    }
}
