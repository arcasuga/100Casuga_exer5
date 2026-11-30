import express from 'express';
import fs from 'fs';

const app = express();
const PORT = 3000;
const FILE = 'books.txt';

app.use(express.json());

const isValidField = (value) =>
  typeof value === 'string' && value.trim() !== '' && !/[,\r\n]/.test(value);

// Read books.txt and convert every line into a book object
const readBooks = () => {
  if (!fs.existsSync(FILE)) return [];
  return fs
    .readFileSync(FILE, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => {
      const [bookName, isbn, author, yearPublished] = line.split(',');
      return { bookName, isbn, author, yearPublished };
    });
};

// Case-insensitive
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// 1. POST add-book
app.post('/add-book', (req, res) => {
  const { bookName, isbn, author, yearPublished } = req.body || {};

  // All four fields must exist and be non-empty strings
  if (![bookName, isbn, author, yearPublished].every(isValidField)) {
    return res.send({ success: false });
  }

  // ISBN must be unique
  if (readBooks().some((book) => book.isbn === isbn.trim())) {
    return res.send({ success: false });
  }

  try {
    fs.appendFileSync(
      FILE,
      `${bookName.trim()},${isbn.trim()},${author.trim()},${yearPublished.trim()}\n`
    );
    res.send({ success: true });
  } catch (err) {
    res.send({ success: false });
  }
});

// 2. GET find-by-isbn-author
app.get('/find-by-isbn-author', (req, res) => {
  const { isbn, author } = req.query;
  if (!isbn || !author) return res.send([]);

  const results = readBooks().filter(
    (book) => book.isbn === isbn.trim() && same(book.author, author)
  );
  res.send(results);
});

// 3. GET find-by-author
app.get('/find-by-author', (req, res) => {
  const { author } = req.query;
  if (!author) return res.send([]);

  res.send(readBooks().filter((book) => same(book.author, author)));
});

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));