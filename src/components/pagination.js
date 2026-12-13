import {getPages} from '../lib/utils.js';

export function initPagination({pages, fromRow, toRow, totalRows}, createPage) {
    const pageTemplate = pages.firstElementChild.cloneNode(true);
    pages.replaceChildren();

    let pageCount = 1;

    function applyPagination(query, state, action) {
        const limit = state.rowsPerPage;
        let page = state.page;

        switch (action?.name) {
            case 'first':
                page = 1;
                break;
            case 'prev':
                page -= 1;
                break;
            case 'next':
                page = Math.min(page + 1, pageCount);
                break;
            case 'last':
                page = pageCount;
                break;
        }

        return {...query, limit, page: Math.max(1, page)};
    }

    function updatePagination(total, {page, limit}) {
        pageCount = Math.ceil(total / limit);

        const visiblePages = getPages(page, pageCount, 5);
        pages.replaceChildren(...visiblePages.map(pageNumber =>
            createPage(pageTemplate.cloneNode(true), pageNumber, pageNumber === page)
        ));

        fromRow.textContent = total > 0 ? (page - 1) * limit + 1 : 0;
        toRow.textContent = Math.min(page * limit, total);
        totalRows.textContent = total;
    }

    return {applyPagination, updatePagination};
}