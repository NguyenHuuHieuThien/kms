import { Directive, ElementRef, HostListener, AfterViewInit } from '@angular/core';

@Directive({
    selector: 'textarea[appAutoExpand]',
    standalone: true
})
export class AutoExpandDirective implements AfterViewInit {
    constructor(private el: ElementRef) { }

    @HostListener('input')
    onInput() {
        this.expand();
    }

    ngAfterViewInit() {
        // Initial expansion after view is ready
        setTimeout(() => this.expand(), 0);
    }

    private expand() {
        const textarea = this.el.nativeElement as HTMLTextAreaElement;
        textarea.style.height = 'auto';
        textarea.style.height = `${textarea.scrollHeight}px`;
    }
}
