import {createComparison, defaultRules} from '../lib/compare.js';

const compare = createComparison(defaultRules);

function parseAmount(value) {
    const trimmed = value?.trim();
    if (!trimmed) return undefined;
    const amount = Number(trimmed.replace(',', '.'));
    return Number.isFinite(amount) ? amount : undefined;
}

export function initFiltering(elements, indexes) {
    Object.entries(indexes).forEach(([elementName, index]) => {
        elements[elementName].append(
            ...Object.values(index).map(name => new Option(name, name))
        );
    });

    return (data, state, action) => {
        if (action?.name === 'clear') {
            const input = action.parentElement.querySelector('input');
            if (input) {
                input.value = '';
                state[action.dataset.field] = '';
            }
        }

        const {seller, totalFrom, totalTo, ...criteria} = state;
        criteria.total = [parseAmount(totalFrom), parseAmount(totalTo)];

        return data.filter(row => (!seller || row.seller === seller) && compare(row, criteria));
    };
}