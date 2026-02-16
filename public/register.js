RegistrationForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            // rejestrowanie udane
            alert(`Zarejestrowano jako: ${email}`);
            console.log('Sesja ustawiona, user:', data);
            window.location.href = '/rent.html';
        } else {
            // logowanie nieudane
            alert(data.error);
        }

    } catch (err) {
        console.error(err);
        alert('Błąd połączenia z serwerem');
    }
});
