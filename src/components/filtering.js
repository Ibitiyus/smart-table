export function initFiltering(elements) {
    function updateIndexes(indexes) {
        Object.entries(indexes).forEach(([elementName, index]) => {
            const select = elements[elementName];
            const selectedValue = select.value;
            const emptyOptions = Array.from(select.options).filter(option => option.value === '');
            const options = Object.values(index).map(name => new Option(name, name));

            select.replaceChildren(...emptyOptions, ...options);
            select.value = options.some(option => option.value === selectedValue)
                ? selectedValue
                : '';
        });
    }

    function applyFiltering(query, _state, action) {
        if (action?.name === 'clear') {
            const input = action.parentElement.querySelector('input');
            if (input) {
                input.value = '';
            }
        }

        const filters = {};

        for (const element of Object.values(elements)) {
            if (!['INPUT', 'SELECT'].includes(element.tagName)) continue;

            let value = element.value.trim();

            if (element.name === 'totalFrom' || element.name === 'totalTo') {
                value = value.replace(',', '.');
                if (!Number.isFinite(Number(value))) continue;
            }

            if (value) {
                filters[`filter[${element.name}]`] = value;
            }
        }

        return {...query, ...filters};
    }

    return {applyFiltering, updateIndexes};
}