const axios = require('axios');
const cheerio = require('cheerio');
const _ = require('lodash');

async function getAmazonItems(searchQuery, maxPages = 1) {
    const items = [];
    const headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Referer': 'https://www.amazon.com/s?k=${searchQuery}&page=${page}',
        'Connection': 'keep-alive',
        'DNT': '1'
    };

    for (let page = 1; page <= maxPages; page++) {
        const url = `https://www.amazon.com/s?k=${searchQuery}&page=${page}`;
        const response = await axios.get(url, { headers });
        const $ = cheerio.load(response.data); 

        $('.s-result-item').each((index, element) => {
            const title = $(element).find('h2').text().trim();
            const wholePrice = $(element).find('.a-price-whole').first().text().replace(',', '').trim();
            const fractionalPrice = $(element).find('.a-price-fraction').first().text().trim();
            const price = wholePrice && fractionalPrice ? parseFloat(`${wholePrice}${fractionalPrice}`) : null;  
            const image = $(element).find('img.s-image').attr('src');
            
            if (title && price && image) {
                items.push({ title, price, image });
            }
        });
    }
    return items;
}

function findCombinations(categories, budget) {
    const combos = [];
    const combinations = (arrays, size, prefix = []) => {
        if (prefix.length === size) {
            const totalPrice = prefix.reduce((sum, item) => sum + item.price, 0);
            if (totalPrice <= budget) {
                combos.push({ combo: prefix, totalPrice });
            }
            return;
        }

        for (let i = 0; i < arrays[prefix.length].length; i++) {
            combinations(arrays, size, [...prefix, arrays[prefix.length][i]]);
        }
    };

    const size = categories.length;
    combinations(categories, size);
    return combos;
}

function getRandomUniqueCombos(combos, numberOfCombos) {
    for (let i = combos.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [combos[i], combos[j]] = [combos[j], combos[i]];
    }
}


(async () => {
    const searchQueries = ['pickleball', 'headphone', 'mouse'];
    const budget = 1000.00;
    const categories = [];

    for (const query of searchQueries) {
        const items = await getAmazonItems(query, 1);
        categories.push(items);
    }

    const combos = findCombinations(categories, budget);
    const selectedCombos = combos.slice(0, 10);

    selectedCombos.forEach(combo => {
        console.log(`Combo:`);
        combo.combo.forEach(item => {
            console.log(`Title: ${item.title}, Price: $${item.price.toFixed(2)}, Image: ${item.image}`);
        });
        console.log(`Total Price: $${combo.totalPrice.toFixed(2)}`);
        console.log('---');
    });
})();