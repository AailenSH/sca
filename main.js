// 1. MENÚ LATERAL Y MODAL DE CONTACTO
const sideMenu = document.querySelector("#side-menu");
const modalContacto = document.querySelector("#contact-modal");

document.querySelector("#menu-btn")?.addEventListener("click", () => sideMenu.classList.toggle("open"));
document.querySelector("#contact-btn")?.addEventListener("click", () => modalContacto.classList.toggle("visible"));
document.querySelector("#close-contact")?.addEventListener("click", () => modalContacto.classList.remove("visible"));
//document.querySelector("[data-categoria]")

let productos = [];
async function cargarProductos() {
    const respuesta = await fetch("/productos.json");
    productos = await respuesta.json();
    if (contenedorProductos) {
        mostrarProductos(productos);
    }
}
cargarProductos();

sideMenu?.addEventListener("click", (evento) => {
    const button = evento.target.closest("[data-categoria]");
    if (!button) return;
    const categoria = button.dataset.categoria;
    const lista = categoria === "todos" ? productos : productos.filter((producto) => producto.categoria === categoria);
    mostrarProductos(lista);

    sideMenu.classList.remove("open");
});

// 2. MODO OSCURO
const btnThemeToggle = document.querySelector("#theme-toggle");
//intermedio
function aplicarTema(esOscuro) {
    document.body.classList.toggle("oscuro", esOscuro);
    document.documentElement.classList.toggle("oscuro-inicial", esOscuro);
    if (btnThemeToggle) btnThemeToggle.textContent = esOscuro ? "☀️" : "🌙";
    esOscuro ? localStorage.setItem("theme", "oscuro") : localStorage.removeItem("theme");
}
//repasar
aplicarTema(localStorage.getItem("theme") === "oscuro");
//intermedio
btnThemeToggle?.addEventListener("click", () => {
    document.body.classList.add("animar-transicion");
    aplicarTema(!document.body.classList.contains("oscuro"));
});

// 3. FAVORITOS (localStorage)
//intermedio
let favoritos = JSON.parse(localStorage.getItem("sca_favoritos")) || [];

function toggleFavorito(id) {
    if (favoritos.includes(id)) {
        favoritos = favoritos.filter(favId => favId !== id);
    } else {
        favoritos.push(id);
    }
    localStorage.setItem("sca_favoritos", JSON.stringify(favoritos));
    return favoritos.includes(id);
}

// 4. CARRITO DE COMPRAS (localStorage)
let carrito = JSON.parse(localStorage.getItem("sca_carrito")) || [];
const modalCarrito = document.querySelector("#cart-modal");
const contadorCarrito = document.querySelector("#cart-count");
const listaCarrito = document.querySelector("#cart-items");
const totalCarrito = document.querySelector("#cart-total");

function actualizarCarrito() {
    localStorage.setItem("sca_carrito", JSON.stringify(carrito));
    if (contadorCarrito) {
        contadorCarrito.textContent = carrito.reduce((suma, item) => suma + item.cantidad, 0);
    }
}

function agregarAlCarrito(id) {
    const prod = productos.find(p => p.id === id);
    if (!prod) return;

    const itemExistente = carrito.find(item => item.id === id);
    if (itemExistente) {
        itemExistente.cantidad++;
    } else {
        carrito.push({ id: prod.id, nombre: prod.nombre, precio: prod.precio, cantidad: 1 });
    }
    actualizarCarrito();
}

function mostrarCarrito() {
    if (!listaCarrito || !totalCarrito) return;

    if (carrito.length === 0) {
        listaCarrito.innerHTML = `<p>Tu carrito está vacío.</p>`;
        totalCarrito.textContent = "Total: $0";
        return;
    }

    const total = carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
    listaCarrito.innerHTML = carrito
        .map(item => `<p><strong>${item.nombre}</strong> — $${item.precio} x ${item.cantidad}</p>`)
        .join("");
    totalCarrito.textContent = `Total: $${total}`;
}

document.querySelector("#cart-btn")?.addEventListener("click", () => {
    mostrarCarrito();
    modalCarrito?.classList.add("visible");
});
document.querySelector("#close-cart")?.addEventListener("click", () => modalCarrito?.classList.remove("visible"));
document.querySelector("#clear-cart-btn")?.addEventListener("click", () => {
    carrito = [];
    actualizarCarrito();
    mostrarCarrito();
});

actualizarCarrito();

// 5. PRODUCTOS E INTERACCIONES DE TARJETAS
const contenedorProductos = document.querySelector("#contenedor-productos");

function mostrarProductos(lista) {
    contenedorProductos.innerHTML = lista.map(prod => {
        const esFav = favoritos.includes(prod.id);
        return `
            <article class="card">
                <div class="card-img">
                    <img src="${prod.imagen}" alt="${prod.nombre}">
                    <div class="card-top-actions">
                        <button class="btn-fav ${esFav ? "activo" : ""}" data-id="${prod.id}" title="Favoritos">${esFav ? "♥" : "♡"}</button>
                        <button class="btn-add-cart" data-id="${prod.id}" title="Agregar al carrito">+🛒</button>
                    </div>
                </div>
                <div class="card-content">
                    <h3>${prod.nombre}</h3>
                    <p class="precio">$${prod.precio}</p>
                    <p>${prod.descripcion}</p>
                    <div class="card-actions">
                        <button class="btn btn-comprar">Comprar</button>
                        <button class="btn btn-info">Más información</button>
                    </div>
                    <div class="info">
                        <p>${prod.masInfo}</p>
                    </div>
                </div>
            </article>
        `;
    }).join("");

    const contador = document.querySelector("#contador");
    if (contador) {
        contador.textContent = `Mostrando ${lista.length} ${lista.length === 1 ? "producto" : "productos"}`;
    }
}

if (contenedorProductos) {
    contenedorProductos.addEventListener("click", (e) => {
        if (e.target.classList.contains("btn-comprar")) {
            e.target.classList.toggle("comprado");
            e.target.textContent = e.target.classList.contains("comprado") ? "¡Comprado!" : "Comprar";
        }

        const btnInfo = e.target.closest(".btn-info");
        if (btnInfo) {
            btnInfo.closest(".card").querySelector(".info").classList.toggle("visible");
        }

        const btnFav = e.target.closest(".btn-fav");
        if (btnFav) {
            const activo = toggleFavorito(Number(btnFav.dataset.id));
            btnFav.classList.toggle("activo", activo);
            btnFav.textContent = activo ? "♥" : "♡";
        }

        const btnCart = e.target.closest(".btn-add-cart");
        if (btnCart) {
            agregarAlCarrito(Number(btnCart.dataset.id));
            btnCart.classList.add("agregado");
            setTimeout(() => btnCart.classList.remove("agregado"), 400);
        }
    });
}

// 6. BUSCADOR (LUPA) Y EASTER EGG JARVIS
const jarvisOverlay = document.querySelector("#jarvis-egg");
const jarvisVideo = document.querySelector("#jarvis-video");
const jarvisAudio = document.querySelector("#jarvis-audio");
const closeJarvisBtn = document.querySelector("#close-jarvis");

function activarJarvis() {
    if (!jarvisOverlay || !jarvisVideo) return;
    jarvisOverlay.classList.add("visible");
    jarvisOverlay.setAttribute("aria-hidden", "false");
    jarvisVideo.currentTime = 0;
    jarvisVideo.play().catch(() => { });
    if (jarvisAudio) {
        jarvisAudio.currentTime = 0;
        jarvisAudio.play().catch(() => { });
    }
    jarvisOverlay.setAttribute(
        "aria-label",
        "Proof That Tony Stark (and His Argentine Universe Variant, LJM) Have a Heart"
    );
}

function desactivarJarvis() {
    if (!jarvisOverlay || !jarvisVideo) return;
    jarvisVideo.pause();
    jarvisVideo.currentTime = 0;
    if (jarvisAudio) {
        jarvisAudio.pause();
        jarvisAudio.currentTime = 0;
    }
    jarvisOverlay.classList.remove("visible");
    jarvisOverlay.setAttribute("aria-hidden", "true");
}

jarvisAudio?.addEventListener("ended", desactivarJarvis);
closeJarvisBtn?.addEventListener("click", desactivarJarvis);

const searchBox = document.querySelector("#search-box");
const searchBtn = document.querySelector("#search-btn");
const searchInput = document.querySelector("#search-input");

function ejecutarBusqueda() {
    if (!searchInput) return;
    const termino = searchInput.value.trim().toLowerCase();

    if (termino === "jarvis") {
        searchInput.value = "";
        searchBox?.classList.remove("open");
        if (contenedorProductos) {
            mostrarProductos(productos);
        }
        activarJarvis();
        return;
    }

    if (!termino) {
        if (contenedorProductos) {
            mostrarProductos(productos);
        }
        return;
    }

    const filtrados = productos.filter((prod) =>
        prod.nombre.toLowerCase().includes(termino) ||
        (prod.categoria && prod.categoria.toLowerCase().includes(termino)) ||
        (prod.descripcion && prod.descripcion.toLowerCase().includes(termino))
    );

    if (contenedorProductos) {
        mostrarProductos(filtrados);
    }
}

searchBtn?.addEventListener("click", () => {
    const estaAbierto = searchBox?.classList.toggle("open");
    if (estaAbierto) {
        searchInput?.focus();
    } else if (searchInput?.value.trim()) {
        ejecutarBusqueda();
    }
});

searchInput?.addEventListener("input", ejecutarBusqueda);

searchInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        ejecutarBusqueda();
        document.querySelector("#contenedor-productos")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
});