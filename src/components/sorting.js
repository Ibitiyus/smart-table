import {sortCollection, sortMap} from '../lib/sort.js';

export function initSorting(columns) {
    return (data, _state, action) => {
        if (columns.includes(action)) {
            action.dataset.value = sortMap[action.dataset.value];
            columns.forEach(column => {
                if (column !== action) {
                    column.dataset.value = 'none';
                }
            });
        }

        const active = columns.find(column => column.dataset.value !== 'none');
        return sortCollection(data, active?.dataset.field, active?.dataset.value);
    };
}