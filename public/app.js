// Pobieramy referencję do formularza
const loginForm = document.getElementById('loginForm');

loginForm.addEventListener('submit', function(event) {
    // Zapobiega przeładowaniu strony po kliknięciu przycisku
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
});