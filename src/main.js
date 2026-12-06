import './fonts/ys-display/fonts.css';
import './style.css';

import {data as sourceData} from './data/dataset_1.js';
import {initData} from './data.js';
import {processFormData} from './lib/utils.js';
import {initTable} from './components/table.js';
import {initSearching} from './components/searching.js';
import {initFiltering} from './components/filtering.js';
import {initSorting} from './components/sorting.js';
import {initPagination} from './components/pagination.js';

const {data, sellers} = initData(sourceData);

function collectState() {
    const state = processFormData(new FormData(sampleTable.container));

    return {
        ...state,
        rowsPerPage: Number.parseInt(state.rowsPerPage, 10),
        page: Number.parseInt(state.page ?? '1', 10)
    };
}

function render(action) {
    const state = collectState();
    let result = applySearching(data, state, action);
    result = applyFiltering(result, state, action);
    result = applySorting(result, state, action);
    result = applyPagination(result, state, action);
    sampleTable.render(result);
}

const sampleTable = initTable({
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination']
}, render);

const applySearching = initSearching('search');
const applyFiltering = initFiltering(sampleTable.filter.elements, {searchBySeller: sellers});
const {sortByDate, sortByTotal} = sampleTable.header.elements;
const applySorting = initSorting([sortByDate, sortByTotal]);
const applyPagination = initPagination(sampleTable.pagination.elements, (el, page, isCurrent) => {
    const input = el.querySelector('input');
    input.value = page;
    input.defaultChecked = page === 1;
    input.checked = isCurrent;
    el.querySelector('span').textContent = page;
    return el;
});

document.querySelector('#app').append(sampleTable.container);
render();