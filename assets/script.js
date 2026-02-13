const divPersonagens = document.getElementById('personagens');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const modalFechar = document.getElementById('modalFechar');
const btnBuscar = document.getElementById("btnBuscar");

const paginacao = document.getElementById("pagination");
paginacao.classList.add("hidden");

const page = document.getElementById("page");
const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");


let ultimaLista = [];

let termoAtual = ""
let paginaAtual = 1
let temProxima = false
let temAnterior = false

modalFechar.addEventListener('click', fecharModal);

btnBuscar.addEventListener('click', async function() {
    const nome = document.getElementById("caixaBusca").value.trim();

    if (!nome) {
        divPersonagens.innerHTML = "<p>Digite um nome válido</p>";
        return;
    }

    termoAtual = nome.trim()
    paginaAtual = 1

    paginacao.classList.add("hidden");

    executarBusca()
});

btnNext.addEventListener('click', function () {
    if (!temProxima) {

        return;
    }
    btnNext.classList.remove("hidden");

    paginaAtual += 1;
    executarBusca();
});

btnPrev.addEventListener('click', function () {
    if (!temAnterior) {
        return;
    }

    btnNext.classList.add("hidden");

    paginaAtual -= 1;
    executarBusca();
});

document.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    const nome = document.getElementById("caixaBusca").value.trim();

    if (!nome) {
        divPersonagens.innerHTML = "<p>Digite um nome válido</p>";
        return;
    }

    termoAtual = nome.trim()
    paginaAtual = 1

    paginacao.classList.add("hidden");

    executarBusca()
  }
});

divPersonagens.addEventListener('click', function(event) {
  const card = event.target.closest('.card');
  if (!card) return;

  const index = Number(card.dataset.index);
  const personagem = ultimaLista[index];
  if (!personagem) return;

  abrirModal(personagem);
});

modal.addEventListener('click', function (event) {
  if (event.target === modal) {
    fecharModal();
  }
});

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') {
    fecharModal();
  }
});

async function buscarPersonagens(nome, pagina) {
    const url = `https://rickandmortyapi.com/api/character/?name=${encodeURIComponent(nome)}&page=${pagina}`;
    console.log("FETCH:", url);
    const response = await fetch(url);
    
    if (!response.ok) {
        return null;
    }

    const data = await response.json();

    return { results: data.results, info: data.info}
}

function criarCard(personagem, index) {
    return `<article class="card" data-index="${index}">
        <img src="${personagem.image}" alt="Foto de ${personagem.name}">
        <div class="info">
            <h2 class="nome">${personagem.name}</h2>
            <div class="badges">
            <span class="badge ${personagem.status}">Status: ${personagem.status}</span>
            <span class="badge">Espécie: ${personagem.species}</span>
            </div>
        </div>
        </article> `;
}

function abrirModal(personagem) {

    modalFechar.focus();

    modalBody.innerHTML = `
        <img src="${personagem.image}" alt="Foto de ${personagem.name}">
        <table>
            <span id="nomeModal">${personagem.name}</span>
            <tr>
                <td class="primeira">Status:</td>
                <td>${personagem.status}</td>
            </tr>
            <tr>
                <td class="primeira">Espécie: </td>
                <td>${personagem.species}</td>
            </tr>
            <tr>
                <td class="primeira">Gênero: </td>
                <td>${personagem.gender}</td>
            </tr>
            <tr>
                <td class="primeira">Origem: </td>
                <td>${personagem.origin.name}</td>
            </tr>
        </table>
    `;

    modal.classList.remove('hidden');
}

function fecharModal() {
    modal.classList.add('hidden');
}

function renderizarPersonagens(lista) {
    divPersonagens.innerHTML = '';

    let listaPersonagens = "";

    for (let i = 0; i < lista.length; i++) {
        const personagem = lista[i];

        listaPersonagens += criarCard(personagem, i);
    }

    divPersonagens.innerHTML = listaPersonagens;
    ultimaLista = lista;
}

async function executarBusca() {
    const data = await buscarPersonagens(termoAtual, paginaAtual);

    if (!data) { 

        divPersonagens.innerHTML = "Personagem não encontrado";
        page.textContent = "";
        btnPrev.disabled = true; btnNext.disabled = true;
        
        paginacao.classList.add("hidden");

        return; 
    }

    const { results, info } = data

    renderizarPersonagens(results);

    temProxima = Boolean(info.next);
    temAnterior = Boolean(info.prev);

    page.textContent = `Página: ${paginaAtual}`;

    if(!temAnterior) {
        btnPrev.classList.add("hidden");
    } else {
        btnPrev.classList.remove("hidden");
    }

    if(!temProxima) {
        btnNext.classList.add("hidden");
    } else {
        btnNext.classList.remove("hidden");
    }

    btnPrev.disabled = !temAnterior;
    btnNext.disabled = !temProxima;

    paginacao.classList.remove("hidden");
}