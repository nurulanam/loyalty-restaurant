import scene from './cafe-separator.svg?raw';
// A short counter-to-table route sized to the empty state, not the header.
export const emptyCafe=`<div class="empty-cafe" aria-hidden="true">${scene.replace('class="dining-table" x="18%"','class="dining-table receiving" x="52%"')}</div>`;
