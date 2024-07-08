import React, { useState } from 'react';
import axios from 'axios';
import cheerio from 'cheerio';

export default function FormTemplate() {
  const [results, setResults] = useState([]);
  const [showForm, setShowForm] = useState(true);

  const getAmazonItems = async (searchQuery, maxPages = 1) => {
    const items = [];
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3',
      'Accept-Language': 'en-US,en;q=0.9',
      'Access-Control-Allow-Origin': '*',
      'Accept-Encoding': 'gzip, deflate, br',
      'Referer': `https://www.amazon.com/s?k=${searchQuery}&page=1`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Connection': 'keep-alive',
      'DNT': '1'
    };

    for (let page = 1; page <= maxPages; page++) {
      const url = `https://www.amazon.com/s?k=${searchQuery}&page=${page}`;
      try {
        const response = await axios.get(url, { headers });
        const $ = cheerio.load(response.data);

        $('.s-result-item').each((index, element) => {
          const title = $(element).find('h2').text().trim();
          const wholePrice = $(element).find('.a-price-whole').first().text().replace(',', '').trim();
          const fractionalPrice = $(element).find('.a-price-fraction').first().text().trim();
          const price = wholePrice && fractionalPrice ? parseFloat(`${wholePrice}${fractionalPrice}`) : null;
          const image = $(element).find('img.s-image').attr('src');
          const itemLink = $(element).find('a.a-link-normal.s-no-outline').attr('href');

          if (title && price && image) {
            items.push({ title, price, image, link: `https://www.amazon.com${itemLink}` });
          }
        });
      } catch (error) {
        console.error(`Error fetching URL: ${url}`);
        console.error(error);
      }
    }
    return items;
  };

  const findCombinations = (categories, budget) => {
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
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const itemsInput = formData.get('items');
    const budget = parseFloat(formData.get('budget'));

    const searchQueries = itemsInput.split(',').map(item => item.trim());

    console.log(searchQueries);
    console.log(budget);

    const categories = [];
    for (const query of searchQueries) {
      const items = await getAmazonItems(query, 1);
      categories.push(items);
    }

    const combos = findCombinations(categories, budget);
    const selectedCombos = combos.slice(0, 10);
    setResults(selectedCombos);
    setShowForm(false);
  };

  const openAllLinks = (combo) => {
    combo.forEach(item => {
      window.open(item.link, '_blank');
    });
  };

  return (
    <>
      {showForm ? (
        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6">  
              <div className="col-span-full">
                <label htmlFor="items" className="block text-sm font-medium leading-6 text-gray-900">
                  Enter Your List of Items
                </label>
                <div className="mt-2">
                  <textarea
                    id="items"
                    name="items"
                    rows={3}
                    className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 pl-2"
                    defaultValue={''}
                  />
                </div>
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="budget" className="block text-sm font-medium leading-6 text-gray-900">
                  Budget
                </label>
                <div className="mt-2">
                  <div className="flex rounded-md shadow-sm ring-1 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md">
                    <input
                      type="text"
                      name="budget"
                      id="budget"
                      autoComplete="budget"
                      className="block flex-1 border-0 bg-transparent py-1.5 pl-1 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 pl-2"
                      placeholder="$"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6 flex items-center justify-center" style={{ marginTop: '15%' }} >
            <button
              type="submit"
              className="rounded-md bg-[#67C6FD] px-10 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67C6FD]"
            >
              Search
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-10">
          {results.map((combo, index) => (
            <div key={index} className="card">
              <h3>Combo {index + 1}</h3>
              {combo.combo.map((item, i) => (
                <div key={i} className="item">
                  <img src={item.image} alt={item.title} />
                  <h4>{item.title}</h4>
                  <p>${item.price.toFixed(2)}</p>
                </div>
              ))}
              <p>Total Price: ${combo.totalPrice.toFixed(2)}</p>
              <button className="buy-button" onClick={() => openAllLinks(combo.combo)}>Buy</button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}