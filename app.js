const przycisk = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');

przycisk.addEventListener('click', function () {
    const otwarte = menu.classList.toggle('menu--open');
    przycisk.setAttribute('aria-expanded', otwarte);
});


const statusInfo = document.querySelector('#status');
const tabela = document.querySelector('#tabela-cennika');

function pokazTabele(uslugi) {
    tabela.textContent = '';

    uslugi.forEach(function (usluga) {
        const wiersz = document.createElement('tr');

        const nazwa = document.createElement('td');
        nazwa.textContent = usluga.nazwa;

        const cena = document.createElement('td');
        cena.classList.add('num');
        cena.textContent = 'od ' + usluga.cena + ' zł';

        wiersz.append(nazwa, cena);
        tabela.append(wiersz);
    });
}

async function wczytajUslugi() {
    try {
        const odpowiedz = await fetch('api.php');

        if (!odpowiedz.ok) {
            throw new Error('HTTP ' + odpowiedz.status);
        }

        const uslugi = await odpowiedz.json();
        pokazTabele(uslugi);

        statusInfo.textContent = '';
    } catch (blad) {
        statusInfo.textContent = 'Nie udało się wczytać cennika.';
    }
}

wczytajUslugi();