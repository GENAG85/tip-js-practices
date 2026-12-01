import express from "express";
const app = express();
const books = [{ id: 3, title: "JavaScript" }];
app.get("/books/:id", (req, res) => {
  const book = books.find(item => item.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: "Книга не найдена" });
  res.json(book);
});
app.listen(5510, "127.0.0.1", () => console.log("http://127.0.0.1:5510/books/3"));
