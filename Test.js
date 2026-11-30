// test.js - sends sample requests to the running server (start server.js first)
// Run with: node test.js   (requires Node 18+ for built-in fetch)

const BASE = 'http://localhost:3000';

// Helper: POST a book and print the response
const addBook = async (book) => {
  const res = await fetch(`${BASE}/add-book`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  });
  console.log('POST /add-book ->', await res.json());
};

// Helper: GET a URL and print the response
const get = async (path) => {
  const res = await fetch(`${BASE}${path}`);
  console.log(`GET ${path} ->`, await res.json());
};

const main = async () => {
  // Valid books (expected: success true on a fresh books.txt)
  await addBook({
    bookName: "Harry Potter and the Philosopher's Stone",
    isbn: '978-0-7475-3269-9',
    author: 'J.K Rowling',
    yearPublished: '1997',
  });
  await addBook({
    bookName: 'Harry Potter and the Chamber of Secrets',
    isbn: '0-7475-3849-2',
    author: 'J.K Rowling',
    yearPublished: '1998',
  });
  await addBook({
    bookName: 'The Little Prince',
    isbn: '978-0156012195',
    author: 'Antoine Saint-Exupery',
    yearPublished: '1943',
  });

  // Invalid: duplicate ISBN (expected: false)
  await addBook({ bookName: 'Dup', isbn: '978-0-7475-3269-9', author: 'X', yearPublished: '2000' });
  // Invalid: empty field (expected: false)
  await addBook({ bookName: '', isbn: '111', author: 'X', yearPublished: '2000' });
  // Invalid: missing field (expected: false)
  await addBook({ bookName: 'No Author', isbn: '222', yearPublished: '2000' });

  // Search tests
  await get('/find-by-isbn-author?isbn=978-0-7475-3269-9&author=J.K+Rowling');
  await get('/find-by-author?author=J.K+Rowling');
};

main().catch(console.error);