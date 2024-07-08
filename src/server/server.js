const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3001;

app.use(cors());

// Function to fetch Amazon items
const getAmazonItems = async (searchQuery, maxPages = 1) => {
  const items = [];
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3',
    'Accept-Language': 'en-US,en;q=0.9',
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

// Endpoint to fetch Amazon items via proxy
app.get('/amazon-items', async (req, res) => {
  const { searchQuery, maxPages } = req.query;
  try {
    const items = await getAmazonItems(searchQuery, maxPages || 1);
    res.json(items);
  } catch (error) {
    console.error('Error fetching Amazon items:', error);
    res.status(500).json({ error: 'Failed to fetch Amazon items' });
  }
});

app.listen(port, () => {
  console.log(`Proxy server listening at http://localhost:${port}`);
});