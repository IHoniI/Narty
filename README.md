# Ski Rental App - System Rezerwacji Nart

Aplikacja typu fullstack do zarządzania wypożyczalnią nart, zbudowana w oparciu o Node.js, Express oraz bazę danych MySQL.

## 📋 Spis treści
* [Wymagania](#wymagania)
* [Instalacja](#instalacja)
* [Uruchomienie](#uruchomienie)

---

## 🛠 Wymagania
Zanim zaczniesz, upewnij się, że masz zainstalowane:
* [Node.js](https://nodejs.org/) (wersja 16.x lub nowsza)
* [MySQL Server](https://www.mysql.com/)
* Menadżer pakietów **npm** (instalowany razem z Node.js)

## 📥 Uruchomienie

1. **Pobierz repozytorium** na swój dysk lub sklonuj je za pomocą Gita.
2. Po pobraniu wejdź do folderu projektu w terminalu i pobierz niezbędne biblioteki (wymienione w package.json)
   ```bash
   npm install
3. Następnie stwórz bazę danych MySQL i plik z konfiguracją bazy w folderze głównym `.env`. plik .env powinien zawierać:
```env
  DB_HOST=localhost
  DB_USER=user
  DB_PASSWORD=haslo
  DB_NAME=nazwa
  PORT=xxxx
```
UWAGA podane dane są przykładowe, należy wpisać własne.

4. Można już uruchomić aplikację, aby to zrobić należy wpisać:
   ```bash
      npm start
   ```

