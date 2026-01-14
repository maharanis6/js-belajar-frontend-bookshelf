const books = [];
const added_book = 'added_book';
let editTargetId = null;
const STORAGE_KEY = 'BOOKSHELF_APPS';
const SAVE_EVENT = 'saved-data';

function isStorageExist() {
  if (typeof Storage === undefined) {
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVE_EVENT));
  }
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data !== null) {
    for (const book of data) {
      books.push(book);
    }
  }
  document.dispatchEvent(new Event(added_book));
}

function generateId() {
  return +new Date();
}
function generatebook(title, author, year, id, isComplete) {
  return {
    id,
    title,
    author,
    year,
    isComplete,
  };
}

function findBook(bookId) {
  for (const book of books) {
    if (book.id === bookId) {
      return book;
    }
  }
  return null;
}

function findBookIndex(bookId) {
  for (const index in books) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

function makeBookElement(bookObject) {
  const bookContainer = document.createElement('div');
  bookContainer.setAttribute('data-bookid', bookObject.id);
  bookContainer.setAttribute('data-testid', 'bookItem');

  const bookFormTitle = document.createElement('h3');
  bookFormTitle.setAttribute('data-testid', 'bookItemTitle');
  bookFormTitle.innerText = bookObject.title;

  const bookFormAuthor = document.createElement('p');
  bookFormAuthor.setAttribute('data-testid', 'bookItemAuthor');
  bookFormAuthor.innerText = `Penulis: ${bookObject.author}`;

  const bookFormYear = document.createElement('p');
  bookFormYear.setAttribute('data-testid', 'bookItemYear');
  bookFormYear.innerText = `Tahun: ${bookObject.year}`;

  const bookContainerButton = document.createElement('div');

  const bookItemIsCompleteButton = document.createElement('button');
  bookItemIsCompleteButton.setAttribute('data-testid', 'bookItemIsCompleteButton');

  //Selesai dan belum  selesai
  if (bookObject.isComplete) {
    bookItemIsCompleteButton.innerText = 'Belum selesai dibaca';
    bookItemIsCompleteButton.addEventListener('click', function () {
      undoBookFromComplete(bookObject.id);
    });
  } else {
    bookItemIsCompleteButton.innerText = 'Selesai dibaca';
    bookItemIsCompleteButton.addEventListener('click', function () {
      addBookToComplete(bookObject.id);
    });
  }

  //hapus
  const bookItemDeleteButton = document.createElement('button');
  bookItemDeleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  bookItemDeleteButton.innerText = 'Hapus Buku';
  bookItemDeleteButton.addEventListener('click', function () {
    bookItemDelete(bookObject.id);
  });

  //edit
  const bookItemEditButton = document.createElement('button');
  bookItemEditButton.setAttribute('data-testid', 'bookItemEditButton');
  bookItemEditButton.innerText = 'Edit Buku';
  bookItemEditButton.addEventListener('click', function () {
    startEditBook(bookObject.id);
  });

  bookContainerButton.append(bookItemIsCompleteButton, bookItemDeleteButton, bookItemEditButton);
  bookContainer.append(bookFormTitle, bookFormAuthor, bookFormYear, bookContainerButton);
  return bookContainer;
}

function renderBooks(booksToRender) {
  const incompletedBook = document.getElementById('incompleteBookList');
  incompletedBook.innerHTML = '';

  const completedBook = document.getElementById('completeBookList');
  completedBook.innerHTML = '';

  for (const book of booksToRender) {
    if (book.isComplete) {
      completedBook.append(makeBookElement(book));
    } else {
      incompletedBook.append(makeBookElement(book));
    }
  }
}

function addBook() {
  if (editTargetId !== null) {
    submitEditBook();
    return;
  }

  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = Number(document.getElementById('bookFormYear').value);
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  const generateID = generateId();
  const bookObject = generatebook(title, author, year, generateID, isComplete);
  books.push(bookObject);

  document.dispatchEvent(new Event('added_book'));
  saveData();
  document.getElementById('bookForm').reset();
}

function addBookToComplete(bookId) {
  const bookToComplete = findBook(bookId);
  if (bookToComplete == null) return;
  bookToComplete.isComplete = true;
  document.dispatchEvent(new Event('added_book'));
  saveData();
}

function undoBookFromComplete(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget == null) return;
  bookTarget.isComplete = false;
  document.dispatchEvent(new Event('added_book'));
  saveData();
}

function bookItemDelete(bookId) {
  const bookTarget = findBookIndex(bookId);
  if (bookTarget === -1) return;
  books.splice(bookTarget, 1);
  document.dispatchEvent(new Event('added_book'));
  saveData();
}

document.addEventListener('DOMContentLoaded', function () {
  const submitForm = document.getElementById('bookForm');
  submitForm.addEventListener('submit', function (event) {
    event.preventDefault();
    addBook();
  });

  const searchForm = document.getElementById('searchBook');
  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    searchBook();
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

document.addEventListener(added_book, function () {
  renderBooks(books);
});

document.addEventListener(SAVE_EVENT, function () {
  console.log(localStorage.getItem(STORAGE_KEY));
});

//pencarian
function searchBook() {
  const searchInput = document.getElementById('searchBookTitle').value;
  const filteredBooks = books.filter((book) => book.title.toLowerCase().includes(searchInput.toLowerCase()));
  renderBooks(filteredBooks);

  if (filteredBooks.length > 0) {
    const firstBookId = filteredBooks[0].id;
    const firstBookElement = document.querySelector(`[data-bookid="${firstBookId}"]`);
    if (firstBookElement) {
      firstBookElement.scrollIntoView({ behavior: 'smooth' });
    }
  }
}

//edit
function startEditBook(bookId) {
  const bookToEdit = findBook(bookId);
  if (bookToEdit == null) return;

  document.getElementById('bookForm').scrollIntoView({ behavior: 'smooth' });

  document.getElementById('bookFormTitle').value = bookToEdit.title;
  document.getElementById('bookFormAuthor').value = bookToEdit.author;
  document.getElementById('bookFormYear').value = bookToEdit.year;

  document.getElementById('bookFormIsComplete').checked = bookToEdit.isComplete;

  editTargetId = bookId;
  document.getElementById('bookFormSubmit').innerText = 'Simpan Perubahan';
}

function submitEditBook() {
  const bookToEdit = findBook(editTargetId);
  if (bookToEdit == null) return;

  bookToEdit.title = document.getElementById('bookFormTitle').value;
  bookToEdit.author = document.getElementById('bookFormAuthor').value;
  bookToEdit.year = Number(document.getElementById('bookFormYear').value);

  bookToEdit.isComplete = document.getElementById('bookFormIsComplete').checked;

  document.dispatchEvent(new Event('added_book'));
  saveData();

  editTargetId = null;

  const submitButton = document.getElementById('bookFormSubmit');
  submitButton.innerHTML = 'Masukkan Buku ke rak <span>Belum selesai dibaca</span>';
  document.getElementById('bookForm').reset();
}
