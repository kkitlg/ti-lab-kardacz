const formularz = document.querySelector('#formularz-uslugi');
const tabela = document.querySelector('#lista-uslug');
const komunikat = document.querySelector('#komunikat');

formularz.addEventListener('submit', async function (e) {
    e.preventDefault();

    const nazwa = document.querySelector('#nazwa').value.trim();
    const cena = document.querySelector('#cena').value;

    try {
        const odpowiedz = await fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nazwa: nazwa,
                cena: cena
            })
        });

        const dane = await odpowiedz.json();

        if (!odpowiedz.ok) {
            throw new Error(dane.blad || 'Nie udało się dodać usługi.');
        }

        const wiersz = document.createElement('tr');

        const id = document.createElement('td');
        id.textContent = dane.id;

        const nazwaKomorka = document.createElement('td');
        nazwaKomorka.textContent = dane.nazwa;

        const cenaKomorka = document.createElement('td');
        cenaKomorka.textContent = dane.cena;

        const akcje = document.createElement('td');

        const przyciskUsun = document.createElement('button');
        przyciskUsun.type = 'button';
        przyciskUsun.className = 'btn btn-danger btn-sm usun-usluge';
        przyciskUsun.textContent = 'Usuń';
        przyciskUsun.dataset.id = dane.id;

        akcje.append(przyciskUsun);

        wiersz.append(id, nazwaKomorka, cenaKomorka, akcje);
        tabela.append(wiersz);

        formularz.reset();
        komunikat.textContent = 'Usługa została dodana.';
        komunikat.className = 'alert alert-success';

    } catch (blad) {
        komunikat.textContent = blad.message;
        komunikat.className = 'alert alert-danger';
    }
});

tabela.addEventListener('click', async function (e) {
    const przycisk = e.target.closest('.usun-usluge');

    if (!przycisk) {
        return;
    }

    const id = przycisk.dataset.id;

    try {
        const odpowiedz = await fetch('api.php?id=' + id, {
            method: 'DELETE'
        });

        if (!odpowiedz.ok) {
            throw new Error('Nie udało się usunąć usługi.');
        }

        przycisk.closest('tr').remove();

        komunikat.textContent = 'Usługa została usunięta.';
        komunikat.className = 'alert alert-success';

    } catch (blad) {
        komunikat.textContent = blad.message;
        komunikat.className = 'alert alert-danger';
    }
});