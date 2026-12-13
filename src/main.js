import './fonts/ys-display/fonts.css';
import './style.css';

import {initData} from './data.js';
import {processFormData} from './lib/utils.js';
import {initTable} from './components/table.js';
import {initSearching} from './components/searching.js';
import {initFiltering} from './components/filtering.js';
import {initSorting} from './components/sorting.js';
import {initPagination} from './components/pagination.js';

const api = initData();
let renderVersion = 0;

function collectState() {
    const state = processFormData(new FormData(sampleTable.container));

    return {
        ...state,
        rowsPerPage: Number.parseInt(state.rowsPerPage, 10),
        page: Number.parseInt(state.page ?? '1', 10)
    };
}

async function render(action) {
    const version = ++renderVersion;
    const state = collectState();
    let query = applySearching({}, state, action);
    query = applyFiltering(query, state, action);
    query = applySorting(query, state, action);
    query = applyPagination(query, state, action);

    errorMessage.hidden = true;

    try {
        let result = await api.getRecords(query);
        if (version !== renderVersion) return;

        let lastPage = Math.max(1, Math.ceil(result.total / query.limit));

        // После фильтрации или изменения данных выбранная страница может исчезнуть.
        while (result.total > 0 && query.page > lastPage) {
            query = {...query, page: lastPage};
            result = await api.getRecords(query);
            if (version !== renderVersion) return;

            lastPage = Math.max(1, Math.ceil(result.total / query.limit));
        }

        updatePagination(result.total, query);
        sampleTable.render(result.items);
    } catch (error) {
        if (version === renderVersion) {
            showError(error);
        }
    }
}

function showError(error) {
    errorMessage.textContent = `Не удалось загрузить данные. ${error.message}`;
    errorMessage.hidden = false;
}

const sampleTable = initTable({
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination']
}, render);

const applySearching = initSearching('search');
const {applyFiltering, updateIndexes} = initFiltering(sampleTable.filter.elements);
const {sortByDate, sortByTotal} = sampleTable.header.elements;
const applySorting = initSorting([sortByDate, sortByTotal]);

const {applyPagination, updatePagination} = initPagination(
    sampleTable.pagination.elements,
    (element, page, isCurrent) => {
        const input = element.querySelector('input');
        input.value = page;
        input.defaultChecked = page === 1;
        input.checked = isCurrent;
        element.querySelector('span').textContent = page;
        return element;
    }
);

const appRoot = document.querySelector('#app');
const errorMessage = document.createElement('p');
errorMessage.setAttribute('role', 'alert');
errorMessage.hidden = true;
appRoot.append(errorMessage);

async function init() {
    const {sellers} = await api.getIndexes();
    updateIndexes({searchBySeller: sellers});
    appRoot.append(sampleTable.container);
}

init().then(() => render()).catch(showError);