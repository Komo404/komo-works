// 
// Carrega informações no HTML dinamicamente, baseado no URL e no idioma selecionado.
// Usa SPA para navegar sem recarregar a página
//

import translations from './data/translations.json' with { type: 'json' };
import games from './data/games.json' with { type: 'json' };
import mods from './data/mods.json' with { type: 'json' };
import softwares from './data/softwares.json' with { type: 'json' };
import models from './data/models.json' with { type: 'json' };
import { IMAGES_BASE_URL } from './image-assets.js';

export const languageState = { current: "en" };
export let currentLanguage = languageState.current;

const pages = document.querySelectorAll("main > section");

const gamesData = buildData(games, "games");
const modsData = buildData(mods, "mods");
const softwaresData = buildData(softwares, "softwares");
const modelsData = buildData(models, "models");

function buildData(data, type)
{
    return data.map(item => ({
        ...item, // Copia o objeto inteiro
        images: buildImages(type, item.id, item.imagesCount)
    }));
}

function buildImages(type, id, imageCount) 
{
    const imagePath = `${IMAGES_BASE_URL}${type}/${id}/${id}`;
    const card = `${imagePath}-card.jpg`;
  
    const images = [];

    for (let i = 1; i <= imageCount; i++)
    {
        images.push(`${imagePath}-${i}.jpg`);
    }

    return { card, images };
}

function changeURL(path, replaceHistory = false)
{
    path = path || ""; // Evita que path não seja string
    path = path.replace(/^\/+/, ""); // Remove a primeira barra

    const parts = path.split("/");

    if (parts[0] === "en" || parts[0] === "pt-br")
    {
        parts.shift();
        path = parts.join("/"); 
    }

    const fullPath = currentLanguage + "/" + path  || "";
    const newUrl = `/${fullPath}`;
    
    if (window.location.pathname !== newUrl)
    {
        if (replaceHistory)
            history.replaceState({}, "", newUrl);
        else
            history.pushState({}, "", newUrl);
    }

    changePage(path);
}

function changePage(path)
{
    const pathparts = path.split("/");
    const base = pathparts[0] || "";
    const id = pathparts[1] || null;

    const websitePages = {
        "": "homepage",
        games: id ? "custom-view" : "games",
        softwares: id ? "custom-view" : "softwares",
        models: id ? "model-view" : "models",
        contact: "contact",
        animations: "animations"
    };

    const pageId = websitePages[base] ?? "homepage";

    // Esconde todas as páginas
    pages.forEach(page =>
    {
        page.classList.remove("page-active");
        page.classList.add("page-hidden");
    });

    // Limpa as páginas de detalhes
    ["game-view", "custom-view", "model-view"].forEach(id =>
    {
        const element = document.getElementById(id);
        if (element) element.innerHTML = "";
    });

    // Mostra a página correta
    const page = document.getElementById(pageId);
    if (page)
    {
        page.classList.remove("page-hidden");
        page.classList.add("page-active");
    }

    // Carrega conteúdo
    switch (base)
    {
        case "games":
            if (id)
                loadCustomView(id);
            else {
                loadGamesGrid();
                loadModsGrid();
            }
            break;     
        case "softwares":
            if (id)
            {
                if (id == "namastream")
                {
                    loadCustomView(id);
                }
                else {
                    loadSoftwareDetails(id);
                }
            }
            else
            {
                loadSoftwaresGrid();
            }
            break;

        case "models":
            if (id)
                loadModelDetails(id);
            else
                loadModelsGrid();
            break;
    }
}

function loadGamesGrid()
{
    const grid = document.getElementById("games-grid");
    grid.innerHTML = "";

    gamesData.forEach(element => {
        const card = `
        <a href="games/${element.id}" class="card-game" data-route>
            <img src="${element.images.card}" alt="${element.name} Preview">
            <div class="card-game-info">
                <h3 class="game-title">${element.name}</h3>
                <span class="game-status">${element.status}</span>
            </div>
        </a>`

        grid.innerHTML += card;
    });
}

function loadModsGrid()
{
    const grid = document.getElementById("mods-grid");
    grid.innerHTML = "";

    modsData.forEach(element => {
        const card = `
        <a href="games/${element.id}" class="card-game" data-route>
            <img src="${element.images.card}" alt="${element.name} Preview">
            <div class="card-game-overlay">
            <span class="game-status">${element.status}</span>
            <h3 class="game-title">${element.name}</h3>
            </div>
        </a>`

        grid.innerHTML += card;
    });
}

let selectedSoftwareStatus = "all";
let selectedSoftwareTech = "all";
let selectedSoftwareSort = "default";

function getSoftwareTags(stack)
{
    if (!stack) return [];

    const tags = [];
    stack.split(",").forEach(tag => {
        const cleanTag = tag.trim();
        if (cleanTag) tags.push(cleanTag);
    });

    return tags;
}

function loadSoftwareFilters()
{
    const lang = translations[currentLanguage];
    const tabs = document.querySelectorAll("#softwares-filters .softwares-tab");
    const techSelect = document.getElementById("softwares-tech-filter");
    const sortSelect = document.getElementById("softwares-sort");

    // Abas de status
    tabs.forEach(tab => {
        const status = tab.dataset.status;
        const count = status === "all" ? softwaresData.length : softwaresData.filter(item => item.status === status).length;

        tab.querySelector(".tab-count").textContent = count;

        if (selectedSoftwareStatus === status) {
            tab.classList.add("is-active");
        } else {
            tab.classList.remove("is-active");
        }

        tab.onclick = () => {
            selectedSoftwareStatus = status;
            loadSoftwaresGrid();
        };
    });

    // Filtro de tecnologia
    const techs = [];
    softwaresData.forEach(item => {
        getSoftwareTags(item.stack).forEach(tag => {
            if (!techs.includes(tag)) {
                techs.push(tag);
            }
        });
    });

    techSelect.innerHTML = `<option value="all">${lang.software_all}</option>`;

    techs.forEach(tech => {
        techSelect.innerHTML += `<option value="${tech}">${tech}</option>`;
    });

    techSelect.value = selectedSoftwareTech;
    techSelect.onchange = () => {
        selectedSoftwareTech = techSelect.value;
        loadSoftwaresGrid();
    };

    // Ordenação
    sortSelect.value = selectedSoftwareSort;
    sortSelect.onchange = () => {
        selectedSoftwareSort = sortSelect.value;
        loadSoftwaresGrid();
    };
}

function getFilteredSoftwares()
{
    const lang = translations[currentLanguage];

    const filtered = softwaresData.filter(item => {
        const matchesStatus = selectedSoftwareStatus === "all" || item.status === selectedSoftwareStatus;
        const matchesTech = selectedSoftwareTech === "all" || getSoftwareTags(item.stack).includes(selectedSoftwareTech);
        return matchesStatus && matchesTech;
    });

    switch (selectedSoftwareSort)
    {
        case "name-asc":
            filtered.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case "name-desc":
            filtered.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case "status":
            filtered.sort((a, b) => (lang[a.status] || a.status).localeCompare(lang[b.status] || b.status));
            break;
    }

    return filtered;
}

function loadSoftwaresGrid()
{
    const lang = translations[currentLanguage];
    const grid = document.getElementById("softwares-grid");
    grid.innerHTML = "";

    loadSoftwareFilters();

    const items = getFilteredSoftwares();

    if (items.length === 0) {
        grid.innerHTML = `
            <div class="softwares-empty">
                <p>${lang.software_empty}</p>
            </div>
        `;
        return;
    }

    items.forEach(element => {
        const hasImage = Number(element.imagesCount) > 0;
        let thumbHtml = `<div class="software-thumb-empty">${lang.software_coming_soon}</div>`;

        if (hasImage) {
            thumbHtml = `<img src="${element.images.card}" alt="${element.name} Preview">`;
        }

        const descHtml = element.desc ? `<p class="software-desc">${element.desc}</p>` : "";

        const tags = getSoftwareTags(element.stack);
        let tagsHtml = "";
        if (tags.length > 0) {
            const tagItems = tags.map(tag => `<span class="software-tag">${tag}</span>`).join("");
            tagsHtml = `<div class="software-tags">${tagItems}</div>`;
        }

        const statusLabel = lang[element.status] || element.status;

        const card = `
        <a href="softwares/${element.id}" class="card-software" data-route>
            <div class="software-thumb">${thumbHtml}</div>
            <div class="software-info">
                <span class="software-status">${statusLabel}</span>
                <h4 class="software-name">${element.name}</h4>
                ${descHtml}
                ${tagsHtml}
            </div>
        </a>`;

        grid.innerHTML += card;
    });
}

function loadModelsGrid()
{
    const modelGrids = {
        "Game 1": document.querySelector('#models-game1 .models-grid'),
        Miscellaneous: document.querySelector("#models-misc .models-grid")
    }
    
    const cards = document.querySelectorAll(".card-model");

    cards.forEach(card => {
        card.remove();
    });

    function createModelCard(model) { 
        return ` 
            <li class="card-model" >
                <a href="models/${model.id}" data-route> 
                    <div class="img-box">
                        <figure>
                            <img src="${model.images.card}" alt="${model.name} Preview">
                        </figure>
                        <div class="model-name">${model.name}</div>
                    </div>
                </a>
            </li>
        `;
    }

    Object.keys(modelGrids).forEach(grid => {
        const filteredModels = modelsData.filter(model => model.type.toLowerCase() === grid.toLowerCase());

        filteredModels.forEach(model => {
            modelGrids[grid].innerHTML += createModelCard(model);
        });
    });
}

function loadCustomView(id)
{
    const customView = document.getElementById("custom-view");
    customView.innerHTML = `<iframe id="${id}-iframe" src="/views/${id}/index.html" style="width: 100%; height: 100vh;"></iframe>`;
}

function loadSoftwareDetails(id)
{
    const customView = document.getElementById("custom-view");
    const software = softwaresData.find((software) => software.id === id);

    if (!software)
    {
        customView.innerHTML = "<p> Projeto não existe ? </p>";
        return;
    }
    
    const softwareImages = software.images.images.map(image => `<img src="${image}" onclick="changeProjectImage('${image}')" alt="${software.name} Preview">`).join("");

    const software_view = `
        <div id="software-view-container">
            <div id="software-panel">
                <section id="software-info">
                    <div>Stats: ${software.status} </div>
                    <div id="desc"> ${software.desc} </div>
                    <div id="techs"> Stack: ${software.stack} </div>
                    <a href="${software.link}" id="github"><h1>Github</h1></a>
                </section>
                <section id="right-software-info">
                    <div class="software-title"> ${software.name} </div>
                    <div id="software-image-display"> <img id="image-display" src="${software.images.card}" alt="${software.name} Preview"> </div>
                    <section id="software-images">${softwareImages}</section>
                </section>
            </div>
        </div>
    ` ;

    customView.innerHTML = software_view;
}

function loadModelDetails(id)
{
    const modelInfo = document.getElementById("model-view");

    const model = modelsData.find((model) => model.id === id)

    if (!model) return;

    const modelImages = [model.images.card, ...model.images.images].filter(Boolean);

    const modelImageMarkup = modelImages.map(image => `<img src="${image}" onclick="changeDisplayImage('${image}')" alt="${model.name} Preview">`).join("");

    const model3DButton = model.model? '<button class="view-3d-model" onclick="toggle3D()">3D</button>' : "";

    const model3DView = model.model ? `
        <div id="threed-view" style="display: none;">
            <button class="view-3d-model" onclick="toggle2D()">2D</button>
            <model-viewer
                src="${model.model}"
                alt="${model.name} 3D Model"
                auto-rotate
                camera-controls
                shadow-intensity="1"
                style="width: 100%; height: 600px;">
            </model-viewer>
        </div>` : "";

    const modelDescription = model.desc? `<div class="model-info-desc">${model.desc}</div>` : "";

    const sketchfabLink = model.sketchfab? `<a href="${model.sketchfab}" class="sketchfab"> SketchFab </a>` : "";

    const model_view = `
        <div id="model-view-container">
            <div id="twod-view">
                <section id="model-images">${modelImageMarkup}</section>
                <div id="twod-model">
                    <img id="display-image" src="${model.images.card}" alt="${model.name} Preview">
                    ${model3DButton}
                </div>
            </div>

            ${model3DView}

            <section id="model-info">
                <div class="model-info-name">${model.name}</div>
                ${modelDescription}
                ${sketchfabLink}
            </section>
        </div>

        <div class="contrast-text" data-i18n="model_animations"> ${model.name} In-Game Animations </div>
        <div style="width: 100vw; min-height: 40vh; background-color: gray;">
            <div class="display-animation"></div>
            <div class="display-animation"></div>
            <div class="display-animation"></div>
        </div>
    `;

    modelInfo.innerHTML = model_view;
}

function changeProjectImage(newImage)
{
    const displayImage = document.getElementById("image-display");
    displayImage.src = newImage;
}

function changeDisplayImage(newimage)
{
    const displayImage = document.getElementById("display-image");
    displayImage.src = newimage;
}

function toggle3D()
{
    document.getElementById("twod-view").style.display = "none";
    document.getElementById("threed-view").style.display = "block";
}

function toggle2D()
{
    document.getElementById("twod-view").style.display = "flex";
    document.getElementById("threed-view").style.display = "none";
}

function changeLanguageURL(targetLanguage)
{
    languageState.current = targetLanguage;
    currentLanguage = targetLanguage;

    const iframe = document.getElementById('namastream-iframe');
    if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ type: 'LANGUAGE_CHANGED', language: targetLanguage }, '*');
    }

    changeURL(window.location.pathname);
    changeLanguageHTML();
}

function changeLanguageHTML() 
{
    const words = document.querySelectorAll("[data-i18n]"); 
    words.forEach(word =>
    {
        const value = word.getAttribute("data-i18n");
        if (translations[currentLanguage] && translations[currentLanguage][value]) // translations[] porque se usar o "." ele procura "currentLanguage" literalmente como chave 
        {
            word.textContent = translations[currentLanguage][value];
        }
    });
}

function loadRouteFromURL(path)
{
    const urlLanguage = path.split("/")[1];

    if (urlLanguage === "en" || urlLanguage === "pt-br") {
        currentLanguage = urlLanguage;
        languageState.current = urlLanguage;
    }

    changeURL(path, true);
    changeLanguageHTML();
}

document.addEventListener("click", (click) =>
{
    const link = click.target.closest("a[data-route]"); // Exemplo de retorno: <a href="softwares/software-01" data-route>Project 01</a>
    if (!link) return;

    click.preventDefault();

    const path = link.getAttribute("href");
    changeURL(path);
});

window.addEventListener("popstate", () =>
{
    loadRouteFromURL(window.location.pathname);
});

// Sem isso as funções não funcionam no HTML
window.changeLanguage = changeLanguageURL;
window.changeDisplayImage = changeDisplayImage;
window.changeProjectImage = changeProjectImage;
window.toggle3D = toggle3D;
window.toggle2D = toggle2D;
window.loadCustomView = loadCustomView;

window.addEventListener("DOMContentLoaded", () => {
    const path = sessionStorage.getItem("redirectPath") || window.location.pathname;
    sessionStorage.removeItem("redirectPath");
    loadRouteFromURL(path);
});

window.addEventListener('message', (event) => { // Event listener pro youtube hover do iframe do namastream
    if (event.data?.type === 'NAMASTREAM_READY') {
        const iframe = document.getElementById('namastream-iframe');
        if (iframe?.contentWindow) {
            iframe.contentWindow.postMessage({
                type: 'LANGUAGE_CHANGED',
                language: currentLanguage
            }, '*');
        }
    }
});
