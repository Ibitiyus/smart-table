import {sortMap} from '../lib/sort.js';

export function initSorting(columns) {
    return (query, _state, action) => {
        if (columns.includes(action)) {
            action.dataset.value = sortMap[action.dataset.value];

            columns.forEach(column => {
                if (column !== action) {
                    column.dataset.value = 'none';
                }
            });
        }

        const active = columns.find(column => column.dataset.value !== 'none');

        if (!active) {
            return query;
        }

        const {field, value} = active.dataset;
        return {...query, sort: `${field}:${value}`};
    };
}