// 2. MENÚ LATERAL Y MODAL DE CONTACTO
const sideMenu = document.querySelector("#side-menu");
const modalContacto = document.querySelector("#contact-modal");

document.querySelector("#menu-btn")?.addEventListener("click", () => sideMenu.classList.toggle("open"));
document.querySelector("#contact-btn")?.addEventListener("click", () => modalContacto.classList.toggle("visible"));
document.querySelector("#close-contact")?.addEventListener("click", () => modalContacto.classList.remove("visible"));
//document.querySelector("[data-categoria]")

let productos = []
async function cargarProductos() {
    const respuesta = await fetch("/productos.json")
    productos = await respuesta.json()
    mostrarProductos(productos)
}
cargarProductos()


sideMenu?.addEventListener("click", (evento) => {
    const button = evento.target.closest("[data-categoria]");
    if (!button) return;
    const categoria = button.dataset.categoria;
    const lista = categoria === "todos" ? productos : productos.filter((producto) => producto.categoria === categoria);
    mostrarProductos(lista);

    sideMenu.classList.remove("open");
});

// 3. MODO OSCURO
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

// 4. FAVORITOS (localStorage)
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

// 5. CARRITO DE COMPRAS (localStorage)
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

// 6. PRODUCTOS E INTERACCIONES DE TARJETAS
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
    mostrarProductos(productos);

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
