const przycisk = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');

przycisk.addEventListener('click', function () {
    const otwarte = menu.classList.toggle('menu--open');
    przycisk.setAttribute('aria-expanded', otwarte);
});

const statusInfo = document.querySelector('#status-tekst');
const spinner = document.querySelector('.spinner-border');
const tabela = document.querySelector('#tabela-cennika');
const poleMax = document.querySelector('#max');
const wykres = document.querySelector('#wykres');

function rysujWykres(uslugi) {
    wykres.textContent = '';

    const szerokosc = 300;
    const wysokoscSlupka = 14;
    const odstep = 24;
    const poczatekX = 0;

    const maksCena = Math.max(...uslugi.map(usluga => usluga.cena), 1);

    uslugi.forEach(function (usluga, index) {
        const y = index * (wysokoscSlupka + odstep);

        const tekst = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        tekst.setAttribute('x', poczatekX);
        tekst.setAttribute('y', y + 12);
        tekst.setAttribute('font-size', '12');
        tekst.setAttribute('fill', '#333');
        tekst.textContent = usluga.nazwa;

        const dlugosc = (usluga.cena / maksCena) * szerokosc;

        const slupek = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        slupek.setAttribute('x', poczatekX);
        slupek.setAttribute('y', y + 16);
        slupek.setAttribute('width', dlugosc);
        slupek.setAttribute('height', wysokoscSlupka);
        slupek.setAttribute('rx', '4');
        slupek.setAttribute('fill', '#4426FF');

        const cena = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        cena.setAttribute('x', dlugosc + 6);
        cena.setAttribute('y', y + 28);
        cena.setAttribute('font-size', '12');
        cena.setAttribute('fill', '#333');
        cena.textContent = usluga.cena + ' zł';

        wykres.append(tekst, slupek, cena);
    });

    wykres.setAttribute('viewBox', `0 0 420 ${uslugi.length * 38 + 5}`);
}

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

async function wczytajUslugi(max = '') {
    spinner.style.display = 'inline-block';
    try {
        const adres = max === ''
            ? 'api.php'
            : 'api.php?max=' + encodeURIComponent(max);

        const odpowiedz = await fetch(adres);

        if (!odpowiedz.ok) {
            throw new Error('HTTP ' + odpowiedz.status);
        }

        const uslugi = await odpowiedz.json();
        pokazTabele(uslugi);
        rysujWykres(uslugi);

        statusInfo.textContent = '';
        spinner.style.display = 'none';
    } catch (blad) {
        statusInfo.textContent = 'Nie udało się wczytać cennika.';
        spinner.style.display = 'none';
    }
}

wczytajUslugi();
let opoznienie;

poleMax.addEventListener('input', function () {
    clearTimeout(opoznienie);

    opoznienie = setTimeout(function () {
        wczytajUslugi(poleMax.value);
    }, 300);
});