const express = require("express");
const fs = require("fs");
const app = express();
const PORT = 3000;

app.use(express.json());

const FILE_PATH = "./books.json";

// Helper: read JSON file safely
function readBooks() {
  try {
    const data = fs.readFileSync(FILE_PATH, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading file:", error);
    return [];
  }
}

// Helper: write JSON file safely
function writeBooks(books) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(books, null, 2));
  } catch (error) {
    console.error("Error writing file:", error);
  }
}

// ✅ GET /books → return all books
app.get("/books", (req, res) => {
  const books = readBooks();
  res.json(books);
});

// ✅ BONUS: GET /books/available → return only available books
app.get("/books/available", (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter((b) => b.available);
  res.json(availableBooks);
});

// ✅ POST /books → add a new book
app.post("/books", (req, res) => {
  const { title, author, available } = req.body;

  if (!title || !author || typeof available !== "boolean") {
    return res.status(400).json({ error: "Invalid input data" });
  }

  const books = readBooks();
  const newId = books.length > 0 ? books[books.length - 1].id + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

// ✅ PUT /books/:id → update a book
app.put("/books/:id", (req, res) => {
  const { id } = req.params;
  const { title, author, available } = req.body;
  const books = readBooks();

  const bookIndex = books.findIndex((b) => b.id === parseInt(id));
  if (bookIndex === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (title !== undefined) books[bookIndex].title = title;
  if (author !== undefined) books[bookIndex].author = author;
  if (available !== undefined) books[bookIndex].available = available;

  writeBooks(books);
  res.json(books[bookIndex]);
});

// ✅ DELETE /books/:id → remove a book
app.delete("/books/:id", (req, res) => {
  const { id } = req.params;
  const books = readBooks();

  const bookIndex = books.findIndex((b) => b.id === parseInt(id));
  if (bookIndex === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  const deletedBook = books.splice(bookIndex, 1);
  writeBooks(books);

  res.json({ message: "Book deleted successfully", book: deletedBook[0] });
});

// Start the server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
