const BASE_URL = 'https://webinars.webdev.education-services.ru/sp7-api';

async function fetchJSON(url, options) {
    const response = await fetch(url, options);

    if (!response.ok) {
        throw new Error(`Ошибка запроса: HTTP ${response.status}`);
    }

    return response.json();
}

export function initData(baseUrl = BASE_URL) {
    const apiUrl = baseUrl.replace(/\/+$/, '');
    let indexesPromise;
    let lastQuery;
    let lastResult;

    function getIndexes() {
        indexesPromise ??= Promise.all([
            fetchJSON(`${apiUrl}/sellers`),
            fetchJSON(`${apiUrl}/customers`)
        ]).then(([sellers, customers]) => ({sellers, customers}))
            .catch(error => {
                indexesPromise = undefined;
                throw error;
            });

        return indexesPromise;
    }

    async function getRecords(query, isUpdated = false) {
        const params = new URLSearchParams(query);
        params.sort();
        const nextQuery = params.toString();

        if (!isUpdated && nextQuery === lastQuery) {
            return lastResult;
        }

        const {sellers, customers} = await getIndexes();
        const records = await fetchJSON(
            `${apiUrl}/records?${nextQuery}`,
            isUpdated ? {cache: 'reload'} : undefined
        );

        const result = {
            total: records.total,
            items: records.items.map(item => ({
                id: item.receipt_id,
                date: item.date,
                seller: sellers[item.seller_id],
                customer: customers[item.customer_id],
                total: item.total_amount
            }))
        };

        lastQuery = nextQuery;
        lastResult = result;
        return result;
    }

    return {getIndexes, getRecords};
}