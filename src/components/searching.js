import {createComparison, rules} from '../lib/compare.js';

export function initSearching(searchField) {
    const compare = createComparison(
        ['skipEmptyTargetValues'],
        [rules.searchMultipleFields(searchField, ['date', 'customer', 'seller'], false)]
    );

    return (data, state) => {
        const target = {[searchField]: state[searchField]};
        return data.filter(row => compare(row, target));
    };
}