import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class SearchService {
    isSearchOpen = signal(false);

    toggleSearch() {
        this.isSearchOpen.update(v => !v);
    }

    openSearch() {
        this.isSearchOpen.set(true);
    }

    closeSearch() {
        this.isSearchOpen.set(false);
    }
}
